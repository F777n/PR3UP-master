import express from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// Database connection
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'bike_store',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '1234',
});

// ===== AUTH ROUTES =====
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email и пароль обязательны' });

    const result = await pool.query(
      `SELECT u.*, r.role_name FROM users u LEFT JOIN roles r ON u.role_id = r.role_id WHERE u.email = $1`,
      [email]
    );

    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ success: false, message: 'Неверный email или пароль' });
    }

    // ПРОСТАЯ ПРОВЕРКА ПАРОЛЯ (без bcrypt)
    const isPasswordValid = (user.password === password);
    
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Неверный email или пароль' });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, full_name, phone, default_address } = req.body;
    if (!email || !password || !full_name) return res.status(400).json({ success: false, message: 'Email, пароль и полное имя обязательны' });

    const existingUser = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) return res.status(400).json({ success: false, message: 'Пользователь с таким email уже существует' });

    // СОХРАНЯЕМ ПАРОЛЬ КАК ЕСТЬ (без хеширования)
    const newUser = await pool.query(
      `INSERT INTO users (email, password, full_name, phone, default_address, role_id) VALUES ($1, $2, $3, $4, $5, 2) RETURNING user_id, email, full_name, phone, default_address, role_id, created_at`,
      [email, password, full_name, phone, default_address]
    );

    res.status(201).json({ success: true, user: newUser.rows[0] });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
});

// ===== PRODUCTS ROUTES =====
app.get('/api/products', async (req, res) => {
  try {
    const { category_id } = req.query;
    let query = `SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.category_id WHERE p.is_active = true`;
    let params = [];

    if (category_id) {
      query += ` AND p.category_id = $1`;
      params.push(category_id);
    }

    query += ` ORDER BY p.product_id`;
    const result = await pool.query(query, params);
    
    
    const products = result.rows.map(product => ({
      ...product,
      image_url: product.image_url?.startsWith('http') ? product.image_url : `https://via.placeholder.com/300x300?text=${encodeURIComponent(product.name)}`
    }));

    res.json(products);
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Ошибка при получении товаров' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.category_id WHERE p.product_id = $1 AND p.is_active = true`,
      [id]
    );

    if (result.rows.length === 0) return res.status(404).json({ message: 'Товар не найден' });
    
    const product = result.rows[0];
    product.image_url = product.image_url?.startsWith('http') ? product.image_url : `https://via.placeholder.com/500x500?text=${encodeURIComponent(product.name)}`;
    
    res.json(product);
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Ошибка при получении товара' });
  }
});

// ===== CATEGORIES ROUTES =====
app.get('/api/categories', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY name');
    res.json(result.rows);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Ошибка при получении категорий' });
  }
});

// ===== CART ROUTES =====
app.get('/api/cart/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    const result = await pool.query(
      `SELECT ci.*, p.name, p.price, p.image_url, c.name as category_name FROM cart_items ci LEFT JOIN products p ON ci.product_id = p.product_id LEFT JOIN categories c ON p.category_id = c.category_id WHERE ci.user_id = $1 AND p.is_active = true`,
      [user_id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ message: 'Ошибка при получении корзины' });
  }
});

app.post('/api/cart/:user_id/add', async (req, res) => {
  try {
    const { user_id } = req.params;
    const { product_id, quantity = 1 } = req.body;

    const existingItem = await pool.query(
      'SELECT * FROM cart_items WHERE user_id = $1 AND product_id = $2',
      [user_id, product_id]
    );

    let result;
    if (existingItem.rows.length > 0) {
      result = await pool.query(
        'UPDATE cart_items SET quantity = quantity + $1 WHERE user_id = $2 AND product_id = $3 RETURNING *',
        [quantity, user_id, product_id]
      );
    } else {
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
});

app.put('/api/cart/:user_id/item/:product_id', async (req, res) => {
  try {
    const { user_id, product_id } = req.params;
    const { quantity } = req.body;

    if (quantity <= 0) {
      await pool.query('DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2', [user_id, product_id]);
      return res.json({ message: 'Товар удален из корзины' });
    }

    const result = await pool.query(
      'UPDATE cart_items SET quantity = $1 WHERE user_id = $2 AND product_id = $3 RETURNING *',
      [quantity, user_id, product_id]
    );

    if (result.rows.length === 0) return res.status(404).json({ message: 'Товар в корзине не найден' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update cart item error:', error);
    res.status(500).json({ message: 'Ошибка при обновлении корзины' });
  }
});

app.delete('/api/cart/:user_id/item/:product_id', async (req, res) => {
  try {
    const { user_id, product_id } = req.params;
    await pool.query('DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2', [user_id, product_id]);
    res.json({ message: 'Товар удален из корзины' });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ message: 'Ошибка при удалении из корзины' });
  }
});

// ДОБАВЛЯЕМ МАРШРУТ ДЛЯ ОЧИСТКИ КОРЗИНЫ
app.delete('/api/cart/:user_id/clear', async (req, res) => {
  try {
    const { user_id } = req.params;
    await pool.query('DELETE FROM cart_items WHERE user_id = $1', [user_id]);
    res.json({ message: 'Корзина очищена' });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ message: 'Ошибка при очистке корзины' });
  }
});

