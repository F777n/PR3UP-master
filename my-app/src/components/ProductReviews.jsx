import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { reviewsAPI } from '../api/reviews';

const ProductReviews = ({ productId }) => {
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    loadReviews();
  }, [productId]);

  const loadReviews = async () => {
    try {
      const data = await reviewsAPI.getProductReviews(productId);
      setReviews(data);
    } catch (error) {
      console.error('Error loading reviews:', error);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated()) {
      alert('Пожалуйста, войдите в систему чтобы оставить отзыв');
      return;
    }

    try {
      setLoading(true);
      await reviewsAPI.create({
        user_id: user.user_id,
        product_id: productId,
        rating,
        comment
      });
      setComment('');
      setRating(5);
      setShowForm(false);
      await loadReviews();
      alert('Отзыв успешно добавлен!');
    } catch (error) {
      alert(error.message || 'Ошибка при добавлении отзыва');
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating) => {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  return (
    <div className="product-reviews">
      <div className="reviews-header">
        <h3>Отзывы ({reviews.length})</h3>
        {isAuthenticated() && (
          <button 
            className="add-review-btn"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Отменить' : 'Добавить отзыв'}
          </button>
        )}
      </div>

      {showForm && (
        <form className="review-form" onSubmit={handleSubmitReview}>
          <div className="rating-input">
            <label>Оценка:</label>
            <div className="stars">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  className={`star-btn ${star <= rating ? 'active' : ''}`}
                  onClick={() => setRating(star)}
                >
                  ★
                </button>
              ))}
            </div>
            <span className="rating-text">{renderStars(rating)}</span>
          </div>
          
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Ваш отзыв..."
            required
            rows="4"
          />
          
          <button type="submit" disabled={loading || !comment.trim()}>
            {loading ? 'Отправка...' : 'Отправить отзыв'}
          </button>
        </form>
      )}

      <div className="reviews-list">
        {reviews.length === 0 ? (
          <p className="no-reviews">Пока нет отзывов. Будьте первым!</p>
        ) : (
          reviews.map(review => (
            <div key={review.review_id} className="review-item">
              <div className="review-header">
                <strong>{review.full_name}</strong>
                <span className="review-rating">{renderStars(review.rating)}</span>
                <span className="review-date">
                  {new Date(review.created_at).toLocaleDateString('ru-RU')}
                </span>
              </div>
              <p className="review-comment">{review.comment}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProductReviews;