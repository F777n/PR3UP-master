import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

export const categoriesAPI = {
  async getAll() {
    try {
      const response = await axios.get(`${API_URL}/categories`);
      return response.data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }
};