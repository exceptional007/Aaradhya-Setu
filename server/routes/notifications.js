import { Router } from 'express';
import Notification from '../models/Notification.js';

const router = Router();

// GET /api/notifications?bookingId=
router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (typeof req.query.bookingId === 'string' && req.query.bookingId.trim()) {
      filter.bookingId = req.query.bookingId.trim();
    }

    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    res.json({ notifications });
  } catch (err) {
    next(err);
  }
});

export default router;
