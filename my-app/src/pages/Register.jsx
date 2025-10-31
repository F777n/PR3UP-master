import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    default_address: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const navigate = useNavigate();
  const { register } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Специальная обработка для телефона
    if (name === 'phone') {
      // Удаляем все не-цифры и ограничиваем длину
      const phoneValue = value.replace(/\D/g, '').slice(0, 11);
      setFormData({
        ...formData,
        [name]: phoneValue
      });
      
      // Валидация в реальном времени
      if (phoneValue && phoneValue.length !== 11) {
        setFieldErrors(prev => ({
          ...prev,
          phone: 'Телефон должен содержать 11 цифр'
        }));
      } else {
        setFieldErrors(prev => ({
          ...prev,
          phone: ''
        }));
      }
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const validateForm = () => {
    const errors = {};

    // Валидация email
    if (!formData.email) {
      errors.email = 'Email обязателен';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Введите корректный email';
    }

    // Валидация пароля
    if (!formData.password) {
      errors.password = 'Пароль обязателен';
    } else if (formData.password.length < 6) {
      errors.password = 'Пароль должен быть не менее 6 символов';
    }

    // Валидация имени
    if (!formData.full_name.trim()) {
      errors.full_name = 'Имя обязательно';
    }

    // Валидация телефона (если указан)
    if (formData.phone && formData.phone.length !== 11) {
      errors.phone = 'Телефон должен содержать 11 цифр';
    } else if (formData.phone && !/^7\d{10}$/.test(formData.phone)) {
      errors.phone = 'Телефон должен начинаться с 7';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      await register(formData);
      alert('Регистрация успешна! Теперь войдите в систему.');
      navigate('/login');
    } catch (err) {
      setError(err.message || 'Ошибка при регистрации');
    } finally {
      setLoading(false);
    }
  };

  // Форматирование телефона для отображения
  const formatPhoneDisplay = (phone) => {
    if (!phone) return '';
    if (phone.length <= 1) return phone;
    if (phone.length <= 4) return `+7 (${phone.slice(1)}`;
    if (phone.length <= 7) return `+7 (${phone.slice(1, 4)}) ${phone.slice(4)}`;
    if (phone.length <= 9) return `+7 (${phone.slice(1, 4)}) ${phone.slice(4, 7)}-${phone.slice(7)}`;
    return `+7 (${phone.slice(1, 4)}) ${phone.slice(4, 7)}-${phone.slice(7, 9)}-${phone.slice(9)}`;
  };

  return (
    <div className="page">
      <div className="auth-container">
        <h2>Регистрация</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <input
              type="text"
              name="full_name"
              placeholder="Полное имя *"
              value={formData.full_name}
              onChange={handleChange}
              className={`auth-input ${fieldErrors.full_name ? 'error' : ''}`}
              required
            />
            {fieldErrors.full_name && (
              <span className="field-error">{fieldErrors.full_name}</span>
            )}
          </div>

          <div className="form-group">
            <input
              type="email"
              name="email"
              placeholder="Email *"
              value={formData.email}
              onChange={handleChange}
              className={`auth-input ${fieldErrors.email ? 'error' : ''}`}
              required
            />
            {fieldErrors.email && (
              <span className="field-error">{fieldErrors.email}</span>
            )}
          </div>

          <div className="form-group">
            <input
              type="password"
              name="password"
              placeholder="Пароль *"
              value={formData.password}
              onChange={handleChange}
              className={`auth-input ${fieldErrors.password ? 'error' : ''}`}
              required
            />
            {fieldErrors.password && (
              <span className="field-error">{fieldErrors.password}</span>
            )}
          </div>

          <div className="form-group">
            <input
              type="tel"
              name="phone"
              placeholder="Телефон (79991234567)"
              value={formatPhoneDisplay(formData.phone)}
              onChange={handleChange}
              className={`auth-input ${fieldErrors.phone ? 'error' : ''}`}
            />
            {fieldErrors.phone && (
              <span className="field-error">{fieldErrors.phone}</span>
            )}
            <small className="input-hint">
              {formData.phone ? `${formData.phone.length}/11 цифр` : ''}
            </small>
          </div>

          <div className="form-group">
            <textarea
              name="default_address"
              placeholder="Адрес по умолчанию"
              value={formData.default_address}
              onChange={handleChange}
              className="auth-input"
              rows="3"
            />
          </div>

          <button 
            type="submit" 
            className="auth-btn" 
            disabled={loading}
          >
            {loading ? 'Регистрация...' : 'Зарегистрироваться'}
          </button>
        </form>
        <p className="auth-link">
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;