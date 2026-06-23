import api from './axios.js';

export const appointmentsApi = {
  // params: { date, status, page, limit }
  listSlots: (params) => api.get('/slots', { params }),
  book: (slotId) => api.post('/appointments', { slotId }),
  myAppointments: (params) => api.get('/appointments/me', { params }),
  cancel: (id) => api.patch(`/appointments/${id}/cancel`),
};
