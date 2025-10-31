import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

export const usersAPI = {
  async getProfile(userId) {
    try {
      const response = await axios.get(`${API_URL}/users/profile/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Ошибка при получении профиля' };
    }
  },

  async updateProfile(userId, userData) {
    try {
      const response = await axios.put(`${API_URL}/users/profile/${userId}`, userData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Ошибка при обновлении профиля' };
    }
  }
};