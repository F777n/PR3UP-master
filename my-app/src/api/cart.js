import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

export const cartAPI = {
  async getCart(userId) {
    try {
      const response = await axios.get(`${API_URL}/cart/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching cart:', error);
      return [];
    }
  },

  async addToCart(userId, productId, quantity = 1) {
    try {
      const response = await axios.post(`${API_URL}/cart/${userId}/add`, {
        product_id: productId,
        quantity
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Ошибка при добавлении в корзину' };
    }
  },

  async updateQuantity(userId, productId, quantity) {
    try {
      const response = await axios.put(`${API_URL}/cart/${userId}/item/${productId}`, {
        quantity
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Ошибка при обновлении корзины' };
    }
  },

  async removeFromCart(userId, productId) {
    try {
      const response = await axios.delete(`${API_URL}/cart/${userId}/item/${productId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Ошибка при удалении из корзины' };
    }
  },

  async clearCart(userId) {
    try {
      const response = await axios.delete(`${API_URL}/cart/${userId}/clear`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Ошибка при очистке корзины' };
    }
  }
};