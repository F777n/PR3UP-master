import pool from '../config/database.js';

export const reviewController = {
  async getProductReviews(req, res) {
    try {
      const { product_id } = req.params;
      
      const result = await pool.query(
        `SELECT r.*, u.full_name 
         FROM reviews r
         LEFT JOIN users u ON r.user_id = u.user_id
         WHERE r.product_id = $1
         ORDER BY r.created_at DESC`,
        [product_id]
      );
      
      res.json(result.rows);
    } catch (error) {
      console.error('Get product reviews error:', error);
      res.status(500).json({ message: 'Ошибка при получении отзывов' });
    }
  },

  async createReview(req, res) {
    try {
      const { user_id, product_id, rating, comment } = req.body;

      if (!rating || !comment) {
        return res.status(400).json({ message: 'Рейтинг и комментарий обязательны' });
      }

      if (rating < 1 || rating > 5) {
        return res.status(400).json({ message: 'Рейтинг должен быть от 1 до 5' });
      }

      // Проверяем, оставлял ли пользователь уже отзыв на этот товар
      const existingReview = await pool.query(
        'SELECT * FROM reviews WHERE user_id = $1 AND product_id = $2',
        [user_id, product_id]
      );

      if (existingReview.rows.length > 0) {
        return res.status(400).json({ message: 'Вы уже оставляли отзыв на этот товар' });
      }

      const result = await pool.query(
        'INSERT INTO reviews (user_id, product_id, rating, comment) VALUES ($1, $2, $3, $4) RETURNING *',
        [user_id, product_id, rating, comment]
      );

      // Получаем отзыв с именем пользователя
      const reviewWithUser = await pool.query(
        `SELECT r.*, u.full_name 
         FROM reviews r
         LEFT JOIN users u ON r.user_id = u.user_id
         WHERE r.review_id = $1`,
        [result.rows[0].review_id]
      );

      res.status(201).json(reviewWithUser.rows[0]);
    } catch (error) {
      console.error('Create review error:', error);
      res.status(500).json({ message: 'Ошибка при создании отзыва' });
    }
  },

  async updateReview(req, res) {
    try {
      const { review_id } = req.params;
      const { rating, comment } = req.body;

      if (!rating || !comment) {
        return res.status(400).json({ message: 'Рейтинг и комментарий обязательны' });
      }

      if (rating < 1 || rating > 5) {
        return res.status(400).json({ message: 'Рейтинг должен быть от 1 до 5' });
      }

      const result = await pool.query(
        'UPDATE reviews SET rating = $1, comment = $2 WHERE review_id = $3 RETURNING *',
        [rating, comment, review_id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Отзыв не найден' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Update review error:', error);
      res.status(500).json({ message: 'Ошибка при обновлении отзыва' });
    }
  },

  async deleteReview(req, res) {
    try {
      const { review_id } = req.params;
      
      const result = await pool.query(
        'DELETE FROM reviews WHERE review_id = $1 RETURNING *',
        [review_id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Отзыв не найден' });
      }

      res.json({ message: 'Отзыв удален' });
    } catch (error) {
      console.error('Delete review error:', error);
      res.status(500).json({ message: 'Ошибка при удалении отзыва' });
    }
  },

  async getProductRating(req, res) {
    try {
      const { product_id } = req.params;
      
      const result = await pool.query(
        'SELECT AVG(rating) as average_rating, COUNT(*) as review_count FROM reviews WHERE product_id = $1',
        [product_id]
      );
      
      res.json({
        average_rating: parseFloat(result.rows[0].average_rating) || 0,
        review_count: parseInt(result.rows[0].review_count)
      });
    } catch (error) {
      console.error('Get product rating error:', error);
      res.status(500).json({ message: 'Ошибка при получении рейтинга' });
    }
  }
};