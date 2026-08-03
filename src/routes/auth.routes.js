const { Router } = require('express');
const controller = require('../controllers/auth.controller');
const authenticate = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { login, register, forgotPassword, resetPassword } = require('../validators/auth.validator');
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 10,
  message: { success: false, message: 'Too many attempts, please try again later' },
  trustProxy: true,
  validate: { xForwardedForHeader: false },
});

const router = Router();

router.post('/register', register, validate, controller.register);
router.post('/login', limiter, login, validate, controller.login);
router.post('/google', controller.googleLogin);
router.post('/logout', controller.logout);
router.post('/refresh', controller.refresh);
router.post('/forgot-password', limiter, forgotPassword, validate, controller.forgotPassword);
router.post('/reset-password/:token', resetPassword, validate, controller.resetPassword);
router.get('/me', authenticate, controller.getMe);

module.exports = router;
