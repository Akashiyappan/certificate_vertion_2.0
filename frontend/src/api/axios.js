import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 60000, // 60s — OCR can be slow
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Standardize error handling
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// Certificates
export const certAPI = {
  upload: (formData) =>
    api.post('/certificate/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000, // 2 min for OCR
    }),
  verify: (formData) =>
    api.post('/certificate/verify', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getMine: () => api.get('/certificate/mine'),
  getAll: (params) => api.get('/certificate/all', { params }),
  getById: (id) => api.get(`/certificate/${id}`),
  updateStatus: (id, status) => api.put(`/certificate/status/${id}`, { status }),
};

// Verification
export const verifyAPI = {
  getLogs: (params) => api.get('/verification/logs', { params }),
  getStats: () => api.get('/verification/stats'),
};