// ===== ORDERS ROUTES =====
app.post('/api/orders', async (req, res) => {
  const client = await pool.connect();
  try {
    const { user_id, delivery_address, delivery_date } = req.body;
    
    // ВАЛИДАЦИЯ ДАННЫХ
    if (!delivery_address || !delivery_address.trim()) {
      return res.status(400).json({ message: 'Адрес доставки обязателен' });
    }
    
    if (!delivery_date) {
      return res.status(400).json({ message: 'Дата доставки обязательна' });
    }

    // ПРОВЕРКА ФОРМАТА ДАТЫ
    const deliveryDate = new Date(delivery_date);
    if (isNaN(deliveryDate.getTime())) {
      return res.status(400).json({ message: 'Неверный формат даты' });
    }

    // ПРОВЕРКА ЧТО ДАТА НЕ В ПРОШЛОМ
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (deliveryDate < today) {
      return res.status(400).json({ message: 'Дата доставки не может быть в прошлом' });
    }

    await client.query('BEGIN');

    // Get cart items
    const cartResult = await client.query(
      `SELECT ci.*, p.price, p.name, p.stock_quantity FROM cart_items ci LEFT JOIN products p ON ci.product_id = p.product_id WHERE ci.user_id = $1 AND p.is_active = true`,
      [user_id]
    );

    if (cartResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Корзина пуста' });
    }

    // ПРОВЕРКА НАЛИЧИЯ ТОВАРОВ НА СКЛАДЕ
    for (const item of cartResult.rows) {
      if (item.stock_quantity < item.quantity) {
        await client.query('ROLLBACK');
        return res.status(400).json({ 
          message: `Недостаточно товара "${item.name}" на складе. Доступно: ${item.stock_quantity}, запрошено: ${item.quantity}` 
        });
      }
    }

    // Calculate total
    const total_amount = cartResult.rows.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Create order
    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total_amount, status_id, delivery_address, delivery_date) VALUES ($1, $2, 1, $3, $4) RETURNING *`,
      [user_id, total_amount, delivery_address.trim(), delivery_date]
    );

    const order = orderResult.rows[0];

    // Add order items and update stock
    for (const item of cartResult.rows) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)`,
        [order.order_id, item.product_id, item.quantity, item.price]
      );

      await client.query(
        'UPDATE products SET stock_quantity = stock_quantity - $1 WHERE product_id = $2',
        [item.quantity, item.product_id]
      );
    }

    // Clear cart
    await client.query('DELETE FROM cart_items WHERE user_id = $1', [user_id]);

    await client.query('COMMIT');
    
    // ПОЛУЧАЕМ ПОЛНУЮ ИНФОРМАЦИЮ О ЗАКАЗЕ
    const fullOrderResult = await client.query(
      `SELECT o.*, os.status_name FROM orders o LEFT JOIN order_statuses os ON o.status_id = os.status_id WHERE o.order_id = $1`,
      [order.order_id]
    );

    res.status(201).json(fullOrderResult.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Ошибка при создании заказа: ' + error.message });
  } finally {
    client.release();
  }
});

app.get('/api/orders/user/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    const result = await pool.query(
      `SELECT o.*, os.status_name FROM orders o LEFT JOIN order_statuses os ON o.status_id = os.status_id WHERE o.user_id = $1 ORDER BY o.order_date DESC`,
      [user_id]
    );

    const ordersWithItems = await Promise.all(
      result.rows.map(async (order) => {
        const itemsResult = await pool.query(
          `SELECT oi.*, p.name, p.image_url FROM order_items oi LEFT JOIN products p ON oi.product_id = p.product_id WHERE oi.order_id = $1`,
          [order.order_id]
        );
        return { ...order, items: itemsResult.rows };
      })
    );

    res.json(ordersWithItems);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ message: 'Ошибка при получении заказов' });
  }
});

