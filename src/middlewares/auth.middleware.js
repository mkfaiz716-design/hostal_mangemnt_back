const { verifyAccessToken } = require('../utils/generateToken');
const ApiError = require('../utils/ApiError');
const { User } = require('../models');

/**
 * Verifies the JWT access token from the Authorization header
 * and attaches the user object to req.user.
 */
const authenticate = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Access token required');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    const user = await User.findByPk(decoded.id);
    if (!user || !user.isActive) {
      throw ApiError.unauthorized('User not found or inactive');
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };
    next();
  } catch (error) {
    if (error.isOperational) return next(error);
    next(ApiError.unauthorized('Invalid or expired token'));
  }
};

module.exports = authenticate;
