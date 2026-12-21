import axios from 'axios';
import { localDemoAdapter } from './localDemoAdapter';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const IS_STATIC_DEMO =
  import.meta.env.VITE_DEMO_STATIC === 'true' ||
  (typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io') && !import.meta.env.VITE_API_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
  ...(IS_STATIC_DEMO && { adapter: localDemoAdapter }),
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('campusbite_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      (error?.message === 'Network Error'
        ? 'Cannot reach the CampusBite server. Make sure the backend is running on port 5000.'
        : error?.message || 'Something went wrong.');
    return Promise.reject({ ...error, userMessage: message });
  }
);

export default api;
