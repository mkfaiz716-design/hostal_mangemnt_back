const { body } = require('express-validator');

const create = [
  body('category')
    .isIn(['plumbing', 'electrical', 'furniture', 'internet', 'cleaning', 'other'])
    .withMessage('Invalid category'),
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ max: 200 }).withMessage('Title must be at most 200 characters'),
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
];

const updateStatus = [
  body('status')
    .isIn(['pending', 'in_progress', 'resolved']).withMessage('Invalid status'),
  body('adminResponse')
    .optional()
    .trim(),
];

module.exports = { create, updateStatus };
