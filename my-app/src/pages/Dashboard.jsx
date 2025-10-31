import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ordersAPI } from '../api/orders';

const Dashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadOrders();
    }
  }, [user]);

  const loadOrders = async () => {
    try {
      const data = await ordersAPI.getUserOrders(user.user_id);
      setOrders(data);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (statusName) => {
    const statusClasses = {
      pending: 'status-pending',
      processing: 'status-processing',
      completed: 'status-completed',
      cancelled: 'status-cancelled',
      shipped: 'status-shipped'
    };
    return <span className={`status-badge ${statusClasses[statusName] || ''}`}>{statusName}</span>;
  };

  if (!user) {
    return (
      <div className="page">
        <h2>Панель управления</h2>
        <p>Пожалуйста, войдите в систему.</p>
      </div>
    );
  }

  return (
    <div className="page">
      <h2>Панель управления</h2>
      
      <div className="user-welcome">
        <h3>Добро пожаловать, {user.full_name}!</h3>
        <p>Здесь вы можете просматривать историю заказов и управлять своим аккаунтом.</p>
      </div>

      <div className="dashboard-section">
        <h3>Мои заказы</h3>
        
        {loading ? (
          <div className="loading">Загрузка заказов...</div>
        ) : orders.length === 0 ? (
          <div className="no-orders">
            <p>У вас пока нет заказов.</p>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <div key={order.order_id} className="order-card">
                <div className="order-header">
                  <div className="order-info">
                    <strong>Заказ #{order.order_id}</strong>
                    <span>от {new Date(order.order_date).toLocaleDateString('ru-RU')}</span>
                  </div>
                  <div className="order-status">
                    {getStatusBadge(order.status_name)}
                  </div>
                </div>
                
                <div className="order-details">
                  <p><strong>Адрес доставки:</strong> {order.delivery_address}</p>
                  <p><strong>Дата доставки:</strong> {new Date(order.delivery_date).toLocaleDateString('ru-RU')}</p>
                  <p><strong>Сумма заказа:</strong> {order.total_amount.toLocaleString()} ₽</p>
                </div>

                <div className="order-items">
                  <h4>Товары:</h4>
                  {order.items && order.items.map(item => (
                    <div key={item.order_item_id} className="order-item">
                      <img 
                        src={item.image_url} 
                        alt={item.name}
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/50x50?text=No+Image';
                        }}
                      />
                      <span>{item.name}</span>
                      <span>{item.quantity} × {item.price.toLocaleString()} ₽</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;