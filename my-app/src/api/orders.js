import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

export const ordersAPI = {
  async create(orderData) {
    try {
      const response = await axios.post(`${API_URL}/orders`, orderData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Ошибка при создании заказа' };
    }
  },

  async getUserOrders(userId) {
    try {
      const response = await axios.get(`${API_URL}/orders/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching user orders:', error);
      return [];
    }
  }
};