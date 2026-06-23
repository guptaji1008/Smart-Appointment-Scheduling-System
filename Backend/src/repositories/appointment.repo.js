import { Appointment } from '../models/Appointment.js';

export const appointmentRepo = {
  create(doc, opts = {}) {
    return Appointment.create([doc], opts).then((arr) => arr[0]);
  },

  findById(id, opts = {}) {
    return Appointment.findById(id, null, opts);
  },

  findActiveByUserAndDay(userId, day, opts = {}) {
    return Appointment.findOne({ user: userId, day, status: 'booked' }, null, opts);
  },

  // All of a user's active bookings, with slot times populated (for overlap checks).
  findActiveByUser(userId, opts = {}) {
    return Appointment.find({ user: userId, status: 'booked' }, null, opts).populate('slot');
  },

  listByUser(userId, { status, page = 1, limit = 10 } = {}) {
    const filter = { user: userId };
    if (status) filter.status = status;
    const skip = (page - 1) * limit;
    return Appointment.find(filter)
      .sort({ bookedAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('slot')
      .lean();
  },
};
