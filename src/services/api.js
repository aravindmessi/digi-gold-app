import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

/* =========================
   BASE URL (CHANGE IF NEEDED)
========================= */
const API_BASE_URL = 'http://192.168.1.46:5000/api';

/* =========================
   AXIOS INSTANCE
========================= */
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/* =========================
   REQUEST INTERCEPTOR
========================= */
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (err) {
      console.log('Token fetch error:', err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/* =========================
   RESPONSE INTERCEPTOR
========================= */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userData');
    }
    return Promise.reject(error);
  }
);

/* =========================
   AUTH API
========================= */
export const authAPI = {
  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  },

  signup: async (name, email, password, phone) => {
    const res = await api.post('/auth/signup', {
      name,
      email,
      password,
      phone,
    });
    return res.data;
  },

  verifyOTP: async (email, otp) => {
    const res = await api.post('/auth/verify-otp', { email, otp });
    return res.data;
  },

  forgotPassword: async (email) => {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },

  resetPassword: async (token, password) => {
    const res = await api.post('/auth/reset-password', {
      token,
      password,
    });
    return res.data;
  },
};

/* =========================
   GOLD API
========================= */
export const goldAPI = {
  getCurrentPrice: async () => {
    const res = await api.get('/gold/current-price');
    return res.data;
  },

  getPriceHistory: async (period = '1D') => {
    const res = await api.get('/gold/price-history', {
      params: { period },
    });
    return res.data;
  },

  getPortfolio: async () => {
    const res = await api.get('/portfolio');
    return res.data;
  },

  getTransactions: async (page = 1, limit = 20) => {
    const res = await api.get('/transactions', {
      params: { page, limit },
    });
    return res.data;
  },

  buyGold: async (grams, amount) => {
    const res = await api.post('/gold/buy', { grams, amount });
    return res.data;
  },

  sellGold: async (grams, amount) => {
    const res = await api.post('/gold/sell', { grams, amount });
    return res.data;
  },

  getTransactionDetails: async (id) => {
    const res = await api.get(`/transactions/${id}`);
    return res.data;
  },
};

/* =========================
   USER API
========================= */
export const userAPI = {
  getProfile: async () => {
    const res = await api.get('/user/profile');
    return res.data;
  },

  updateProfile: async (data) => {
    const res = await api.put('/user/profile', data);
    return res.data;
  },

  addBankAccount: async (data) => {
    const res = await api.post('/user/bank-account', data);
    return res.data;
  },

  getBankAccounts: async () => {
    const res = await api.get('/user/bank-accounts');
    return res.data;
  },

  uploadKYC: async (formData) => {
    const res = await api.post('/user/kyc', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
};

/* =========================
   EXPORT DEFAULT
========================= */
export default api;