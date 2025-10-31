import pool from '../config/database.js';
import bcrypt from 'bcrypt';

export const userController = {
  async getProfile(req, res) {
    try {
      const { user_id } = req.params;
      
      const result = await pool.query(
        `SELECT user_id, email, full_name, phone, default_address, role_id, created_at, updated_at 
         FROM users WHERE user_id = $1`,
        [user_id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ message: 'Ошибка при получении профиля' });
    }
  },

  async updateProfile(req, res) {
    try {
      const { user_id } = req.params;
      const { full_name, email, phone, default_address } = req.body;

      const result = await pool.query(
        `UPDATE users 
         SET full_name = $1, email = $2, phone = $3, default_address = $4, updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $5 
         RETURNING user_id, email, full_name, phone, default_address, role_id, created_at, updated_at`,
        [full_name, email, phone, default_address, user_id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ message: 'Ошибка при обновлении профиля' });
    }
  },

  async changePassword(req, res) {
    try {
      const { user_id } = req.params;
      const { current_password, new_password } = req.body;

      if (!current_password || !new_password) {
        return res.status(400).json({ message: 'Текущий и новый пароль обязательны' });
      }

      // Verify current password
      const userResult = await pool.query(
        'SELECT * FROM users WHERE user_id = $1',
        [user_id]
      );

      if (userResult.rows.length === 0) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }

      const user = userResult.rows[0];
      const isCurrentPasswordValid = await bcrypt.compare(current_password, user.password);
      
      if (!isCurrentPasswordValid) {
        return res.status(400).json({ message: 'Текущий пароль неверен' });
      }

      // Update password
      const hashedNewPassword = await bcrypt.hash(new_password, 10);
      await pool.query(
        'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2',
        [hashedNewPassword, user_id]
      );

      res.json({ message: 'Пароль успешно изменен' });
    } catch (error) {
      console.error('Change password error:', error);
      res.status(500).json({ message: 'Ошибка при изменении пароля' });
    }
  },

  async getAllUsers(req, res) {
    try {
      const result = await pool.query(
        `SELECT user_id, email, full_name, phone, default_address, role_id, created_at, updated_at 
         FROM users 
         ORDER BY created_at DESC`
      );

      res.json(result.rows);
    } catch (error) {
      console.error('Get all users error:', error);
      res.status(500).json({ message: 'Ошибка при получении пользователей' });
    }
  },

  async getUserById(req, res) {
    try {
      const { id } = req.params;

      const result = await pool.query(
        `SELECT user_id, email, full_name, phone, default_address, role_id, created_at, updated_at 
         FROM users WHERE user_id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Get user by id error:', error);
      res.status(500).json({ message: 'Ошибка при получении пользователя' });
    }
  },

  async updateUserRole(req, res) {
    try {
      const { id } = req.params;
      const { role_id } = req.body;

      const result = await pool.query(
        `UPDATE users 
         SET role_id = $1, updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $2 
         RETURNING user_id, email, full_name, phone, default_address, role_id, created_at, updated_at`,
        [role_id, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Пользователь не найден' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Update user role error:', error);
      res.status(500).json({ message: 'Ошибка при обновлении роли пользователя' });
    }
  }
};