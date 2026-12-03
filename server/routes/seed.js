import { Router } from 'express';
import Booking from '../models/Booking.js';
import Notification from '../models/Notification.js';
import { WORKFLOW_STAGES } from '../workflow.js';
import { renderTemplate } from '../templates.js';

const router = Router();

const SEED_BOOKINGS = [
  {
    bookingId: 'AS-1001',
    devoteeName: 'Aarav Sharma',
    phone: '+91-9876543210',
    pujaName: 'Rudrabhishek Puja',
    pujaDate: new Date('2026-12-05T09:00:00Z'),
    amount: 2100,
    status: 'Booking Confirmed',
  },
  {
    bookingId: 'AS-1002',
    devoteeName: 'Priya Nair',
    phone: '+91-9811223344',
    pujaName: 'Satyanarayan Katha',
    pujaDate: new Date('2026-12-06T10:30:00Z'),
    amount: 3100,
    status: 'Puja Started',
  },
  {
    bookingId: 'AS-1003',
    devoteeName: 'Rohan Verma',
    phone: '+91-9822334455',
    pujaName: 'Mahamrityunjaya Jaap',
    pujaDate: new Date('2026-12-04T07:00:00Z'),
    amount: 5100,
    status: 'Puja Completed',
  },
  {
    bookingId: 'AS-1004',
    devoteeName: 'Meera Iyer',
    phone: '+91-9833445566',
    pujaName: 'Navagraha Shanti Puja',
    pujaDate: new Date('2026-12-02T08:00:00Z'),
    amount: 4500,
    status: 'Video Available',
    videoUrl: 'https://cdn.aaradhyasetu.example/videos/AS-1004.mp4',
  },
  {
    bookingId: 'AS-1005',
    devoteeName: 'Vikram Patel',
    phone: '+91-9844556677',
    pujaName: 'Ganesh Atharvashirsha',
    pujaDate: new Date('2026-12-08T11:00:00Z'),
    amount: 1500,
    status: 'Booking Confirmed',
  },
  {
    bookingId: 'AS-1006',
    devoteeName: 'Ananya Deshmukh',
    phone: '+91-9855667788',
    pujaName: 'Lakshmi Kubera Puja',
    pujaDate: new Date('2026-12-07T16:00:00Z'),
    amount: 3500,
    status: 'Puja Started',
  },
  {
    bookingId: 'AS-1007',
    devoteeName: 'Karthik Reddy',
    phone: '+91-9866778899',
    pujaName: 'Vastu Shanti Havan',
    pujaDate: new Date('2026-12-03T06:30:00Z'),
    amount: 7100,
    status: 'Puja Completed',
  },
  {
    bookingId: 'AS-1008',
    devoteeName: 'Sneha Kulkarni',
    phone: '+91-9877889900',
    pujaName: 'Durga Saptashati Path',
    pujaDate: new Date('2026-12-01T09:30:00Z'),
    amount: 2500,
    status: 'Video Available',
    videoUrl: 'https://cdn.aaradhyasetu.example/videos/AS-1008.mp4',
  },
];

// POST /api/seed (dev only)
router.post('/', async (_req, res, next) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({
        error: 'Seed endpoint is disabled in production.',
      });
    }

    await Notification.deleteMany({});
    await Booking.deleteMany({});

    const bookings = await Booking.insertMany(SEED_BOOKINGS);

    const notificationsToInsert = [];
    const baseTime = Date.now() - 1000 * 60 * 60;

    bookings.forEach((booking, bIdx) => {
      const stageIndex = WORKFLOW_STAGES.indexOf(booking.status);
      for (let i = 0; i <= stageIndex; i += 1) {
        const stage = WORKFLOW_STAGES[i];
        const message = renderTemplate(stage, {
          devoteeName: booking.devoteeName,
          bookingId: booking.bookingId,
          pujaName: booking.pujaName,
          videoUrl: booking.videoUrl,
        });
        notificationsToInsert.push({
          booking: booking._id,
          bookingId: booking.bookingId,
          devoteeName: booking.devoteeName,
          phone: booking.phone,
          channel: 'WhatsApp (mock)',
          status: stage,
          message,
          deliveryStatus: 'mock-sent',
          createdAt: new Date(baseTime + bIdx * 60000 + i * 10000),
        });
      }
    });

    await Notification.insertMany(notificationsToInsert);

    res.status(201).json({
      message: `Seeded ${bookings.length} bookings and ${notificationsToInsert.length} notifications.`,
      bookings,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
