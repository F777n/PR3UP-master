import pool from '../config/database.js';

export const Product = {
  async findAll() {
    const result = await pool.query(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.category_id 
       WHERE p.is_active = true 
       ORDER BY p.product_id`
    );
    return result.rows;
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.category_id 
       WHERE p.product_id = $1 AND p.is_active = true`,
      [id]
    );
    return result.rows[0];
  },

  async findByCategory(categoryId) {
    const result = await pool.query(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.category_id 
       WHERE p.category_id = $1 AND p.is_active = true 
       ORDER BY p.product_id`,
      [categoryId]
    );
    return result.rows;
  },

  async create(productData) {
    const { name, description, price, duration, category_id, image_url, stock_quantity } = productData;
    const result = await pool.query(
      `INSERT INTO products (name, description, price, duration, category_id, image_url, stock_quantity) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [name, description, price, duration, category_id, image_url, stock_quantity]
    );
    return result.rows[0];
  },

  async update(id, productData) {
    const { name, description, price, duration, category_id, image_url, stock_quantity, is_active } = productData;
    const result = await pool.query(
      `UPDATE products 
       SET name = $1, description = $2, price = $3, duration = $4, category_id = $5, 
           image_url = $6, stock_quantity = $7, is_active = $8, updated_at = CURRENT_TIMESTAMP
       WHERE product_id = $9 RETURNING *`,
      [name, description, price, duration, category_id, image_url, stock_quantity, is_active, id]
    );
    return result.rows[0];
  },

  async delete(id) {
    const result = await pool.query(
      'UPDATE products SET is_active = false WHERE product_id = $1 RETURNING *',
      [id]
    );
    return result.rows[0];
  }
};