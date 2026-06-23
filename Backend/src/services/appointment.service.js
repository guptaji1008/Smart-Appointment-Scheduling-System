import mongoose from 'mongoose';
import { slotRepo } from '../repositories/slot.repo.js';
import { appointmentRepo } from '../repositories/appointment.repo.js';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

function startOfUtcDay(date) {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

// Two ranges overlap if each starts before the other ends.
function rangesOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

export const appointmentService = {
  listSlots(query) {
    return slotRepo.list(query);
  },

  listMyAppointments(userId, query) {
    return appointmentRepo.listByUser(userId, query);
  },

  /**
   * Book a slot for a user.
   *
   * Order of operations matters:
   *   1. Cheap business validations (past date, one-per-day, overlap) — these
   *      produce friendly errors for the common, uncontended case.
   *   2. Atomic claim of the slot inside a transaction — this is the real
   *      guarantee against concurrent double-booking.
   *   3. Unique indexes on Appointment are the final backstop if two requests
   *      slip past the application checks at the same instant.
   */
  async book(userId, slotId) {
    const slot = await slotRepo.findById(slotId);
    if (!slot) throw new ApiError(404, 'Slot not found');

    // Rule: cannot book past dates/times.
    if (slot.startTime.getTime() <= Date.now()) {
      throw new ApiError(400, 'Cannot book a slot in the past');
    }

    if (slot.status !== 'available') {
      throw new ApiError(409, 'Slot is no longer available');
    }

    const day = startOfUtcDay(slot.date);

    // Rule: at most one appointment per calendar day.
    const sameDay = await appointmentRepo.findActiveByUserAndDay(userId, day);
    if (sameDay) {
      throw new ApiError(409, 'You already have an appointment booked for this day');
    }

    // Rule: no overlapping appointments.
    const active = await appointmentRepo.findActiveByUser(userId);
    const overlaps = active.some(
      (appt) =>
        appt.slot &&
        rangesOverlap(slot.startTime, slot.endTime, appt.slot.startTime, appt.slot.endTime)
    );
    if (overlaps) {
      throw new ApiError(409, 'This slot overlaps with an existing appointment');
    }

    const session = await mongoose.startSession();
    try {
      let created;
      await session.withTransaction(async () => {
        // Atomic claim — the WHERE clause {status:'available'} is the lock.
        const claimed = await slotRepo.claim(slotId, userId, session);
        if (!claimed) {
          throw new ApiError(409, 'Slot was just booked by someone else');
        }

        created = await appointmentRepo.create(
          { user: userId, slot: slotId, day, status: 'booked', bookedAt: new Date() },
          { session }
        );
      });
      return created;
    } catch (err) {
      // Duplicate-key from a unique index => a concurrent request won the race.
      if (err?.code === 11000) {
        throw new ApiError(409, 'Slot was just booked by someone else');
      }
      throw err;
    } finally {
      await session.endSession();
    }
  },

  async cancel(userId, appointmentId) {
    const appointment = await appointmentRepo.findById(appointmentId);
    if (!appointment) throw new ApiError(404, 'Appointment not found');

    // Ownership check — a user can only cancel their own appointment.
    if (appointment.user.toString() !== userId.toString()) {
      throw new ApiError(403, 'You can only cancel your own appointments');
    }

    if (appointment.status !== 'booked') {
      throw new ApiError(409, 'Appointment is already cancelled');
    }

    const slot = await slotRepo.findById(appointment.slot);
    if (!slot) throw new ApiError(404, 'Associated slot not found');

    // Rule: cancellation only allowed up to N minutes before start time.
    const windowMs = env.CANCELLATION_WINDOW_MINUTES * 60 * 1000;
    const cutoff = slot.startTime.getTime() - windowMs;
    if (Date.now() > cutoff) {
      throw new ApiError(
        400,
        `Cancellation is only allowed up to ${env.CANCELLATION_WINDOW_MINUTES} minutes before the start time`
      );
    }

    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        appointment.status = 'cancelled';
        appointment.cancelledAt = new Date();
        await appointment.save({ session });
        await slotRepo.release(appointment.slot, session);
      });
      return appointment;
    } finally {
      await session.endSession();
    }
  },
};
