import { appointmentService } from '../services/appointment.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/ApiResponse.js';

export const listSlots = asyncHandler(async (req, res) => {
  const { date, status, page, limit } = req.query;
  const result = await appointmentService.listSlots({
    date,
    status,
    page: Number(page) || 1,
    limit: Number(limit) || 10,
  });
  sendSuccess(res, { data: result, message: 'Slots fetched' });
});

export const bookAppointment = asyncHandler(async (req, res) => {
  const appointment = await appointmentService.book(req.user._id, req.body.slotId);
  sendSuccess(res, { statusCode: 201, data: { appointment }, message: 'Appointment booked' });
});

export const myAppointments = asyncHandler(async (req, res) => {
  const { status, page, limit } = req.query;
  const appointments = await appointmentService.listMyAppointments(req.user._id, {
    status,
    page: Number(page) || 1,
    limit: Number(limit) || 10,
  });
  sendSuccess(res, { data: { appointments }, message: 'Appointments fetched' });
});

export const cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await appointmentService.cancel(req.user._id, req.params.id);
  sendSuccess(res, { data: { appointment }, message: 'Appointment cancelled' });
});
