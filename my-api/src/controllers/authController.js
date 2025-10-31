import pool from '../config/database.js';
import bcrypt from 'bcrypt';

export const authController = {
  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: 'Email и пароль обязательны' });
      }

      const userResult = await pool.query(
        `SELECT u.*, r.role_name 
         FROM users u 
         LEFT JOIN roles r ON u.role_id = r.role_id 
         WHERE u.email = $1`,
        [email]
      );

      const user = userResult.rows[0];
      if (!user) {
        return res.status(401).json({ message: 'Неверный email или пароль' });
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ message: 'Неверный email или пароль' });
      }

      const { password: _, ...userWithoutPassword } = user;

      res.json({
        user: userWithoutPassword
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Ошибка сервера' });
    }
  },

  async register(req, res) {
    try {
      const { email, password, full_name, phone, default_address } = req.body;

      if (!email || !password || !full_name) {
        return res.status(400).json({ message: 'Email, пароль и полное имя обязательны' });
      }

      const existingUser = await pool.query(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );

      if (existingUser.rows.length > 0) {
        return res.status(400).json({ message: 'Пользователь с таким email уже существует' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      
      const newUser = await pool.query(
        `INSERT INTO users (email, password, full_name, phone, default_address, role_id) 
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING user_id, email, full_name, phone, default_address, role_id, created_at`,
        [email, hashedPassword, full_name, phone, default_address, 2]
      );

      const user = newUser.rows[0];

      res.status(201).json({
        user
      });
    } catch (error) {
      console.error('Register error:', error);
      res.status(500).json({ message: 'Ошибка сервера' });
    }
  }
};