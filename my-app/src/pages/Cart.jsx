import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { ordersAPI } from '../api/orders';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, clearCart, getTotalPrice, loadCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [deliveryAddress, setDeliveryAddress] = useState(user?.default_address || '');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [orderError, setOrderError] = useState('');

  // Устанавливаем минимальную дату как сегодня
  const today = new Date();
  const minDate = today.toISOString().split('T')[0];

  // Устанавливаем максимальную дату (например, +1 год)
  const maxDate = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate()).toISOString().split('T')[0];

  const handleCreateOrder = async () => {
    setOrderError('');
    
    if (!deliveryAddress.trim()) {
      setOrderError('Пожалуйста, укажите адрес доставки');
      return;
    }

    if (!deliveryDate) {
      setOrderError('Пожалуйста, укажите дату доставки');
      return;
    }

    const selectedDate = new Date(deliveryDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      setOrderError('Дата доставки не может быть в прошлом');
      return;
    }

    try {
      setCreatingOrder(true);
      const order = await ordersAPI.create({
        user_id: user.user_id,
        delivery_address: deliveryAddress.trim(),
        delivery_date: deliveryDate
      });
      
      await clearCart();
      alert(`Заказ успешно создан! Номер заказа: #${order.order_id}`);
      navigate('/dashboard');
    } catch (error) {
      console.error('Order creation error:', error);
      setOrderError(error.message || 'Ошибка при создании заказа');
    } finally {
      setCreatingOrder(false);
    }
  };

  const handleClearCart = async () => {
    if (window.confirm('Вы уверены, что хотите очистить корзину?')) {
      try {
        await clearCart();
      } catch (error) {
        alert('Ошибка при очистке корзины: ' + error.message);
      }
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="page">
        <h2>Корзина</h2>
        <div className="empty-cart">
          <p>Ваша корзина пуста</p>
          <button className="continue-shopping" onClick={() => navigate('/')}>
            Продолжить покупки
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="cart-header">
        <h2>Корзина ({cart.items.reduce((total, item) => total + item.quantity, 0)} товаров)</h2>
        <button className="clear-btn" onClick={handleClearCart}>
          Очистить корзину
        </button>
      </div>
      
      <div className="cart-items">
        {cart.items.map(item => (
          <div key={`${item.user_id}-${item.product_id}`} className="cart-item">
            <img 
              src={item.image_url || 'https://via.placeholder.com/80x80?text=No+Image'} 
              alt={item.name} 
              className="cart-item-image"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/80x80?text=No+Image';
              }}
            />
            <div className="cart-item-info">
              <h3>{item.name}</h3>
              <p className="item-category">{item.category_name}</p>
              {item.duration && (
                <p className="item-duration">Длительность: {item.duration} ч.</p>
              )}
              <p className="item-price">Цена: {item.price.toLocaleString()} ₽</p>
              <div className="quantity-controls">
                <button 
                  className="quantity-btn"
                  onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                >
                  -
                </button>
                <span className="quantity-display">{item.quantity}</span>
                <button 
                  className="quantity-btn"
                  onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                >
                  +
                </button>
              </div>
            </div>
            <div className="cart-item-total">
              {(item.price * item.quantity).toLocaleString()} ₽
            </div>
            <button 
              className="remove-btn"
              onClick={() => removeFromCart(item.product_id)}
            >
              Удалить
            </button>
          </div>
        ))}
      </div>
      
      <div className="order-form">
        <h3>Оформление заказа</h3>
        
        {orderError && <div className="error-message">{orderError}</div>}
        
        <div className="form-group">
          <label>Адрес доставки *</label>
          <textarea
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            placeholder="Введите полный адрес доставки"
            rows="3"
            required
          />
          {user?.default_address && (
            <button 
              type="button" 
              className="use-default-address"
              onClick={() => setDeliveryAddress(user.default_address)}
            >
              Использовать адрес из профиля
            </button>
          )}
        </div>

        <div className="form-group">
          <label>Дата доставки *</label>
          <input
            type="date"
            value={deliveryDate}
            onChange={(e) => setDeliveryDate(e.target.value)}
            min={minDate}
            max={maxDate}
            required
          />
          <small>Выберите дату от {minDate} до {maxDate}</small>
        </div>

        <div className="cart-summary">
          <div className="summary-row">
            <span>Товары ({cart.items.reduce((total, item) => total + item.quantity, 0)} шт.):</span>
            <span>{getTotalPrice().toLocaleString()} ₽</span>
          </div>
          <div className="summary-row">
            <span>Доставка:</span>
            <span>Бесплатно</span>
          </div>
          <div className="summary-row total">
            <strong>Итого:</strong>
            <strong>{getTotalPrice().toLocaleString()} ₽</strong>
          </div>
        </div>

        <div className="cart-total">
          <button 
            className="checkout-btn"
            onClick={handleCreateOrder}
            disabled={creatingOrder}
          >
            {creatingOrder ? 'Оформление...' : `Оформить заказ • ${getTotalPrice().toLocaleString()} ₽`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;