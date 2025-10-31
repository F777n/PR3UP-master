import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleAddToCart = async () => {
    if (!isAuthenticated()) {
      navigate('/login');
      return;
    }

    try {
      setLoading(true);
      await addToCart(product);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImageError = (e) => {
    e.target.src = 'https://via.placeholder.com/300x300?text=No+Image';
  };

  const handleViewDetails = () => {
    navigate(`/product/${product.product_id}`);
  };

  return (
    <div className="product-card">
      <div className="image-container">
        <img 
          src={product.image_url} 
          alt={product.name} 
          className="product-image"
          onError={handleImageError}
        />
        {product.duration && (
          <div className="duration-badge">
            {product.duration} {product.duration === 1 ? 'час' : product.duration < 5 ? 'часа' : 'часов'}
          </div>
        )}
      </div>
      <div className="product-content">
        <div className="product-category">{product.category_name}</div>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-description">{product.description}</p>
        
        <div className="product-info">
          <p className="product-stock">
            {product.stock_quantity > 0 
              ? `В наличии: ${product.stock_quantity}` 
              : 'Нет в наличии'
            }
          </p>
          <p className="product-price">{product.price.toLocaleString()} ₽</p>
        </div>
        
        <div className="product-actions">
          <button className="details-btn" onClick={handleViewDetails}>
            Подробнее
          </button>
          <button 
            className={`add-btn ${product.stock_quantity === 0 ? 'disabled' : ''}`}
            onClick={handleAddToCart}
            disabled={product.stock_quantity === 0 || loading}
          >
            {loading ? 'Добавление...' : 
             product.stock_quantity === 0 ? 'Нет в наличии' : 'В корзину'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;