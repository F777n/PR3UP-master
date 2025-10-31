import { body, validationResult } from 'express-validator';

export const validateRegistration = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Пожалуйста, введите корректный email'),
  
  body('password')
    .isLength({ min: 3 })
    .withMessage('Пароль должен содержать минимум 3 символа'),
  
  body('full_name')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Полное имя обязательно'),
  
  body('phone')
    .optional()
    .trim()
    .isLength({ min: 5 })
    .withMessage('Номер телефона должен содержать минимум 5 символов'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Ошибка валидации',
        errors: errors.array() 
      });
    }
    next();
  }
];

export const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Пожалуйста, введите корректный email'),
  
  body('password')
    .notEmpty()
    .withMessage('Пароль обязателен'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Ошибка валидации',
        errors: errors.array() 
      });
    }
    next();
  }
];

export const validateProduct = [
  body('name')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Название товара обязательно'),
  
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Цена должна быть положительным числом'),
  
  body('category_id')
    .isInt({ min: 1 })
    .withMessage('Категория обязательна'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Ошибка валидации',
        errors: errors.array() 
      });
    }
    next();
  }
];

export const validateReview = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Рейтинг должен быть от 1 до 5'),
  
  body('comment')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Комментарий обязателен'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Ошибка валидации',
        errors: errors.array() 
      });
    }
    next();
  }
];

export const validateOrder = [
  body('delivery_address')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Адрес доставки обязателен'),
  
  body('delivery_date')
    .isDate()
    .withMessage('Дата доставки должна быть валидной датой'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Ошибка валидации',
        errors: errors.array() 
      });
    }
    next();
  }
];