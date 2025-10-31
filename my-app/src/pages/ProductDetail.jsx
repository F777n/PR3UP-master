import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { productsAPI } from '../api/products';
import { reviewsAPI } from '../api/reviews';
import ProductReviews from '../components/ProductReviews';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [rating, setRating] = useState({ average_rating: 0, review_count: 0 });
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    loadProduct();
    loadRating();
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const data = await productsAPI.getById(id);
      setProduct(data);
    } catch (error) {
      console.error('Error loading product:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadRating = async () => {
    try {
      const reviews = await reviewsAPI.getProductReviews(id);
      if (reviews.length > 0) {
        const avgRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
        setRating({
          average_rating: avgRating,
          review_count: reviews.length
        });
      }
    } catch (error) {
      console.error('Error loading rating:', error);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated()) {
      navigate('/login');
      return;
    }

    try {
      setAddingToCart(true);
      await addToCart(product);
      alert('Товар добавлен в корзину!');
    } catch (error) {
      alert(error.message);
    } finally {
      setAddingToCart(false);
    }
  };

  const handleImageError = (e) => {
    e.target.src = 'https://via.placeholder.com/500x500?text=No+Image';
  };

  const renderStars = (rating) => {
    const fullStars = Math.round(rating);
    return '★'.repeat(fullStars) + '☆'.repeat(5 - fullStars);
  };

  if (loading) {
    return (
      <div className="page">
        <div className="loading">Загрузка товара...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page">
        <div className="error-message">Товар не найден</div>
      </div>
    );
  }

  return (
    <div className="page">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Назад
      </button>

      <div className="product-detail">
        <div className="product-images">
          <img 
            src={product.image_url || 'https://via.placeholder.com/500x500?text=No+Image'} 
            alt={product.name}
            onError={handleImageError}
          />
        </div>

        <div className="product-info">
          <div className="product-category">{product.category_name}</div>
          <h1>{product.name}</h1>
          
          <div className="product-rating">
            <span className="stars">
              {renderStars(rating.average_rating)}
            </span>
            <span className="rating-text">
              {rating.average_rating.toFixed(1)} ({rating.review_count} отзывов)
            </span>
          </div>

          <p className="product-description">{product.description}</p>

          <div className="product-specs">
            {product.duration && (
              <div className="spec">
                <strong>Длительность аренды:</strong> {product.duration} часов
              </div>
            )}
            <div className="spec">
              <strong>В наличии:</strong> {product.stock_quantity} шт.
            </div>
          </div>

          <div className="product-price-section">
            <div className="price">{product.price.toLocaleString()} ₽</div>
            <button 
              className={`add-to-cart-btn ${product.stock_quantity === 0 ? 'disabled' : ''}`}
              onClick={handleAddToCart}
              disabled={product.stock_quantity === 0 || addingToCart}
            >
              {addingToCart ? 'Добавление...' : 
               product.stock_quantity === 0 ? 'Нет в наличии' : 'Добавить в корзину'}
            </button>
          </div>
        </div>
      </div>

      <ProductReviews productId={id} />
    </div>
  );
};

export default ProductDetail;