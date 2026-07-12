import api from './api';

export const authService = {
  register: (data) => api.post('/auth/register/', data).then(r => r.data),
  login:    (email, password) => api.post('/auth/login/', { email, password }).then(r => r.data),
  logout:   (refresh) => api.post('/auth/logout/', { refresh }).then(r => r.data),
  profile:  () => api.get('/auth/profile/').then(r => r.data),
  updateProfile: (data) => api.patch('/auth/profile/', data).then(r => r.data),
  changePassword: (data) => api.post('/auth/change-password/', data).then(r => r.data),
};
