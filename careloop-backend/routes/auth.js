const express = require('express');
const bcrypt = require('bcryptjs');
const { body } = require('express-validator');
const { uuid } = require('uuidv4');

const User = require('../models/User');
const { authRateLimit } = require('../middleware/auth');
const { handleValidationErrors, asyncHandler, AppError } = require('../middleware/errorHandler');
const logger = require('../config/logger');

const router = express.Router();

// Apply rate limiting to all auth routes
router.use(authRateLimit);

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */
router.post('/register', [
  // Validation rules
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
  body('first_name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  body('last_name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  body('date_of_birth')
    .isISO8601()
    .withMessage('Please provide a valid date of birth'),
  body('role')
    .optional()
    .isIn(['patient', 'caregiver', 'doctor'])
    .withMessage('Role must be patient, caregiver, or doctor'),
  body('phone_number')
    .optional()
    .matches(/^(\+91[\s\-]?)?[6-9]\d{9}$/)
    .withMessage('Please provide a valid Indian mobile number (10 digits starting with 6-9)')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const {
    email,
    password,
    first_name,
    last_name,
    date_of_birth,
    role = 'patient',
    phone_number,
    address
  } = req.body;

  // Check if user already exists
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    throw new AppError('User already exists with this email', 409, 'USER_EXISTS');
  }

  // Validate age (must be at least 13 years old)
  const birthDate = new Date(date_of_birth);
  const today = new Date();
  const age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (age < 13 || (age === 13 && monthDiff < 0)) {
    throw new AppError('User must be at least 13 years old', 400, 'UNDERAGE');
  }
  
  if (age > 120) {
    throw new AppError('Please enter a valid date of birth', 400, 'INVALID_DOB');
  }

  // Generate unique user_id
  const user_id = uuid();

  // Create new user
  const user = new User({
    user_id,
    email,
    password_hash: password, // Will be hashed by pre-save middleware
    first_name,
    last_name,
    date_of_birth: birthDate,
    role,
    phone_number,
    address,
    account_status: 'active',
    email_verified: process.env.NODE_ENV === 'development' // Auto-verify in development
  });

  await user.save();

  // Generate tokens
  const authToken = user.generateAuthToken();
  const refreshToken = user.generateRefreshToken();
  await user.addRefreshToken(refreshToken);

  // Log successful registration
  logger.info(`New user registered: ${email} (${user_id}) with role: ${role}`);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user: {
        user_id: user.user_id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        account_status: user.account_status,
        email_verified: user.email_verified,
        created_at: user.createdAt
      },
      tokens: {
        access_token: authToken,
        refresh_token: refreshToken,
        expires_in: process.env.JWT_EXPIRES_IN || '7d'
      }
    }
  });
}));

/**
 * @route POST /api/auth/login
 * @desc Login user
 * @access Public
 */
router.post('/login', [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user by email
  const user = await User.findByEmail(email);
  if (!user) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  // Check account status
  if (user.account_status !== 'active') {
    throw new AppError(`Account is ${user.account_status}`, 403, 'ACCOUNT_INACTIVE');
  }

  // Check if account is locked
  if (user.account_locked_until && user.account_locked_until > new Date()) {
    throw new AppError('Account is temporarily locked due to too many failed login attempts', 423, 'ACCOUNT_LOCKED');
  }

  // Check password
  const isValidPassword = await user.comparePassword(password);
  if (!isValidPassword) {
    // Increment failed login attempts
    user.failed_login_attempts = (user.failed_login_attempts || 0) + 1;
    
    // Lock account after 5 failed attempts
    if (user.failed_login_attempts >= 5) {
      user.account_locked_until = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
      logger.warn(`Account locked for user: ${email} due to multiple failed login attempts`);
    }
    
    await user.save();
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  // Reset failed login attempts on successful login
  if (user.failed_login_attempts > 0) {
    user.failed_login_attempts = 0;
    user.account_locked_until = undefined;
  }

  // Update last login
  user.last_login = new Date();
  await user.save();

  // Generate tokens
  const authToken = user.generateAuthToken();
  const refreshToken = user.generateRefreshToken();
  await user.addRefreshToken(refreshToken);

  // Log successful login
  logger.info(`User logged in: ${email} (${user.user_id})`);

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        user_id: user.user_id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        account_status: user.account_status,
        email_verified: user.email_verified,
        emergency_mode: user.emergency_mode,
        last_login: user.last_login
      },
      tokens: {
        access_token: authToken,
        refresh_token: refreshToken,
        expires_in: process.env.JWT_EXPIRES_IN || '7d'
      }
    }
  });
}));

