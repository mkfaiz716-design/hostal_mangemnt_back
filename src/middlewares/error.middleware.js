const multer = require('multer');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');

/**
 * Centralized error handler — catches all errors thrown in routes/controllers.
 * Handles Sequelize, JWT, Multer, and custom ApiError instances.
 */
const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors || [];

  // Sequelize validation / unique constraint errors
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 400;
    message = 'Validation error';
    errors = err.errors?.map((e) => ({ field: e.path, message: e.message })) || [];
  }

  // Sequelize FK constraint errors
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    statusCode = 409;
    message = 'Related record not found or constraint violation';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired token';
  }

  // Multer errors (file upload)
  if (err instanceof multer.MulterError) {
    statusCode = 400;
    message = `File upload error: ${err.message}`;
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: errors.length > 0 ? errors : undefined,
    ...(env.nodeEnv === 'development' && { stack: err.stack }),
  });
};

/**
 * 404 handler — mounted after all routes.
 */
const notFound = (req, res, _next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

module.exports = { errorHandler, notFound };
