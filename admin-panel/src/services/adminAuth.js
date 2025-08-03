import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

class AdminAuthService {
  constructor() {
    this.token = localStorage.getItem('adminToken');
    this.setupInterceptors();
  }

  setupInterceptors() {
    // Add token to requests
    axios.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('adminToken');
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
    axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401 || error.response?.status === 403) {
          this.logout();
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Admin login
  async login(credentials) {
    try {
      const response = await axios.post(`${API_BASE_URL}/admin/login`, credentials);
      
      if (response.data.success) {
        localStorage.setItem('adminToken', response.data.token);
        localStorage.setItem('adminData', JSON.stringify(response.data.admin));
        this.token = response.data.token;
        return { success: true, admin: response.data.admin };
      } else {
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed'
      };
    }
  }

  // Admin logout
  logout() {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    this.token = null;
  }

  // Verify admin token
  async verifyToken() {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/verify`);
      return response.data.success;
    } catch (error) {
      return false;
    }
  }

  // Check if admin is logged in
  isLoggedIn() {
    return !!this.token;
  }

  // Get admin data
  getAdminData() {
    try {
      const adminData = localStorage.getItem('adminData');
      return adminData ? JSON.parse(adminData) : null;
    } catch (error) {
      return null;
    }
  }

  // Get token
  getToken() {
    return this.token || localStorage.getItem('adminToken');
  }
}

export default new AdminAuthService();