/**
 * @route POST /api/auth/refresh
 * @desc Refresh access token
 * @access Public
 */
router.post('/refresh', [
  body('refresh_token')
    .notEmpty()
    .withMessage('Refresh token is required')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { refresh_token } = req.body;

  // Verify refresh token
  const jwt = require('jsonwebtoken');
  let decoded;
  
  try {
    decoded = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET);
  } catch (error) {
    throw new AppError('Invalid or expired refresh token', 401, 'INVALID_REFRESH_TOKEN');
  }

  // Find user and check if refresh token exists
  const user = await User.findByUserId(decoded.user_id);
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  // Check if refresh token exists in user's tokens
  const tokenExists = user.refresh_tokens.some(rt => rt.token === refresh_token);
  if (!tokenExists) {
    throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
  }

  // Check account status
  if (user.account_status !== 'active') {
    throw new AppError(`Account is ${user.account_status}`, 403, 'ACCOUNT_INACTIVE');
  }

  // Generate new tokens
  const newAuthToken = user.generateAuthToken();
  const newRefreshToken = user.generateRefreshToken();

  // Remove old refresh token and add new one
  await user.removeRefreshToken(refresh_token);
  await user.addRefreshToken(newRefreshToken);

  res.json({
    success: true,
    message: 'Tokens refreshed successfully',
    data: {
      tokens: {
        access_token: newAuthToken,
        refresh_token: newRefreshToken,
        expires_in: process.env.JWT_EXPIRES_IN || '7d'
      }
    }
  });
}));

/**
 * @route POST /api/auth/logout
 * @desc Logout user (invalidate refresh token)
 * @access Private
 */
router.post('/logout', [
  body('refresh_token')
    .notEmpty()
    .withMessage('Refresh token is required')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { refresh_token } = req.body;

  // Try to decode token to get user_id (don't fail if invalid)
  const jwt = require('jsonwebtoken');
  let user_id;
  
  try {
    const decoded = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET);
    user_id = decoded.user_id;
  } catch (error) {
    // Token might be invalid, but still return success
    return res.json({
      success: true,
      message: 'Logout successful'
    });
  }

  if (user_id) {
    const user = await User.findByUserId(user_id);
    if (user) {
      await user.removeRefreshToken(refresh_token);
      logger.info(`User logged out: ${user.email} (${user_id})`);
    }
  }

  res.json({
    success: true,
    message: 'Logout successful'
  });
}));

/**
 * @route POST /api/auth/forgot-password
 * @desc Request password reset
 * @access Public
 */
router.post('/forgot-password', [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findByEmail(email);
  
  // Always return success to prevent email enumeration attacks
  if (!user) {
    return res.json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent'
    });
  }

  // Generate reset token
  const crypto = require('crypto');
  const resetToken = crypto.randomBytes(32).toString('hex');
  
  // Set reset token and expiry (1 hour)
  user.verification_token = resetToken;
  // Add password_reset_expires field to User model if implementing full password reset
  await user.save();

  // TODO: Send password reset email
  logger.info(`Password reset requested for user: ${email}`);

  res.json({
    success: true,
    message: 'If an account with that email exists, a password reset link has been sent',
    // In development, include the token for testing
    ...(process.env.NODE_ENV === 'development' && { reset_token: resetToken })
  });
}));

/**
 * @route GET /api/auth/verify-token
 * @desc Verify if token is valid
 * @access Private
 */
router.get('/verify-token', require('../middleware/auth').authenticate, (req, res) => {
  res.json({
    success: true,
    message: 'Token is valid',
    data: {
      user: req.user
    }
  });
});

module.exports = router;