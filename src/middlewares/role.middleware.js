const ApiError = require('../utils/ApiError');

/**
 * Role-based access control middleware.
 * Usage: restrictTo('admin')  or  restrictTo('admin', 'student')
 */
const restrictTo = (...roles) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required'));
    }
    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden('You do not have permission to perform this action'));
    }
    next();
  };
};

module.exports = restrictTo;
