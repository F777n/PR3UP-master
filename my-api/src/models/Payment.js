import pool from '../config/database.js';

export const Payment = {
  async create(paymentData) {
    const { order_id, amount, method_id, status_id, transaction_id } = paymentData;
    
    const result = await pool.query(
      `INSERT INTO payments (order_id, amount, method_id, status_id, transaction_id) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [order_id, amount, method_id, status_id, transaction_id]
    );
    
    return result.rows[0];
  },

  async findByOrderId(order_id) {
    const result = await pool.query(
      `SELECT p.*, pm.method_name, ps.status_name
       FROM payments p
       LEFT JOIN payment_methods pm ON p.method_id = pm.method_id
       LEFT JOIN payment_statuses ps ON p.status_id = ps.status_id
       WHERE p.order_id = $1`,
      [order_id]
    );
    
    return result.rows[0];
  },

  async findByUserId(user_id) {
    const result = await pool.query(
      `SELECT p.*, pm.method_name, ps.status_name, o.order_id
       FROM payments p
       LEFT JOIN payment_methods pm ON p.method_id = pm.method_id
       LEFT JOIN payment_statuses ps ON p.status_id = ps.status_id
       LEFT JOIN orders o ON p.order_id = o.order_id
       WHERE o.user_id = $1
       ORDER BY p.created_at DESC`,
      [user_id]
    );
    
    return result.rows;
  },

  async updateStatus(payment_id, status_id) {
    const result = await pool.query(
      `UPDATE payments 
       SET status_id = $1 
       WHERE payment_id = $2 
       RETURNING *`,
      [status_id, payment_id]
    );
    
    return result.rows[0];
  },

  async findAll() {
    const result = await pool.query(
      `SELECT p.*, pm.method_name, ps.status_name, o.order_id, u.email, u.first_name, u.last_name
       FROM payments p
       LEFT JOIN payment_methods pm ON p.method_id = pm.method_id
       LEFT JOIN payment_statuses ps ON p.status_id = ps.status_id
       LEFT JOIN orders o ON p.order_id = o.order_id
       LEFT JOIN users u ON o.user_id = u.user_id
       ORDER BY p.created_at DESC`
    );
    
    return result.rows;
  },

  async getPaymentMethods() {
    const result = await pool.query(
      'SELECT * FROM payment_methods WHERE is_active = true ORDER BY method_id'
    );
    
    return result.rows;
  },

  async getPaymentStatuses() {
    const result = await pool.query(
      'SELECT * FROM payment_statuses ORDER BY status_id'
    );
    
    return result.rows;
  },

  async processRefund(payment_id, refund_amount) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Get current payment
      const paymentResult = await client.query(
        'SELECT * FROM payments WHERE payment_id = $1',
        [payment_id]
      );
      
      const payment = paymentResult.rows[0];
      if (!payment) {
        throw new Error('Платеж не найден');
      }

      // Update payment status to refunded
      const updateResult = await client.query(
        `UPDATE payments 
         SET status_id = (SELECT status_id FROM payment_statuses WHERE status_name = 'refunded')
         WHERE payment_id = $1 
         RETURNING *`,
        [payment_id]
      );

      await client.query('COMMIT');
      return updateResult.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
};