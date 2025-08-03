import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Base URL for your backend server
// For mobile devices, use your computer's IP address instead of localhost
// You can find your IP by running 'ipconfig' in cmd and looking for IPv4 Address
const BASE_URL = __DEV__ 
  ? 'http://192.168.29.77:5000/api' // Replace with your actual IP address
  : 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// Add token to requests
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userData');
      // You might want to redirect to login screen here
    }
    return Promise.reject(error);
  }
);

class AuthService {
  // Register new user
  async register(userData) {
    try {
      const response = await api.post('/auth/register', userData);
      const { token, user } = response.data;
      
      // Store token and user data
      await AsyncStorage.setItem('authToken', token);
      await AsyncStorage.setItem('userData', JSON.stringify(user));
      
      return { success: true, user, token };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed'
      };
    }
  }

  // Login user
  async login(credentials) {
    try {
      const response = await api.post('/auth/login', credentials);
      const { token, user } = response.data;
      
      // Store token and user data
      await AsyncStorage.setItem('authToken', token);
      await AsyncStorage.setItem('userData', JSON.stringify(user));
      
      return { success: true, user, token };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed'
      };
    }
  }

  // Logout user
  async logout() {
    try {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userData');
      return { success: true };
    } catch (error) {
      return { success: false, message: 'Logout failed' };
    }
  }

  // Get user profile
  async getProfile() {
    try {
      const response = await api.get('/auth/profile');
      return { success: true, user: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch profile'
      };
    }
  }

  // Check if user is logged in
  async isLoggedIn() {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const userData = await AsyncStorage.getItem('userData');
      
      if (token && userData) {
        return {
          isLoggedIn: true,
          user: JSON.parse(userData),
          token
        };
      }
      return { isLoggedIn: false };
    } catch (error) {
      return { isLoggedIn: false };
    }
  }

  // Get stored user data
  async getUserData() {
    try {
      const userData = await AsyncStorage.getItem('userData');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      return null;
    }
  }

  // Get restaurants
  async getRestaurants() {
    try {
      const response = await api.get('/restaurants');
      return { success: true, restaurants: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch restaurants'
      };
    }
  }

  // Create booking
  async createBooking(bookingData) {
    try {
      const response = await api.post('/bookings', bookingData);
      return { success: true, booking: response.data.booking };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to create booking'
      };
    }
  }

  // Get user bookings
  async getBookings() {
    try {
      const response = await api.get('/bookings');
      return { success: true, bookings: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch bookings'
      };
    }
  }

  // Get payment history
  async getPayments() {
    try {
      const response = await api.get('/payments');
      return { success: true, payments: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch payment history'
      };
    }
  }

  // Request refund
  async requestRefund(paymentId, reason = 'Customer requested refund') {
    try {
      const response = await api.post(`/payments/${paymentId}/refund`, { reason });
      return { success: true, refund: response.data.refund };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to request refund'
      };
    }
  }

  // Update booking status
  async updateBookingStatus(bookingId, status) {
    try {
      const response = await api.patch(`/bookings/${bookingId}`, { status });
      return { success: true, booking: response.data.booking };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update booking'
      };
    }
  }

  // Initialize sample data
  async initializeData() {
    try {
      const response = await api.post('/init-data');
      return { success: true, message: response.data.message };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to initialize data'
      };
    }
  }

  // Favorite Restaurant Methods
  async addFavoriteRestaurant(restaurantData) {
    try {
      const response = await api.post('/favorites/restaurants', restaurantData);
      return { success: true, favorite: response.data.favorite };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to add restaurant to favorites'
      };
    }
  }

  async removeFavoriteRestaurant(restaurantId) {
    try {
      const response = await api.delete(`/favorites/restaurants/${restaurantId}`);
      return { success: true, message: response.data.message };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to remove restaurant from favorites'
      };
    }
  }

  async getFavoriteRestaurants() {
    try {
      const response = await api.get('/favorites/restaurants');
      return { success: true, favorites: response.data.favorites };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch favorite restaurants'
      };
    }
  }

  async checkFavoriteRestaurant(restaurantId) {
    try {
      const response = await api.get(`/favorites/restaurants/${restaurantId}`);
      return { success: true, isFavorite: response.data.isFavorite };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to check favorite restaurant'
      };
    }
  }

  // Favorite Food Methods
  async addFavoriteFood(foodData) {
    try {
      const response = await api.post('/favorites/foods', foodData);
      return { success: true, favorite: response.data.favorite };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to add food to favorites'
      };
    }
  }

  async removeFavoriteFood(restaurantId, foodId) {
    try {
      const response = await api.delete(`/favorites/foods/${restaurantId}/${foodId}`);
      return { success: true, message: response.data.message };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to remove food from favorites'
      };
    }
  }

  async getFavoriteFoods() {
    try {
      const response = await api.get('/favorites/foods');
      return { success: true, favorites: response.data.favorites };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch favorite foods'
      };
    }
  }

  async checkFavoriteFood(restaurantId, foodId) {
    try {
      const response = await api.get(`/favorites/foods/${restaurantId}/${foodId}`);
      return { success: true, isFavorite: response.data.isFavorite };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to check favorite food'
      };
    }
  }
}

export default new AuthService();
