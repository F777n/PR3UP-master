import pool from '../config/database.js';

export const categoryController = {
  async getAllCategories(req, res) {
    try {
      const result = await pool.query('SELECT * FROM categories ORDER BY name');
      res.json(result.rows);
    } catch (error) {
      console.error('Get categories error:', error);
      res.status(500).json({ message: 'Ошибка при получении категорий' });
    }
  },

  async createCategory(req, res) {
    try {
      const { name, description } = req.body;
      const result = await pool.query(
        'INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING *',
        [name, description]
      );
      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Create category error:', error);
      res.status(500).json({ message: 'Ошибка при создании категории' });
    }
  }
};