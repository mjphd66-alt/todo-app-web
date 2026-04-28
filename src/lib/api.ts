// API service for web - matching mobile app API structure
import axios, { AxiosError, AxiosInstance } from 'axios';
import { storage } from './storage';
import { API_BASE_URL } from './theme';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = storage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      const refreshToken = storage.getRefreshToken();
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {}, {
            headers: { Authorization: `Bearer ${refreshToken}` },
          });
          const { access_token } = response.data;
          storage.setToken(access_token);
          if (error.config) {
            error.config.headers.Authorization = `Bearer ${access_token}`;
            return axios.request(error.config);
          }
        } catch {
          storage.clearAuth();
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: { phone?: string; email?: string; password: string; nickname?: string; code?: string }) =>
    api.post('/auth/register', data),

  login: (data: { phone?: string; email?: string; password: string }) =>
    api.post('/auth/login', data),

  logout: () => api.post('/auth/logout'),

  sendCode: (data: { phone?: string; email?: string }) =>
    api.post('/auth/send-code', data),

  getProfile: () => api.get('/auth/profile'),

  updateProfile: (data: { nickname?: string; avatar_url?: string }) =>
    api.put('/auth/profile', data),
};

// Tasks API
export const tasksAPI = {
  getAll: (params?: {
    status?: string;
    category_id?: string;
    priority?: string;
    due_date?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => api.get('/tasks', { params }),

  getOne: (id: string) => api.get(`/tasks/${id}`),

  create: (data: {
    title: string;
    description?: string;
    status?: string;
    priority?: string;
    due_date?: string;
    due_time?: string;
    reminder_at?: string;
    repeat_type?: string;
    repeat_config?: any;
    category_id?: string;
    parent_task_id?: string;
    tags?: string[];
  }) => api.post('/tasks', data),

  update: (id: string, data: Partial<{
    title: string;
    description: string;
    status: string;
    priority: string;
    due_date: string;
    due_time: string;
    reminder_at: string;
    repeat_type: string;
    repeat_config: any;
    category_id: string;
    order_index: number;
  }>) => api.put(`/tasks/${id}`, data),

  delete: (id: string) => api.delete(`/tasks/${id}`),

  complete: (id: string) => api.put(`/tasks/${id}/complete`),

  uncomplete: (id: string) => api.put(`/tasks/${id}/uncomplete`),

  archive: (id: string) => api.put(`/tasks/${id}/archive`),
};

// Categories API
export const categoriesAPI = {
  getAll: () => api.get('/categories'),

  create: (data: { name: string; color?: string; icon?: string }) =>
    api.post('/categories', data),

  update: (id: string, data: Partial<{ name: string; color: string; icon: string; order_index: number }>) =>
    api.put(`/categories/${id}`, data),

  delete: (id: string) => api.delete(`/categories/${id}`),
};

// Stats API
export const statsAPI = {
  getSummary: () => api.get('/stats/summary'),

  getDaily: (days?: number) => api.get('/stats/daily', { params: { days } }),

  getCategory: () => api.get('/stats/category'),

  getPriority: () => api.get('/stats/priority'),
};

export default api;