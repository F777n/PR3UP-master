import pool from '../config/database.js';

export const Order = {
  async create(orderData) {
    const { user_id, total_amount, items } = orderData;
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      
      const orderResult = await client.query(
        `INSERT INTO orders (user_id, total_amount, status_id) 
         VALUES ($1, $2, 1) RETURNING *`,
        [user_id, total_amount]
      );

      const order = orderResult.rows[0];

      
      for (const item of items) {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, quantity, price) 
           VALUES ($1, $2, $3, $4)`,
          [order.order_id, item.product_id, item.quantity, item.price]
        );
      }

      await client.query('COMMIT');
      return order;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  async findByUserId(user_id) {
    const result = await pool.query(
      `SELECT o.*, os.status_name, 
              json_agg(
                json_build_object(
                  'product_id', oi.product_id,
                  'quantity', oi.quantity,
                  'price', oi.price,
                  'name', p.name
                )
              ) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.order_id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.product_id
       LEFT JOIN order_statuses os ON o.status_id = os.status_id
       WHERE o.user_id = $1
       GROUP BY o.order_id, os.status_name
       ORDER BY o.order_date DESC`,
      [user_id]
    );
    return result.rows;
  },

  async findAll() {
    const result = await pool.query(
      `SELECT o.*, os.status_name, u.email, u.first_name, u.last_name,
              json_agg(
                json_build_object(
                  'product_id', oi.product_id,
                  'quantity', oi.quantity,
                  'price', oi.price,
                  'name', p.name
                )
              ) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.order_id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.product_id
       LEFT JOIN order_statuses os ON o.status_id = os.status_id
       LEFT JOIN users u ON o.user_id = u.user_id
       GROUP BY o.order_id, os.status_name, u.user_id
       ORDER BY o.order_date DESC`
    );
    return result.rows;
  }
};