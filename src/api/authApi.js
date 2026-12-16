import axiosClient from '@/api/axiosClient';

export const authApi = {
  login: (payload) => axiosClient.post('/auth/login', payload),
  register: (payload) => axiosClient.post('/auth/register', payload),
  refresh: (refreshToken) => axiosClient.post('/auth/refresh', { refreshToken }),
  logout: (refreshToken) => axiosClient.post('/auth/logout', { refreshToken }),
};
