import pool from '../config/database.js';

export const Cart = {
  async findByUserId(userId) {
    const result = await pool.query(
      `SELECT ci.*, p.name, p.price, p.duration, p.image_url, p.stock_quantity, c.name as category_name
       FROM cart_items ci
       LEFT JOIN products p ON ci.product_id = p.product_id
       LEFT JOIN categories c ON p.category_id = c.category_id
       WHERE ci.user_id = $1 AND p.is_active = true`,
      [userId]
    );
    return result.rows;
  },

  async addItem(userId, productId, quantity = 1) {
    // Check if item already exists in cart
    const existing = await pool.query(
      'SELECT * FROM cart_items WHERE user_id = $1 AND product_id = $2',
      [userId, productId]
    );

    if (existing.rows.length > 0) {
      // Update quantity if exists
      const result = await pool.query(
        'UPDATE cart_items SET quantity = quantity + $1 WHERE user_id = $2 AND product_id = $3 RETURNING *',
        [quantity, userId, productId]
      );
      return result.rows[0];
    } else {
      // Add new item
      const result = await pool.query(
        'INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3) RETURNING *',
        [userId, productId, quantity]
      );
      return result.rows[0];
    }
  },

  async updateQuantity(userId, productId, quantity) {
    if (quantity <= 0) {
      return await this.removeItem(userId, productId);
    }

    const result = await pool.query(
      'UPDATE cart_items SET quantity = $1 WHERE user_id = $2 AND product_id = $3 RETURNING *',
      [quantity, userId, productId]
    );
    return result.rows[0];
  },

  async removeItem(userId, productId) {
    const result = await pool.query(
      'DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2 RETURNING *',
      [userId, productId]
    );
    return result.rows[0];
  },

  async clearCart(userId) {
    const result = await pool.query(
      'DELETE FROM cart_items WHERE user_id = $1 RETURNING *',
      [userId]
    );
    return result.rows;
  }
};