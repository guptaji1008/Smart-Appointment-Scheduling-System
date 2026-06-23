import { Router } from 'express';
import {
  listSlots,
  bookAppointment,
  myAppointments,
  cancelAppointment,
} from '../controllers/appointment.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import {
  bookSchema,
  cancelSchema,
  listSlotsSchema,
} from '../validators/appointment.validator.js';

const router = Router();

// Public: anyone can browse slots (with pagination + filtering).
router.get('/slots', validate(listSlotsSchema), listSlots);

// Authenticated booking actions.
router.post('/appointments', requireAuth, validate(bookSchema), bookAppointment);
router.get('/appointments/me', requireAuth, myAppointments);
router.patch('/appointments/:id/cancel', requireAuth, validate(cancelSchema), cancelAppointment);

export default router;
