const { body } = require('express-validator');

const create = [
  body('roomNumber')
    .trim()
    .notEmpty().withMessage('Room number is required'),
  body('floor')
    .isInt({ min: 1 }).withMessage('Floor must be a positive integer'),
  body('type')
    .isIn(['single', 'double', 'dorm']).withMessage('Invalid room type'),
  body('capacity')
    .isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
  body('monthlyRent')
    .isFloat({ min: 0 }).withMessage('Rent must be a positive number'),
];

const update = [
  body('roomNumber')
    .optional()
    .trim()
    .notEmpty().withMessage('Room number cannot be empty'),
  body('floor')
    .optional()
    .isInt({ min: 1 }).withMessage('Floor must be a positive integer'),
  body('type')
    .optional()
    .isIn(['single', 'double', 'dorm']).withMessage('Invalid room type'),
  body('capacity')
    .optional()
    .isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
  body('monthlyRent')
    .optional()
    .isFloat({ min: 0 }).withMessage('Rent must be a positive number'),
];

const allocate = [
  body('studentId')
    .isInt().withMessage('Valid student ID is required'),
  body('roomId')
    .isInt().withMessage('Valid room ID is required'),
];

const vacate = [
  body('studentId')
    .isInt().withMessage('Valid student ID is required'),
];

module.exports = { create, update, allocate, vacate };
