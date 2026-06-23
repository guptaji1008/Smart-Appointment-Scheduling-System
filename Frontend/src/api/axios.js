import axios from 'axios';

// Single axios instance every request goes through.
const api = axios.create({ baseURL: '/api', withCredentials: true });
// delete the api.interceptors.request.use(...) block entirely
// in the error interceptor, delete: if (status === 401) localStorage.removeItem('token');

// Request interceptor: attach the JWT to every request if we have one.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor: unwrap the backend's { success, message, data } envelope
// on success, and normalize errors to a single { status, message } shape so
// components never have to dig through axios error objects.
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status ?? 0;
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';
    // Token expired or invalid — clear it so the app drops back to login.
    if (status === 401) localStorage.removeItem('token');
    return Promise.reject({ status, message });
  }
);

export default api;
