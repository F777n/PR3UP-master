// components/CreateOrder.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ordersAPI } from '../api/orders';

const CreateOrder = ({ cartItems, onOrderCreated }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    delivery_address: user?.default_address || '',
    delivery_date: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dateError, setDateError] = useState('');
  const [dateRange, setDateRange] = useState(null);
  const dateInputRef = useRef(null);

  // Загружаем допустимый диапазон дат с сервера
  useEffect(() => {
    const loadDateRange = async () => {
      try {
        const range = await ordersAPI.getDeliveryDateRange();
        setDateRange(range);
      } catch (error) {
        console.error('Error loading date range:', error);
        // Используем дефолтные значения
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const maxDate = new Date();
        maxDate.setFullYear(maxDate.getFullYear() + 1);
        
        setDateRange({
          min_date: today.toISOString().split('T')[0],
          max_date: maxDate.toISOString().split('T')[0],
          current_year: today.getFullYear(),
          max_year: maxDate.getFullYear()
        });
      }
    };

    loadDateRange();
  }, []);

  // Получаем текущую дату в формате YYYY-MM-DD
  const getTodayDate = () => {
    return dateRange?.min_date || new Date().toISOString().split('T')[0];
  };

  // Получаем максимальную дату (+1 год от текущей)
  const getMaxDate = () => {
    return dateRange?.max_date || new Date(new Date().getFullYear() + 1, 11, 31).toISOString().split('T')[0];
  };

  // Строгая валидация даты
  const validateDateStrict = (dateString) => {
    if (!dateString) {
      return 'Выберите дату доставки';
    }

    const date = new Date(dateString);
    const today = new Date(getTodayDate());
    const maxDate = new Date(getMaxDate());

    // Проверяем, что дата валидна
    if (isNaN(date.getTime())) {
      return 'Неверный формат даты';
    }

    // Проверяем, что дата в пределах допустимого диапазона
    if (date < today) {
      return 'Дата доставки не может быть в прошлом';
    }

    if (date > maxDate) {
      return 'Дата доставки не может быть более чем на 1 год вперед';
    }

    // Дополнительная проверка на разумные года
    const currentYear = dateRange?.current_year || new Date().getFullYear();
    const selectedYear = date.getFullYear();
    
    if (selectedYear < currentYear || selectedYear > currentYear + 1) {
      return 'Укажите корректный год доставки. Допустимы только текущий и следующий год';
    }

    return '';
  };

  // Валидация при изменении даты
  const handleDateChange = (e) => {
    const value = e.target.value;
    
    // Сразу валидируем
    const validationError = validateDateStrict(value);
    setDateError(validationError);

    if (!validationError) {
      setFormData(prev => ({
        ...prev,
        delivery_date: value
      }));
    } else {
      // Если ошибка, сбрасываем дату
      setFormData(prev => ({
        ...prev,
        delivery_date: ''
      }));
    }

    if (error) setError('');
  };

  // Принудительная валидация при отправке
  useEffect(() => {
    if (formData.delivery_date) {
      const error = validateDateStrict(formData.delivery_date);
      if (error) {
        setFormData(prev => ({ ...prev, delivery_date: '' }));
        setDateError(error);
      }
    }
  }, [formData.delivery_date]);

  // Блокировка всех способов ввода
  const handleDateInput = (e) => {
    e.preventDefault();
    dateInputRef.current?.showPicker();
  };

  const handleDateFocus = (e) => {
    e.target.showPicker();
  };

  const handleDateKeyDown = (e) => {
    e.preventDefault();
    if (e.key === 'Enter' || e.key === ' ') {
      e.target.showPicker();
    }
  };

  // Валидация всей формы
  const validateForm = () => {
    if (!formData.delivery_date) {
      setDateError('Выберите дату доставки');
      setError('Выберите дату доставки');
      return false;
    }

    // Финальная проверка даты
    const dateValidationError = validateDateStrict(formData.delivery_date);
    if (dateValidationError) {
      setDateError(dateValidationError);
      setError(dateValidationError);
      return false;
    }

    if (!formData.delivery_address.trim()) {
      setError('Адрес доставки обязателен');
      return false;
    }

    if (cartItems.length === 0) {
      setError('Корзина пуста');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setDateError('');

    // Двойная проверка перед отправкой
    const dateValidationError = validateDateStrict(formData.delivery_date);
    if (dateValidationError) {
      setDateError(dateValidationError);
      setError(dateValidationError);
      setFormData(prev => ({ ...prev, delivery_date: '' }));
      return;
    }

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        user_id: user.user_id,
        delivery_address: formData.delivery_address,
        delivery_date: formData.delivery_date
      };

      const result = await ordersAPI.create(orderData);
      alert(`Заказ успешно создан! Номер заказа: #${result.order_id}`);
      onOrderCreated(result);
    } catch (err) {
      setError(err.message || 'Ошибка при создании заказа');
    } finally {
      setLoading(false);
    }
  };

  const handleAddressChange = (e) => {
    setFormData(prev => ({
      ...prev,
      delivery_address: e.target.value
    }));
    if (error) setError('');
  };

  const useProfileAddress = () => {
    if (user?.default_address) {
      setFormData(prev => ({
        ...prev,
        delivery_address: user.default_address
      }));
    }
  };

  const totalAmount = cartItems.reduce((sum, item) => {
    return sum + (item.price * item.quantity);
  }, 0);

  if (!dateRange) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="order-form-container">
      <h3>Оформление заказа</h3>
      
      {error && <div className="error-message">{error}</div>}

      <div className="order-summary">
        <h4>Сумма заказа: {totalAmount.toLocaleString('ru-RU')} ₽</h4>
        <p>Товаров в заказе: {cartItems.length}</p>
      </div>

      <form onSubmit={handleSubmit} className="order-form">
        <div className="form-group">
          <label htmlFor="delivery_address">Адрес доставки *</label>
          <textarea
            id="delivery_address"
            name="delivery_address"
            value={formData.delivery_address}
            onChange={handleAddressChange}
            placeholder="Введите полный адрес доставки"
            rows="3"
            required
          />
          {user?.default_address && (
            <button 
              type="button" 
              className="btn-use-address"
              onClick={useProfileAddress}
            >
              Использовать адрес из профиля
            </button>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="delivery_date">Дата доставки *</label>
          <div className="date-input-wrapper">
            <input
              ref={dateInputRef}
              type="date"
              id="delivery_date"
              name="delivery_date"
              value={formData.delivery_date}
              onChange={handleDateChange}
              onInput={handleDateInput}
              onFocus={handleDateFocus}
              onKeyDown={handleDateKeyDown}
              min={getTodayDate()}
              max={getMaxDate()}
              required
              className={dateError ? 'error date-input' : 'date-input'}
              readOnly
            />
            <span className="date-calendar-icon">📅</span>
          </div>
          {dateError && <div className="field-error">{dateError}</div>}
          <small>
            Выберите дату от {getTodayDate()} до {getMaxDate()}
          </small>
        </div>

        <div className="order-total-section">
          <div className="total-row">
            <span>Товары ({cartItems.length} шт.):</span>
            <span>{totalAmount.toLocaleString('ru-RU')} ₽</span>
          </div>
          <div className="total-row">
            <span>Доставка:</span>
            <span>Бесплатно</span>
          </div>
          <div className="total-row final-total">
            <span>Итого:</span>
            <span>{totalAmount.toLocaleString('ru-RU')} ₽</span>
          </div>
        </div>

        <button 
          type="submit" 
          className="btn btn-primary btn-lg"
          disabled={loading || cartItems.length === 0 || !!dateError}
        >
          {loading ? 'Создание заказа...' : 'Оформить заказ'}
        </button>
      </form>
    </div>
  );
};

export default CreateOrder;