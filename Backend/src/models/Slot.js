import mongoose from 'mongoose';

// A Slot is the bookable resource. Its `status` field is the concurrency
// control point: a booking is claimed by atomically flipping it from
// 'available' to 'booked' in a single conditional update.
const slotSchema = new mongoose.Schema(
  {
    // Calendar day the slot belongs to, normalized to 00:00:00.000 UTC.
    date: { type: Date, required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    status: {
      type: String,
      enum: ['available', 'booked'],
      default: 'available',
      index: true,
    },
    bookedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

// Fast listing of slots by day and availability.
slotSchema.index({ date: 1, status: 1 });
slotSchema.index({ startTime: 1 });

export const Slot = mongoose.model('Slot', slotSchema);
