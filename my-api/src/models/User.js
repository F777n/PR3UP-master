import pool from '../config/database.js';
import bcrypt from 'bcrypt';

export const User = {
  async findByEmail(email) {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query(
      'SELECT user_id, email, full_name, phone, default_address, role_id, created_at FROM users WHERE user_id = $1',
      [id]
    );
    return result.rows[0];
  },

  async create(user) {
    const { email, password, full_name, phone, default_address, role_id } = user;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await pool.query(
      `INSERT INTO users (email, password, full_name, phone, default_address, role_id) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING user_id, email, full_name, phone, default_address, role_id`,
      [email, hashedPassword, full_name, phone, default_address, role_id || 2]
    );
    return result.rows[0];
  },

  async update(id, userData) {
    const { full_name, email, phone, default_address } = userData;
    const result = await pool.query(
      `UPDATE users 
       SET full_name = $1, email = $2, phone = $3, default_address = $4, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $5 
       RETURNING user_id, email, full_name, phone, default_address, role_id, created_at, updated_at`,
      [full_name, email, phone, default_address, id]
    );
    return result.rows[0];
  },

  async updatePassword(id, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const result = await pool.query(
      'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2 RETURNING user_id',
      [hashedPassword, id]
    );
    return result.rows[0];
  }
};