import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { cartAPI } from '../api/cart';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated()) {
      loadCart();
    } else {
      setCart({ items: [], total: 0 });
    }
  }, [user]);

  const loadCart = async () => {
    if (!user) return;
    
    try {
      const cartItems = await cartAPI.getCart(user.user_id);
      setCart({
        items: cartItems,
        total: cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
      });
    } catch (error) {
      console.error('Error loading cart:', error);
    }
  };

  const addToCart = async (product) => {
    if (!user) throw new Error('Необходимо войти в систему');

    try {
      await cartAPI.addToCart(user.user_id, product.product_id);
      await loadCart();
    } catch (error) {
      throw error;
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (!user) return;

    try {
      await cartAPI.updateQuantity(user.user_id, productId, quantity);
      await loadCart();
    } catch (error) {
      throw error;
    }
  };

  const removeFromCart = async (productId) => {
    if (!user) return;

    try {
      await cartAPI.removeFromCart(user.user_id, productId);
      await loadCart();
    } catch (error) {
      throw error;
    }
  };

  const clearCart = async () => {
    if (!user) return;

    try {
      await cartAPI.clearCart(user.user_id);
      await loadCart();
    } catch (error) {
      throw error;
    }
  };

  const getTotalItems = () => {
    return cart.items.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const value = {
    cart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    loadCart,
    getTotalItems,
    getTotalPrice
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};