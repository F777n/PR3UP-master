import pool from '../config/database.js';

export const productController = {
  async getAllProducts(req, res) {
    try {
      const result = await pool.query(
        'SELECT * FROM products WHERE is_active = true ORDER BY product_id'
      );
      res.json(result.rows);
    } catch (error) {
      console.error('Get products error:', error);
      res.status(500).json({ message: 'Ошибка при получении товаров' });
    }
  },

  async getProductById(req, res) {
    try {
      const { id } = req.params;
      const result = await pool.query(
        'SELECT * FROM products WHERE product_id = $1 AND is_active = true',
        [id]
      );
      
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Товар не найден' });
      }
      
      res.json(result.rows[0]);
    } catch (error) {
      console.error('Get product error:', error);
      res.status(500).json({ message: 'Ошибка при получении товара' });
    }
  },

  async createProduct(req, res) {
    try {
      const { name, description, price, duration, image_url, stock_quantity } = req.body;
      const result = await pool.query(
        `INSERT INTO products (name, description, price, duration, image_url, stock_quantity) 
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [name, description, price, duration, image_url, stock_quantity]
      );
      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Create product error:', error);
      res.status(500).json({ message: 'Ошибка при создании товара' });
    }
  },

  async updateProduct(req, res) {
    try {
      const { id } = req.params;
      const { name, description, price, duration, image_url, stock_quantity, is_active } = req.body;
      const result = await pool.query(
        `UPDATE products 
         SET name = $1, description = $2, price = $3, duration = $4, image_url = $5, 
             stock_quantity = $6, is_active = $7, updated_at = CURRENT_TIMESTAMP
         WHERE product_id = $8 RETURNING *`,
        [name, description, price, duration, image_url, stock_quantity, is_active, id]
      );
      
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Товар не найден' });
      }
      
      res.json(result.rows[0]);
    } catch (error) {
      console.error('Update product error:', error);
      res.status(500).json({ message: 'Ошибка при обновлении товара' });
    }
  },

  async deleteProduct(req, res) {
    try {
      const { id } = req.params;
      const result = await pool.query(
        'UPDATE products SET is_active = false WHERE product_id = $1 RETURNING *',
        [id]
      );
      
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Товар не найден' });
      }
      
      res.json({ message: 'Товар удален' });
    } catch (error) {
      console.error('Delete product error:', error);
      res.status(500).json({ message: 'Ошибка при удалении товара' });
    }
  }
};