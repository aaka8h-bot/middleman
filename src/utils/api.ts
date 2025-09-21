import axios from 'axios';
import { Transaction, User, Review } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (userData: any) => api.post('/auth/register', userData),
  login: (credentials: any) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/profile'),
};

export const transactionAPI = {
  create: (transactionData: any) => api.post('/transactions', transactionData),
  getAll: () => api.get('/transactions'),
  getById: (id: string) => api.get(`/transactions/${id}`),
  updateStatus: (id: string, status: string) => api.patch(`/transactions/${id}`, { status }),
  uploadPaymentProof: (id: string, formData: FormData) => 
    api.post(`/transactions/${id}/payment-proof`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
};

export const reviewAPI = {
  create: (reviewData: any) => api.post('/reviews', reviewData),
  getAll: () => api.get('/reviews'),
  getByUser: (userId: string) => api.get(`/reviews/user/${userId}`),
};

export const telegramAPI = {
  sendMessage: async (message: string, metadata?: any) => {
    const botToken = import.meta.env.VITE_TELEGRAM_BOT_TOKEN;
    const chatId = import.meta.env.VITE_TELEGRAM_CHAT_ID;
    
    if (!botToken || !chatId) {
      console.warn('Telegram bot credentials not configured');
      return;
    }

    const fullMessage = metadata 
      ? `${message}\n\nMetadata:\n${JSON.stringify(metadata, null, 2)}`
      : message;

    try {
      await axios.post(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        chat_id: chatId,
        text: fullMessage,
        parse_mode: 'HTML'
      });
    } catch (error) {
      console.error('Failed to send Telegram message:', error);
    }
  }
};