import mongoose from 'mongoose';
import { WORKFLOW_STAGES } from '../workflow.js';

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: [true, 'bookingId is required'],
      unique: true,
      trim: true,
    },
    devoteeName: {
      type: String,
      required: [true, 'devoteeName is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'phone is required'],
      trim: true,
    },
    pujaName: {
      type: String,
      required: [true, 'pujaName is required'],
      trim: true,
    },
    pujaDate: {
      type: Date,
      required: [true, 'pujaDate is required'],
    },
    amount: {
      type: Number,
      required: [true, 'amount is required'],
      min: [0, 'amount must be non-negative'],
    },
    status: {
      type: String,
      enum: {
        values: WORKFLOW_STAGES,
        message: 'Invalid booking status',
      },
      default: 'Booking Confirmed',
    },
    videoUrl: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
