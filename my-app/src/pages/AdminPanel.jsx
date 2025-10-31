import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { productsAPI } from '../api/products';
import { categoriesAPI } from '../api/categories';

const AdminPanel = () => {
  const { user, isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock_quantity: '',
    image_url: '',
    category_id: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user && isAdmin()) {
      loadProducts();
      loadCategories();
    }
  }, [user]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await productsAPI.getAll();
      setProducts(data);
    } catch (error) {
      console.error('Error loading products:', error);
      setError('Ошибка при загрузке товаров');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const data = await categoriesAPI.getAll();
      setCategories(data);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Вы уверены, что хотите удалить этот товар?')) {
      try {
        setError('');
        setSuccess('');
        await productsAPI.delete(productId);
        setSuccess('Товар успешно удален');
        loadProducts(); // Перезагружаем список
      } catch (error) {
        console.error('Error deleting product:', error);
        setError('Ошибка при удалении товара');
      }
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      stock_quantity: product.stock_quantity || '',
      image_url: product.image_url || '',
      category_id: product.category_id || ''
    });
    setShowProductForm(true);
    setError('');
    setSuccess('');
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      stock_quantity: '',
      image_url: '',
      category_id: categories[0]?.category_id || ''
    });
    setShowProductForm(true);
    setError('');
    setSuccess('');
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');
      
      if (!formData.name.trim()) {
        setError('Название товара обязательно');
        return;
      }
      if (!formData.price || isNaN(formData.price) || parseFloat(formData.price) <= 0) {
        setError('Цена должна быть положительным числом');
        return;
      }
      if (!formData.stock_quantity || isNaN(formData.stock_quantity) || parseInt(formData.stock_quantity) < 0) {
        setError('Количество на складе должно быть неотрицательным числом');
        return;
      }
      if (!formData.category_id) {
        setError('Выберите категорию');
        return;
      }

      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        stock_quantity: parseInt(formData.stock_quantity),
        image_url: formData.image_url.trim() || 'https://via.placeholder.com/300x300?text=No+Image',
        category_id: parseInt(formData.category_id),
        is_active: true
      };

      if (editingProduct) {
        await productsAPI.update(editingProduct.product_id, productData);
        setSuccess('Товар успешно обновлен');
      } else {
        await productsAPI.create(productData);
        setSuccess('Товар успешно создан');
      }

      setShowProductForm(false);
      loadProducts(); // Перезагружаем список после сохранения
    } catch (error) {
      console.error('Error saving product:', error);
      setError('Ошибка при сохранении товара: ' + (error.message || 'Неизвестная ошибка'));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCloseModal = () => {
    setShowProductForm(false);
    setEditingProduct(null);
    setError('');
  };

  if (!user || !isAdmin()) {
    return (
      <div className="page">
        <h2>Панель администратора</h2>
        <div className="error-message">
          {!user ? 'Пожалуйста, войдите в систему' : 'Доступ запрещен. Требуются права администратора.'}
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h2>Панель администратора</h2>
      
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}
      
      <div className="admin-section">
        <div className="admin-header">
          <h3>Управление товарами ({products.length})</h3>
          <button className="add-product-btn" onClick={handleAddProduct}>
            + Добавить товар
          </button>
        </div>

        {showProductForm && (
          <div className="modal-overlay" onClick={handleCloseModal}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>{editingProduct ? 'Редактировать товар' : 'Добавить товар'}</h3>
                <button className="close-btn" onClick={handleCloseModal}>×</button>
              </div>
              <form onSubmit={handleSubmitProduct} className="product-form">
                <div className="form-group">
                  <label>Название товара *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Описание</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="3"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Цена *</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      required
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div className="form-group">
                    <label>Количество *</label>
                    <input
                      type="number"
                      name="stock_quantity"
                      value={formData.stock_quantity}
                      onChange={handleInputChange}
                      required
                      min="0"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Категория *</label>
                  <select
                    name="category_id"
                    value={formData.category_id}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Выберите категорию</option>
                    {categories.map(category => (
                      <option key={category.category_id} value={category.category_id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Ссылка на изображение</label>
                  <input
                    type="url"
                    name="image_url"
                    value={formData.image_url}
                    onChange={handleInputChange}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div className="form-actions">
                  <button type="submit" className="save-btn">
                    {editingProduct ? 'Обновить' : 'Создать'}
                  </button>
                  <button 
                    type="button" 
                    className="cancel-btn"
                    onClick={handleCloseModal}
                  >
                    Отмена
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {loading ? (
          <div className="loading">Загрузка товаров...</div>
        ) : (
          <div className="admin-products-grid">
            {products.map(product => (
              <div key={product.product_id} className="admin-product-card">
                <div className="product-image-container">
                  <img 
                    src={product.image_url || 'https://via.placeholder.com/300x200?text=No+Image'} 
                    alt={product.name}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
                    }}
                  />
                </div>
                <div className="product-info">
                  <h4>{product.name}</h4>
                  <p className="product-description">{product.description}</p>
                  <div className="product-details">
                    <span className="product-price">{product.price} ₽</span>
                    <span className="product-stock">В наличии: {product.stock_quantity}</span>
                    <span className="product-category">{product.category_name}</span>
                  </div>
                </div>
                <div className="product-actions">
                  <button 
                    className="edit-btn"
                    onClick={() => handleEditProduct(product)}
                  >
                    Редактировать
                  </button>
                  <button 
                    className="delete-btn"
                    onClick={() => handleDeleteProduct(product.product_id)}
                  >
                    Удалить
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && products.length === 0 && (
          <div className="no-products">
            <p>Товары не найдены</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;