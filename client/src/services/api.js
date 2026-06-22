// ============================================================
// client/src/services/api.js - AXIOS API CONFIGURATION
// ============================================================
// WHY THIS FILE EXISTS:
// Centralizes all HTTP request configuration. Instead of
// importing axios everywhere and repeating base URLs / headers,
// we create ONE configured instance used across the entire app.
//
// INTERVIEW Q: What is an Axios interceptor?
// A: Functions that run BEFORE a request is sent or AFTER a response
//    is received. Use cases:
//    - Request interceptor: Attach auth token to every request
//    - Response interceptor: Handle 401 errors globally (redirect to login)
//    - Both: Logging, loading states, token refresh
// ============================================================

import axios from 'axios';

const API = axios.create({
  baseURL: '/api', // Uses proxy in package.json during development
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach JWT token to every request
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle auth errors globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  updatePassword: (data) => API.put('/auth/update-password', data),
};

// Task API calls
export const taskAPI = {
  getAll: (params) => API.get('/tasks', { params }),
  getById: (id) => API.get(`/tasks/${id}`),
  create: (data) => API.post('/tasks', data),
  update: (id, data) => API.put(`/tasks/${id}`, data),
  delete: (id) => API.delete(`/tasks/${id}`),
  getStats: () => API.get('/tasks/stats'),
};

// User API calls
export const userAPI = {
  getProfile: () => API.get('/users/profile'),
  updateProfile: (data) => API.put('/users/profile', data),
  deleteAccount: () => API.delete('/users/profile'),
};

export default API;