// ===== REVIEWS ROUTES =====
app.get('/api/reviews/product/:product_id', async (req, res) => {
  try {
    const { product_id } = req.params;
    const result = await pool.query(
      `SELECT r.*, u.full_name FROM reviews r LEFT JOIN users u ON r.user_id = u.user_id WHERE r.product_id = $1 ORDER BY r.created_at DESC`,
      [product_id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ message: 'Ошибка при получении отзывов' });
  }
});

app.post('/api/reviews', async (req, res) => {
  try {
    const { user_id, product_id, rating, comment } = req.body;
    if (!rating || !comment) return res.status(400).json({ message: 'Рейтинг и комментарий обязательны' });

    const existingReview = await pool.query(
      'SELECT * FROM reviews WHERE user_id = $1 AND product_id = $2',
      [user_id, product_id]
    );

    if (existingReview.rows.length > 0) return res.status(400).json({ message: 'Вы уже оставляли отзыв на этот товар' });

    const result = await pool.query(
      'INSERT INTO reviews (user_id, product_id, rating, comment) VALUES ($1, $2, $3, $4) RETURNING *',
      [user_id, product_id, rating, comment]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: 'Ошибка при создании отзыва' });
  }
});

// ===== USERS ROUTES =====
app.get('/api/users/profile/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    const result = await pool.query(
      'SELECT user_id, email, full_name, phone, default_address, role_id, created_at FROM users WHERE user_id = $1',
      [user_id]
    );

    if (result.rows.length === 0) return res.status(404).json({ message: 'Пользователь не найден' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Ошибка при получении профиля' });
  }
});

app.put('/api/users/profile/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    const { full_name, email, phone, default_address } = req.body;

    const result = await pool.query(
      `UPDATE users SET full_name = $1, email = $2, phone = $3, default_address = $4, updated_at = CURRENT_TIMESTAMP WHERE user_id = $5 RETURNING user_id, email, full_name, phone, default_address, role_id, created_at, updated_at`,
      [full_name, email, phone, default_address, user_id]
    );

    if (result.rows.length === 0) return res.status(404).json({ message: 'Пользователь не найден' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Ошибка при обновлении профиля' });
  }
});

// ===== ADMIN ROUTES =====
app.get('/api/admin/products', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products ORDER BY product_id');
    res.json(result.rows);
  } catch (error) {
    console.error('Get admin products error:', error);
    res.status(500).json({ message: 'Ошибка при получении товаров' });
  }
});

app.post('/api/admin/products', async (req, res) => {
  try {
    const { name, description, price, stock_quantity, image_url, category_id } = req.body;
    const result = await pool.query(
      `INSERT INTO products (name, description, price, stock_quantity, image_url, category_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, description, price, stock_quantity, image_url, category_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Ошибка при создании товара' });
  }
});

app.put('/api/admin/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock_quantity, image_url, category_id, is_active } = req.body;
    const result = await pool.query(
      `UPDATE products SET name = $1, description = $2, price = $3, stock_quantity = $4, image_url = $5, category_id = $6, is_active = $7, updated_at = CURRENT_TIMESTAMP WHERE product_id = $8 RETURNING *`,
      [name, description, price, stock_quantity, image_url, category_id, is_active, id]
    );

    if (result.rows.length === 0) return res.status(404).json({ message: 'Товар не найден' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Ошибка при обновлении товара' });
  }
});

app.delete('/api/admin/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'UPDATE products SET is_active = false WHERE product_id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) return res.status(404).json({ message: 'Товар не найден' });
    res.json({ message: 'Товар удален' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Ошибка при удалении товара' });
  }
});

// ===== HEALTH CHECK =====
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT NOW()');
    res.json({ 
      message: 'Bike Store API работает нормально', 
      database: 'connected',
      timestamp: new Date().toLocaleString('ru-RU')
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Ошибка подключения к БД', 
      database: 'disconnected',
      error: error.message 
    });
  }
});


app.listen(PORT, () => {
  console.log('\nBike Store Server запущен!');
  console.log(`Порт: ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log('\nТестовые пользователи:');
  console.log('   Админ: admin@bike.com / 1234');
  console.log('   Пользователь: user@bike.com / 1234');
  console.log('   Пользователь 2: alex@bike.com / 1234');
});