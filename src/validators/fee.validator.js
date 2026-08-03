const { body } = require('express-validator');

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const create = [
  body('studentId')
    .isInt().withMessage('Valid student ID is required'),
  body('month')
    .isIn(months).withMessage('Invalid month'),
  body('year')
    .isInt({ min: 2000, max: 2100 }).withMessage('Invalid year'),
  body('amount')
    .isFloat({ min: 1 }).withMessage('Amount must be a positive number'),
  body('dueDate')
    .isDate().withMessage('Valid due date is required'),
  body('status')
    .optional()
    .isIn(['paid', 'unpaid', 'overdue']).withMessage('Invalid status'),
];

const update = [
  body('status')
    .optional()
    .isIn(['paid', 'unpaid', 'overdue']).withMessage('Invalid status'),
  body('paidDate')
    .optional({ nullable: true })
    .isDate().withMessage('Valid paid date is required'),
  body('paymentMethod')
    .optional({ nullable: true })
    .isIn(['cash', 'bank_transfer', 'online']).withMessage('Invalid payment method'),
];

module.exports = { create, update };
