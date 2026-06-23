import mongoose from 'mongoose';

// An Appointment is a user's booking record (supports history + per-user rules).
const appointmentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    slot: { type: mongoose.Schema.Types.ObjectId, ref: 'Slot', required: true },
    // Duplicated from the slot so the per-day unique index can be enforced.
    day: { type: Date, required: true },
    status: { type: String, enum: ['booked', 'cancelled'], default: 'booked' },
    bookedAt: { type: Date, default: Date.now },
    cancelledAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// DB-level guarantee #1: a user can hold at most one active booking per day.
appointmentSchema.index(
  { user: 1, day: 1 },
  { unique: true, partialFilterExpression: { status: 'booked' } }
);

// DB-level guarantee #2: a single slot can have at most one active booking.
appointmentSchema.index(
  { slot: 1 },
  { unique: true, partialFilterExpression: { status: 'booked' } }
);

appointmentSchema.index({ user: 1, status: 1 });

export const Appointment = mongoose.model('Appointment', appointmentSchema);
