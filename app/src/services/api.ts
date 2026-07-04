import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('kosthub_token') || sessionStorage.getItem('kosthub_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('kosthub_token');
      sessionStorage.removeItem('kosthub_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

export const authAPI = {
  login: (email: string, password: string, remember?: boolean) =>
    api.post('/auth/login', { email, password, remember }),
  register: (name: string, email: string, password: string) =>
    api.post('/auth/register', { name, email, password }),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
  changePassword: (data: any) => api.put('/auth/change-password', data),
};

export const roomAPI = {
  getAll: (params?: any) => api.get('/rooms', { params }),
  getById: (id: number) => api.get(`/rooms/${id}`),
  getAvailable: () => api.get('/rooms/available'),
  getTypes: () => api.get('/rooms/types'),
  create: (data: FormData) => api.post('/rooms', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: number, data: FormData) => api.put(`/rooms/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id: number) => api.delete(`/rooms/${id}`),
};

export const tenantAPI = {
  getAll: (params?: any) => api.get('/tenants', { params }),
  getById: (id: number) => api.get(`/tenants/${id}`),
  create: (data: any) => api.post('/tenants', data),
  update: (id: number, data: any) => api.put(`/tenants/${id}`, data),
  delete: (id: number) => api.delete(`/tenants/${id}`),
  checkOut: (id: number) => api.patch(`/tenants/${id}/checkout`),
};

export const facilityAPI = {
  getAll: (params?: any) => api.get('/facilities', { params }),
  getList: () => api.get('/facilities/list'),
  getById: (id: number) => api.get(`/facilities/${id}`),
  create: (data: any) => api.post('/facilities', data),
  update: (id: number, data: any) => api.put(`/facilities/${id}`, data),
  delete: (id: number) => api.delete(`/facilities/${id}`),
};

export const paymentAPI = {
  getAll: (params?: any) => api.get('/payments', { params }),
  getById: (id: number) => api.get(`/payments/${id}`),
  create: (data: any) => api.post('/payments', data),
  update: (id: number, data: any) => api.put(`/payments/${id}`, data),
  delete: (id: number) => api.delete(`/payments/${id}`),
  getOutstanding: () => api.get('/payments/outstanding'),
  getTenantHistory: (tenantId: number) => api.get(`/payments/tenant/${tenantId}`),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getActivities: () => api.get('/dashboard/activities'),
};

export const reportAPI = {
  getMonthlyRevenue: (year?: number) => api.get('/reports/revenue', { params: { year } }),
  getOccupancyRate: () => api.get('/reports/occupancy'),
  getPaymentSummary: (year?: number) => api.get('/reports/payments', { params: { year } }),
  getTenantList: (status?: string) => api.get('/reports/tenants', { params: { status } }),
};
