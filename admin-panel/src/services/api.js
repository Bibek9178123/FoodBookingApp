import axios from 'axios';
import adminAuth from './adminAuth';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = adminAuth.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const apiService = {
  // Users
  getAllUsers: () => api.get('/admin/users'),
  
  // Restaurants
  getAllRestaurants: () => api.get('/restaurants'),
  createRestaurant: (data) => api.post('/admin/restaurants', data),
  updateRestaurant: (id, data) => api.put(`/restaurants/${id}`, data),
  deleteRestaurant: (id) => api.delete(`/restaurants/${id}`),
  
  // Bookings
  getAllBookings: () => api.get('/admin/bookings'),
  updateBookingStatus: (id, status) => api.patch(`/admin/bookings/${id}`, { status }),
  
  // Payments
  getAllPayments: () => api.get('/admin/payments'),
  updatePaymentStatus: (id, status, refundReason) => api.patch(`/admin/payments/${id}`, { status, refundReason }),
  getPaymentStats: () => api.get('/admin/payment-stats'),
  
  // Stats
  getStats: () => api.get('/admin/stats'),
};

export default api;
