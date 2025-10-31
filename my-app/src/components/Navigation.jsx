import React from 'react';
import { NavLink } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

const Navigation = () => {
  const { getTotalItems } = useCart();
  const { isDarkMode, toggleTheme } = useTheme();
  const { user, logout, isAdmin } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <nav className="navigation">
      <div className="nav-links">
        <NavLink 
          to="/" 
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
        >
          Главная
        </NavLink>
        
        {user ? (
          <>
            <NavLink 
              to="/cart" 
              className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
            >
              Корзина ({getTotalItems()})
            </NavLink>
            
            <NavLink 
              to="/dashboard" 
              className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
            >
              Заказы
            </NavLink>

            <NavLink 
              to="/profile" 
              className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
            >
              Профиль
            </NavLink>

            {isAdmin() && (
              <NavLink 
                to="/admin" 
                className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
              >
                Админ
              </NavLink>
            )}
            
            <button className="logout-btn" onClick={handleLogout}>
              Выйти
            </button>
          </>
        ) : (
          <>
            <NavLink 
              to="/login" 
              className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
            >
              Вход
            </NavLink>
            <NavLink 
              to="/register" 
              className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
            >
              Регистрация
            </NavLink>
          </>
        )}
      </div>
      
      <button className="theme-toggle" onClick={toggleTheme}>
        {isDarkMode ? '☀️' : '🌙'}
      </button>
    </nav>
  );
};

export default Navigation;