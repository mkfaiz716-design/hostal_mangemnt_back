const { body } = require('express-validator');

const create = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ max: 200 }).withMessage('Title must be at most 200 characters'),
  body('message')
    .trim()
    .notEmpty().withMessage('Message is required'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('targetAudience')
    .optional()
    .isIn(['all', 'floor']).withMessage('Invalid target audience'),
  body('targetFloor')
    .optional({ nullable: true })
    .isInt().withMessage('Target floor must be an integer'),
];

const update = [
  body('title')
    .optional()
    .trim()
    .notEmpty().withMessage('Title cannot be empty'),
  body('message')
    .optional()
    .trim()
    .notEmpty().withMessage('Message cannot be empty'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
];

module.exports = { create, update };
