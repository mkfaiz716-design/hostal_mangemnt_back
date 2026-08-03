const { body } = require('express-validator');

const create = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required'),
  body('email')
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('cnic')
    .optional()
    .trim(),
  body('phone')
    .optional()
    .trim(),
  body('guardianName')
    .optional()
    .trim(),
  body('guardianPhone')
    .optional()
    .trim(),
  body('roomId')
    .optional()
    .isInt().withMessage('Room ID must be an integer'),
  body('admissionDate')
    .optional()
    .isDate().withMessage('Valid admission date is required'),
];

const update = [
  body('name')
    .optional()
    .trim()
    .notEmpty().withMessage('Name cannot be empty'),
  body('email')
    .optional()
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),
  body('cnic')
    .optional()
    .trim(),
  body('phone')
    .optional()
    .trim(),
  body('guardianName')
    .optional()
    .trim(),
  body('guardianPhone')
    .optional()
    .trim(),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'graduated']).withMessage('Invalid status'),
];

module.exports = { create, update };
