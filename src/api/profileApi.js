import axiosClient from '@/api/axiosClient';

export const profileApi = {
  getProfile: () => axiosClient.get('/profile'),
  updateProfile: (payload) => axiosClient.put('/profile', payload),
  changePassword: (payload) => axiosClient.put('/profile/password', payload),
};
