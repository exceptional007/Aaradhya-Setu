import mongoose from 'mongoose';
import { WORKFLOW_STAGES } from '../workflow.js';

const notificationSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    bookingId: {
      type: String,
      required: true,
      trim: true,
    },
    devoteeName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    channel: {
      type: String,
      default: 'WhatsApp (mock)',
    },
    status: {
      type: String,
      enum: WORKFLOW_STAGES,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    deliveryStatus: {
      type: String,
      default: 'mock-sent',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
