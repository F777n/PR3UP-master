import pool from '../config/database.js';

export const cartController = {
  async getCart(req, res) {
    try {
      const { user_id } = req.params;
      
      const result = await pool.query(
        `SELECT ci.*, p.name, p.price, p.duration, p.image_url, p.stock_quantity, c.name as category_name
         FROM cart_items ci
         LEFT JOIN products p ON ci.product_id = p.product_id
         LEFT JOIN categories c ON p.category_id = c.category_id
         WHERE ci.user_id = $1 AND p.is_active = true`,
        [user_id]
      );
      
      res.json(result.rows);
    } catch (error) {
      console.error('Get cart error:', error);
      res.status(500).json({ message: 'Ошибка при получении корзины' });
    }
  },

  async addToCart(req, res) {
    try {
      const { user_id } = req.params;
      const { product_id, quantity = 1 } = req.body;

      if (!product_id) {
        return res.status(400).json({ message: 'ID товара обязательно' });
      }

      // Проверяем существование товара
      const productResult = await pool.query(
        'SELECT * FROM products WHERE product_id = $1 AND is_active = true',
        [product_id]
      );

      if (productResult.rows.length === 0) {
        return res.status(404).json({ message: 'Товар не найден' });
      }

      // Проверяем наличие на складе
      const product = productResult.rows[0];
      if (product.stock_quantity < quantity) {
        return res.status(400).json({ 
          message: `Недостаточно товара на складе. Доступно: ${product.stock_quantity}` 
        });
      }

      // Проверяем, есть ли уже товар в корзине
      const existingItem = await pool.query(
        'SELECT * FROM cart_items WHERE user_id = $1 AND product_id = $2',
        [user_id, product_id]
      );

      let result;
      if (existingItem.rows.length > 0) {
        // Обновляем количество
        result = await pool.query(
          'UPDATE cart_items SET quantity = quantity + $1 WHERE user_id = $2 AND product_id = $3 RETURNING *',
          [quantity, user_id, product_id]
        );
      } else {
        // Добавляем новый товар
        result = await pool.query(
          'INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3) RETURNING *',
          [user_id, product_id, quantity]
        );
      }

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Add to cart error:', error);
      res.status(500).json({ message: 'Ошибка при добавлении в корзину' });
    }
  },

  async updateCartItem(req, res) {
    try {
      const { user_id, product_id } = req.params;
      const { quantity } = req.body;

      if (!quantity || quantity < 0) {
        return res.status(400).json({ message: 'Количество должно быть положительным числом' });
      }

      if (quantity === 0) {
        // Удаляем товар из корзины
        await pool.query(
          'DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2',
          [user_id, product_id]
        );
        return res.json({ message: 'Товар удален из корзины' });
      }

      // Проверяем наличие на складе
      const productResult = await pool.query(
        'SELECT stock_quantity FROM products WHERE product_id = $1',
        [product_id]
      );

      if (productResult.rows.length === 0) {
        return res.status(404).json({ message: 'Товар не найден' });
      }

      if (productResult.rows[0].stock_quantity < quantity) {
        return res.status(400).json({ 
          message: `Недостаточно товара на складе. Доступно: ${productResult.rows[0].stock_quantity}` 
        });
      }

      const result = await pool.query(
        'UPDATE cart_items SET quantity = $1 WHERE user_id = $2 AND product_id = $3 RETURNING *',
        [quantity, user_id, product_id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Товар в корзине не найден' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Update cart item error:', error);
      res.status(500).json({ message: 'Ошибка при обновлении корзины' });
    }
  },

  async removeFromCart(req, res) {
    try {
      const { user_id, product_id } = req.params;
      
      const result = await pool.query(
        'DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2 RETURNING *',
        [user_id, product_id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Товар в корзине не найден' });
      }

      res.json({ message: 'Товар удален из корзины' });
    } catch (error) {
      console.error('Remove from cart error:', error);
      res.status(500).json({ message: 'Ошибка при удалении из корзины' });
    }
  },

  async clearCart(req, res) {
    try {
      const { user_id } = req.params;
      
      await pool.query(
        'DELETE FROM cart_items WHERE user_id = $1',
        [user_id]
      );

      res.json({ message: 'Корзина очищена' });
    } catch (error) {
      console.error('Clear cart error:', error);
      res.status(500).json({ message: 'Ошибка при очистке корзины' });
    }
  }
};