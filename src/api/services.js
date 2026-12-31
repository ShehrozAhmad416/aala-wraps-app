import api from './client';

export const authApi = {
  login: (email, password) => api.post('/api/auth/login', { email, password }, { token: null }),
  register: (data) => api.post('/api/auth/register', data, { token: null }),
  me: (token) => api.get('/api/auth/me', { token }),
};

export const catalogApi = {
  get: () => api.get('/api/catalog'),
  favorites: () => api.get('/api/catalog/favorites'),
  toggleFavorite: (designId) => api.post(`/api/catalog/favorites/${designId}`),
};

export const orderApi = {
  create: (data) => api.post('/api/orders', data),
  my: () => api.get('/api/orders/my'),
  all: (status) => api.get(`/api/orders${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  get: (id) => api.get(`/api/orders/${id}`),
  quote: (id, data) => api.patch(`/api/orders/${id}/quote`, data),
  respond: (id, accept, reason) => api.patch(`/api/orders/${id}/respond`, { accept, reason }),
  cancel: (id, reason) => api.patch(`/api/orders/${id}/cancel`, { reason }),
  setStatus: (id, status) => api.patch(`/api/orders/${id}/status`, { status }),
};

// Online TEST payment (Braintree sandbox). The server returns a one-time checkout link.
export const paymentApi = {
  status: () => api.get('/api/payments/status'),
  start: (id) => api.post(`/api/payments/braintree/${id}`, {}),
};

export const stockApi = {
  list: () => api.get('/api/stock'),
  create: (data) => api.post('/api/stock', data),
  adjust: (id, amount, reason) => api.patch(`/api/stock/${id}/adjust`, { amount, reason }),
};

export const staffApi = {
  list: () => api.get('/api/users/staff'),
  create: (data) => api.post('/api/users/staff', data),
  setActive: (id, isActive) => api.patch(`/api/users/staff/${id}`, { isActive }),
};

export const reportApi = { summary: () => api.get('/api/reports/summary') };
