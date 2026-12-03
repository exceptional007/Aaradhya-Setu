import { Router } from 'express';
import Booking from '../models/Booking.js';
import Notification from '../models/Notification.js';
import { advanceWorkflow, WORKFLOW_STAGES } from '../workflow.js';
import { renderTemplate } from '../templates.js';
import { withOptionalTransaction } from '../utils/transaction.js';
import {
  buildBookingLookupQuery,
  escapeRegex,
  validateCreateBookingInput,
} from '../utils/validation.js';

const router = Router();

const SORT_MAP = {
  date_asc: { pujaDate: 1 },
  date_desc: { pujaDate: -1 },
  pujaDate: { pujaDate: 1 },
  '-pujaDate': { pujaDate: -1 },
  amount_asc: { amount: 1 },
  amount_desc: { amount: -1 },
  amount: { amount: 1 },
  '-amount': { amount: -1 },
  createdAt: { createdAt: 1 },
  '-createdAt': { createdAt: -1 },
};

async function generateBookingId() {
  const existing = await Booking.find({ bookingId: /^AS-\d+$/ }, { bookingId: 1 }).lean();
  let maxNum = 1000;
  for (const doc of existing) {
    const num = Number.parseInt(doc.bookingId.replace('AS-', ''), 10);
    if (Number.isFinite(num) && num > maxNum) {
      maxNum = num;
    }
  }
  return `AS-${maxNum + 1}`;
}

// GET /api/bookings?search=&status=&sort=
router.get('/', async (req, res, next) => {
  try {
    const { search = '', status = '', sort = '-createdAt' } = req.query;
    const filter = {};

    if (typeof status === 'string' && status.trim()) {
      const trimmedStatus = status.trim();
      if (!WORKFLOW_STAGES.includes(trimmedStatus)) {
        return res.status(400).json({
          error: `Invalid status filter "${trimmedStatus}". Allowed: ${WORKFLOW_STAGES.join(', ')}`,
        });
      }
      filter.status = trimmedStatus;
    }

    if (typeof search === 'string' && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { bookingId: regex },
        { devoteeName: regex },
        { pujaName: regex },
        { phone: regex },
      ];
    }

    const sortOption = SORT_MAP[String(sort)] || SORT_MAP['-createdAt'];
    const bookings = await Booking.find(filter).sort(sortOption).lean();

    res.json({ bookings });
  } catch (err) {
    next(err);
  }
});

// POST /api/bookings
router.post('/', async (req, res, next) => {
  try {
    const validation = validateCreateBookingInput(req.body);
    if (!validation.ok) {
      return res.status(400).json({
        error: validation.errors.join('; '),
        details: validation.errors,
      });
    }

    const payload = validation.data;
    const bookingId = payload.bookingId || (await generateBookingId());
    const initialStatus = 'Booking Confirmed';

    const result = await withOptionalTransaction(async (session) => {
      const sessionOpts = session ? { session } : {};

      const [createdBooking] = await Booking.create(
        [
          {
            ...payload,
            bookingId,
            status: initialStatus,
          },
        ],
        sessionOpts
      );

      const message = renderTemplate(initialStatus, {
        devoteeName: createdBooking.devoteeName,
        bookingId: createdBooking.bookingId,
        pujaName: createdBooking.pujaName,
      });

      let createdNotification;
      try {
        [createdNotification] = await Notification.create(
          [
            {
              booking: createdBooking._id,
              bookingId: createdBooking.bookingId,
              devoteeName: createdBooking.devoteeName,
              phone: createdBooking.phone,
              channel: 'WhatsApp (mock)',
              status: initialStatus,
              message,
              deliveryStatus: 'mock-sent',
            },
          ],
          sessionOpts
        );
      } catch (notifErr) {
        if (!session) {
          await Booking.deleteOne({ _id: createdBooking._id });
        }
        throw notifErr;
      }

      return { booking: createdBooking, notification: createdNotification };
    });

    res.status(201).json(result);
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({
        error: 'A booking with this bookingId already exists.',
      });
    }
    next(err);
  }
});

// GET /api/bookings/:id
router.get('/:id', async (req, res, next) => {
  try {
    const booking = await Booking.findOne(buildBookingLookupQuery(req.params.id)).lean();
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    const notifications = await Notification.find({ booking: booking._id })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ booking, notifications });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/bookings/:id/advance
router.patch('/:id/advance', async (req, res, next) => {
  try {
    const booking = await Booking.findOne(buildBookingLookupQuery(req.params.id));
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    const transition = advanceWorkflow(booking.status, {
      videoUrl: req.body?.videoUrl,
    });

    if (!transition.ok) {
      return res.status(400).json({ error: transition.error });
    }

    // Reject explicit status in body if caller tries to skip or move backward
    if (req.body?.status && req.body.status !== transition.nextStatus) {
      return res.status(400).json({
        error: `Invalid transition: cannot move from "${booking.status}" to "${req.body.status}". Next allowed status is "${transition.nextStatus}".`,
      });
    }

    const previousStatus = booking.status;
    const previousVideoUrl = booking.videoUrl;
    const lookupQuery = buildBookingLookupQuery(req.params.id);

    const result = await withOptionalTransaction(async (session) => {
      const sessionOpts = session ? { session } : {};

      // Conditional update on previousStatus prevents duplicate advances on concurrent requests
      const updatedBooking = await Booking.findOneAndUpdate(
        { ...lookupQuery, status: previousStatus },
        {
          $set: {
            status: transition.nextStatus,
            ...(transition.videoUrl ? { videoUrl: transition.videoUrl } : {}),
          },
        },
        { new: true, ...sessionOpts }
      );

      if (!updatedBooking) {
        const conflictErr = new Error('Booking status was already updated. Please refresh.');
        conflictErr.statusCode = 409;
        throw conflictErr;
      }

      const message = renderTemplate(transition.nextStatus, {
        devoteeName: updatedBooking.devoteeName,
        bookingId: updatedBooking.bookingId,
        pujaName: updatedBooking.pujaName,
        videoUrl: updatedBooking.videoUrl,
      });

      let notification;
      try {
        [notification] = await Notification.create(
          [
            {
              booking: updatedBooking._id,
              bookingId: updatedBooking.bookingId,
              devoteeName: updatedBooking.devoteeName,
              phone: updatedBooking.phone,
              channel: 'WhatsApp (mock)',
              status: transition.nextStatus,
              message,
              deliveryStatus: 'mock-sent',
            },
          ],
          sessionOpts
        );
      } catch (notifErr) {
        if (!session) {
          await Booking.updateOne(
            { _id: updatedBooking._id },
            { $set: { status: previousStatus, videoUrl: previousVideoUrl } }
          );
        }
        throw notifErr;
      }

      return { booking: updatedBooking, notification };
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
