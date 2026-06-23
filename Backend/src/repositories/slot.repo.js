import { Slot } from '../models/Slot.js';

export const slotRepo = {
  create(doc, opts = {}) {
    return Slot.create([doc], opts).then((arr) => arr[0]);
  },

  findById(id, opts = {}) {
    return Slot.findById(id, null, opts);
  },

  // Paginated + filterable listing.
  async list({ date, status, page = 1, limit = 10 }) {
    const filter = {};
    if (status) filter.status = status;
    if (date) {
      const start = new Date(date);
      start.setUTCHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setUTCDate(end.getUTCDate() + 1);
      filter.date = { $gte: start, $lt: end };
    }

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Slot.find(filter).sort({ startTime: 1 }).skip(skip).limit(limit).lean(),
      Slot.countDocuments(filter),
    ]);

    return {
      items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  },

  // Atomic claim: only one concurrent caller can match status:'available'.
  claim(slotId, userId, session) {
    return Slot.findOneAndUpdate(
      { _id: slotId, status: 'available' },
      { $set: { status: 'booked', bookedBy: userId } },
      { new: true, session }
    );
  },

  // Atomic release used during cancellation.
  release(slotId, session) {
    return Slot.findOneAndUpdate(
      { _id: slotId, status: 'booked' },
      { $set: { status: 'available', bookedBy: null } },
      { new: true, session }
    );
  },
};
