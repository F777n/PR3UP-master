import axios from 'axios';

const API_URL = 'http://localhost:3001/api';

export const productsAPI = {
  async getAll(categoryId = null) {
    try {
      const url = categoryId 
        ? `${API_URL}/products?category_id=${categoryId}`
        : `${API_URL}/products`;
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching products:', error);
      return [];
    }
  },

  async getById(id) {
    try {
      const response = await axios.get(`${API_URL}/products/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching product:', error);
      return null;
    }
  },

  async create(productData) {
    try {
      const response = await axios.post(`${API_URL}/admin/products`, productData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Ошибка при создании товара' };
    }
  },

  async update(id, productData) {
    try {
      const response = await axios.put(`${API_URL}/admin/products/${id}`, productData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Ошибка при обновлении товара' };
    }
  },

  async delete(id) {
    try {
      const response = await axios.delete(`${API_URL}/admin/products/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Ошибка при удалении товара' };
    }
  }
};