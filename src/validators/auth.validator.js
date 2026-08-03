const { body } = require('express-validator');

const login = [
  body('email')
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const register = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 100 }).withMessage('Name must be at most 100 characters'),
  body('email')
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^[\d\s\-+()]{7,20}$/).withMessage('Valid phone number is required'),
  body('role')
    .optional({ values: 'falsy' })
    .isIn(['student', 'admin']).withMessage('Role must be student or admin'),
];

const forgotPassword = [
  body('email')
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),
];

const resetPassword = [
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

module.exports = { login, register, forgotPassword, resetPassword };
