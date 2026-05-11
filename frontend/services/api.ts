import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor: attach JWT token
api.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (e) {
    console.error('Error reading token from storage', e);
  }
  return config;
});

// Interceptor: refresh token on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // You could implement refresh logic here
    return Promise.reject(error);
  }
);

// --- User / Auth (Simplified) ---
export const authAPI = {
  login: (username: string) =>
    api.post('/auth/login/', { username }),
  me: () => api.get('/auth/me/'),
  refreshToken: (refresh: string) =>
    api.post('/auth/token/refresh/', { refresh }),
};

// --- Petitions ---
export const petitionsAPI = {
  list: (params?: { 
    page?: number; 
    category?: string; 
    search?: string; 
    is_global?: boolean;
    author?: string;
    signed_by?: string;
  }) =>
    api.get('/petitions/', { params }),
  trending: () => api.get('/petitions/trending/'),
  detail: (id: string) => api.get(`/petitions/${id}/`),
  create: (data: FormData) =>
    api.post('/petitions/', data), // Let Axios handle multipart/form-data boundary
  sign: (id: string, data?: { comment?: string; isAnonymous?: boolean }) =>
    api.post(`/petitions/${id}/sign/`, data),
  unsign: (id: string) => api.delete(`/petitions/${id}/sign/`),
};

// --- Signataires ---
export const signatairesAPI = {
  list: (petitionId: string, params?: { page?: number }) =>
    api.get(`/petitions/${petitionId}/signataires/`, { params }),
};

// --- Questions ---
export const questionsAPI = {
  list: (petitionId: string) => api.get(`/petitions/${petitionId}/questions/`),
  create: (petitionId: string, body: string) =>
    api.post(`/petitions/${petitionId}/questions/`, { body }),
};

// --- Notifications ---
export const notificationsAPI = {
  list: () => api.get('/notifications/'),
  markAllRead: () => api.post('/notifications/mark-all-read/'),
};

export default api;
