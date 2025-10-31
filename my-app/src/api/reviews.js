import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

export const reviewsAPI = {
  async getProductReviews(productId) {
    try {
      const response = await axios.get(`${API_URL}/reviews/product/${productId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching reviews:', error);
      return [];
    }
  },

  async create(reviewData) {
    try {
      const response = await axios.post(`${API_URL}/reviews`, reviewData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Ошибка при создании отзыва' };
    }
  }
};