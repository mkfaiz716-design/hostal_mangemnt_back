const { User, Student, RefreshToken } = require('../models');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/generateToken');
const env = require('../config/env');
const crypto = require('crypto');
const { Op } = require('sequelize');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client(env.googleClientId);

/**
 * Creates access + refresh tokens, stores refresh token in DB and httpOnly cookie.
 */
const createTokens = async (user, res) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  await RefreshToken.create({
    userId: user.id,
    token: refreshToken,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  return accessToken;
};

// ── Register (student self-registration) ────────────────────────
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone, role } = req.body;
    const selectedRole = role === 'admin' ? 'admin' : 'student';

    const existing = await User.findOne({ where: { email } });
    if (existing) throw ApiError.conflict('Email already registered');

    const user = await User.create({
      name,
      email,
      password,
      role: selectedRole,
      phone,
    });

    if (selectedRole === 'student') {
      await Student.create({
        userId: user.id,
        admissionDate: new Date().toISOString().split('T')[0],
      });
    }

    const accessToken = await createTokens(user, res);
    await user.update({ lastLogin: new Date() });

    ApiResponse.created(res, {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      accessToken,
    }, 'Registration successful');
  } catch (error) {
    next(error);
  }
};

// ── Login ────────────────────────────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.scope('withPassword').findOne({ where: { email } });
    if (!user) throw ApiError.unauthorized('Invalid email or password');

    if (!user.isActive) throw ApiError.forbidden('Account is deactivated');

    const isMatch = await user.comparePassword(password);
    if (!isMatch) throw ApiError.unauthorized('Invalid email or password');

    const accessToken = await createTokens(user, res);
    await user.update({ lastLogin: new Date() });

    ApiResponse.success(res, {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      accessToken,
    }, 'Login successful');
  } catch (error) {
    next(error);
  }
};

// ── Logout ───────────────────────────────────────────────────────
exports.logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    if (refreshToken) {
      await RefreshToken.destroy({ where: { token: refreshToken } });
    }
    res.clearCookie('refreshToken');
    ApiResponse.success(res, null, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
};

// ── Refresh Token ────────────────────────────────────────────────
exports.refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken) throw ApiError.unauthorized('Refresh token required');

    const decoded = verifyRefreshToken(refreshToken);
    const stored = await RefreshToken.findOne({
      where: { token: refreshToken, userId: decoded.id },
    });
    if (!stored) throw ApiError.unauthorized('Invalid refresh token');

    if (new Date() > new Date(stored.expiresAt)) {
      await stored.destroy();
      throw ApiError.unauthorized('Refresh token expired');
    }

    const user = await User.findByPk(decoded.id);
    if (!user || !user.isActive) throw ApiError.unauthorized('User not found');

    const newAccessToken = generateAccessToken(user);
    ApiResponse.success(res, { accessToken: newAccessToken }, 'Token refreshed');
  } catch (error) {
    next(error);
  }
};

// ── Forgot Password ─────────────────────────────────────────────
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) {
      // Don't reveal whether the email exists
      return ApiResponse.success(res, null, 'If the email exists, a reset link has been sent');
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await user.update({
      resetPasswordToken: resetToken,
      resetPasswordExpires: resetExpires,
    });

    // In production, send real email via nodemailer
    console.log(`[DEV] Password reset token for ${email}: ${resetToken}`);

    ApiResponse.success(res, null, 'If the email exists, a reset link has been sent');
  } catch (error) {
    next(error);
  }
};

// ── Reset Password ───────────────────────────────────────────────
exports.resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const user = await User.scope('withPassword').findOne({
      where: {
        resetPasswordToken: token,
        resetPasswordExpires: { [Op.gt]: new Date() },
      },
    });

    if (!user) throw ApiError.badRequest('Invalid or expired reset token');

    user.password = password;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    ApiResponse.success(res, null, 'Password reset successful');
  } catch (error) {
    next(error);
  }
};

// ── Google Login ──────────────────────────────────────────────────
exports.googleLogin = async (req, res, next) => {
  try {
    const { credential } = req.body;
    if (!credential) throw ApiError.badRequest('Google credential is required');

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: env.googleClientId,
    });

    const payload = ticket.getPayload();
    const { email, name, sub: googleId } = payload;

    let user = await User.findOne({ where: { [Op.or]: [{ googleId }, { email }] } });

    if (!user) {
      user = await User.create({
        name,
        email,
        googleId,
        password: crypto.randomUUID(),
        role: 'student',
        isActive: true,
      });

      await Student.create({
        userId: user.id,
        admissionDate: new Date().toISOString().split('T')[0],
      });
    } else if (!user.googleId) {
      await user.update({ googleId });
    }

    if (!user.isActive) throw ApiError.forbidden('Account is deactivated');

    const accessToken = await createTokens(user, res);
    await user.update({ lastLogin: new Date() });

    ApiResponse.success(res, {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      accessToken,
    }, 'Google login successful');
  } catch (error) {
    if (error.name === 'GaxiosError') {
      return next(ApiError.unauthorized('Invalid Google credential'));
    }
    next(error);
  }
};

// ── Get Current User ─────────────────────────────────────────────
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [{ association: 'studentProfile' }],
    });
    if (!user) throw ApiError.notFound('User not found');
    ApiResponse.success(res, { user });
  } catch (error) {
    next(error);
  }
};
