import axios from 'axios';
import mock from './mock.js';

// Demo mode (default) runs entirely in the browser with sample data.
// Set VITE_USE_MOCK=false in .env to talk to the Node.js / Express API instead.
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const http = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
http.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});
const data = (p) => p.then((r) => r.data);

const real = {
  login: (b) => data(http.post('/auth/login', b)),
  register: (b) => data(http.post('/auth/register', b)),
  getFacilities: () => data(http.get('/facilities')),
  createFacility: (b) => data(http.post('/facilities', b)),
  updateFacility: (id, b) => data(http.put(`/facilities/${id}`, b)),
  getAvailability: (id, date) => data(http.get(`/facilities/${id}/availability`, { params: { date } })),
  createBooking: (b) => data(http.post('/bookings', b)),
  myBookings: () => data(http.get('/bookings/my')),
  cancelBooking: (id) => data(http.put(`/bookings/${id}/cancel`)),
  pendingBookings: () => data(http.get('/bookings/pending')),
  decide: (id, status, remarks) =>
    data(http.put(`/bookings/${id}/${status === 'APPROVED' ? 'approve' : 'reject'}`, { remarks })),
  blockedDates: () => data(http.get('/blocked-dates')),
  addBlocked: (b) => data(http.post('/blocked-dates', b)),
  removeBlocked: (id) => data(http.delete(`/blocked-dates/${id}`)),
  usageReport: () => data(http.get('/reports/usage')),
};

export default USE_MOCK ? mock : real;
