import { Router } from 'express';
import authRoutes from './auth.routes.js';
import appointmentRoutes from './appointment.routes.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ success: true, message: 'ok' }));
router.use('/auth', authRoutes);
router.use('/', appointmentRoutes);

export default router;
