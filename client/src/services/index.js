import api from './api';

export const authService = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  demoAccounts: () => api.get('/auth/demo-accounts').then((r) => r.data),
  updateProfile: (payload) => api.put('/users/profile', payload).then((r) => r.data),
  systemStatus: () => api.get('/system/status').then((r) => r.data),
  resetDemo: () => api.post('/system/reset-demo').then((r) => r.data),
};

export const groupService = {
  list: () => api.get('/groups').then((r) => r.data),
  create: (payload) => api.post('/groups', payload).then((r) => r.data),
  get: (id) => api.get(`/groups/${id}`).then((r) => r.data),
  join: (joinCode) => api.post('/groups/join', { joinCode }).then((r) => r.data),
  leave: (id) => api.post(`/groups/${id}/leave`).then((r) => r.data),
  updateStatus: (id, payload) => api.put(`/groups/${id}/status`, payload).then((r) => r.data),
  submitPreference: (id, payload) => api.post(`/groups/${id}/preferences`, payload).then((r) => r.data),
  getPreferences: (id) => api.get(`/groups/${id}/preferences`).then((r) => r.data),
  getRecommendations: (id) => api.get(`/groups/${id}/recommendations`).then((r) => r.data),
};

export const restaurantService = {
  list: (params) => api.get('/restaurants', { params }).then((r) => r.data),
  get: (id) => api.get(`/restaurants/${id}`).then((r) => r.data),
  menu: (id) => api.get(`/restaurants/${id}/menu`).then((r) => r.data),
};

export const recommendationService = {
  compute: (payload) => api.post('/recommendations', payload).then((r) => r.data),
  forGroup: (groupId) => api.get(`/groups/${groupId}/recommendations`).then((r) => r.data),
};

export const cartService = {
  get: (groupId) => api.get(`/groups/${groupId}/cart`).then((r) => r.data),
  addItem: (groupId, item) => api.post(`/groups/${groupId}/cart/items`, item).then((r) => r.data),
  bulkReplace: (groupId, payload) => api.post(`/groups/${groupId}/cart/bulk`, payload).then((r) => r.data),
  updateItem: (groupId, itemId, payload) =>
    api.put(`/groups/${groupId}/cart/items/${itemId}`, payload).then((r) => r.data),
  removeItem: (groupId, itemId) =>
    api.delete(`/groups/${groupId}/cart/items/${itemId}`).then((r) => r.data),
  updateSettings: (groupId, payload) =>
    api.put(`/groups/${groupId}/cart/settings`, payload).then((r) => r.data),
};

export const budgetService = {
  calculate: (payload) => api.post('/budget/calculate', payload).then((r) => r.data),
};

export const orderService = {
  create: (payload) => api.post('/orders', payload).then((r) => r.data),
  list: () => api.get('/orders').then((r) => r.data),
  get: (id) => api.get(`/orders/${id}`).then((r) => r.data),
};
