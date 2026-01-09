const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../config/logger');

/**
 * JWT Authentication Middleware
 * Validates JWT token and attaches user information to request
 */
const authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. No token provided or invalid format.',
        code: 'NO_TOKEN'
      });
    }
    
    // Extract token
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. Token is required.',
        code: 'MISSING_TOKEN'
      });
    }
    
    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          error: 'Token has expired',
          code: 'TOKEN_EXPIRED'
        });
      }
      
      if (jwtError.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          error: 'Invalid token',
          code: 'INVALID_TOKEN'
        });
      }
      
      throw jwtError;
    }
    
    // Find user by user_id from token
    const user = await User.findByUserId(decoded.user_id);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }
    
    // Check if user account is active
    if (user.account_status !== 'active') {
      return res.status(403).json({
        success: false,
        error: 'Account is not active',
        code: 'ACCOUNT_INACTIVE',
        account_status: user.account_status
      });
    }
    
    // Check for account lockout
    if (user.account_locked_until && user.account_locked_until > new Date()) {
      return res.status(423).json({
        success: false,
        error: 'Account is temporarily locked',
        code: 'ACCOUNT_LOCKED',
        locked_until: user.account_locked_until
      });
    }
    
    // Attach user information to request
    req.user = {
      user_id: user.user_id,
      email: user.email,
      role: user.role,
      first_name: user.first_name,
      last_name: user.last_name,
      account_status: user.account_status,
      emergency_mode: user.emergency_mode
    };
    
    // Log successful authentication for security monitoring
    logger.debug(`User authenticated: ${user.email} (${user.user_id})`);
    
    next();
    
  } catch (error) {
    logger.error('Authentication error:', error);
    
    return res.status(500).json({
      success: false,
      error: 'Internal server error during authentication',
      code: 'AUTH_ERROR'
    });
  }
};

/**
 * Role-based Authorization Middleware
 * Restricts access based on user role
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }
    
    if (!allowedRoles.includes(req.user.role)) {
      logger.warn(`Access denied for user ${req.user.email} with role ${req.user.role}. Required roles: ${allowedRoles.join(', ')}`);
      
      return res.status(403).json({
        success: false,
        error: 'Access denied. Insufficient permissions.',
        code: 'INSUFFICIENT_PERMISSIONS',
        required_roles: allowedRoles,
        user_role: req.user.role
      });
    }
    
    next();
  };
};

/**
 * Optional Authentication Middleware
 * Attaches user info if token is provided, but doesn't require it
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token provided - continue without authentication
      req.user = null;
      return next();
    }
    
    const token = authHeader.substring(7);
    
    if (!token) {
      req.user = null;
      return next();
    }
    
    // Try to verify token
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByUserId(decoded.user_id);
      
      if (user && user.account_status === 'active') {
        req.user = {
          user_id: user.user_id,
          email: user.email,
          role: user.role,
          first_name: user.first_name,
          last_name: user.last_name,
          account_status: user.account_status,
          emergency_mode: user.emergency_mode
        };
      } else {
        req.user = null;
      }
    } catch (jwtError) {
      // Invalid or expired token - continue without authentication
      req.user = null;
    }
    
    next();
    
  } catch (error) {
    logger.error('Optional authentication error:', error);
    // Don't fail the request - continue without authentication
    req.user = null;
    next();
  }
};

/**
 * Emergency Mode Middleware
 * Checks if user is in emergency mode and adjusts permissions
 */
const checkEmergencyMode = (req, res, next) => {
  if (!req.user) {
    return next();
  }
  
  if (req.user.emergency_mode) {
    // In emergency mode, add special flag
    req.emergencyMode = true;
    
    // Log emergency mode access
    logger.warn(`User ${req.user.email} accessing system in emergency mode`);
  }
  
  next();
};

/**
 * Account Verification Middleware
 * Ensures user's email is verified for sensitive operations
 */
const requireVerification = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }
    
    // Get full user details to check verification status
    const user = await User.findByUserId(req.user.user_id);
    
    if (!user.email_verified) {
      return res.status(403).json({
        success: false,
        error: 'Email verification required',
        code: 'EMAIL_NOT_VERIFIED'
      });
    }
    
    next();
    
  } catch (error) {
    logger.error('Verification check error:', error);
    
    return res.status(500).json({
      success: false,
      error: 'Internal server error during verification check',
      code: 'VERIFICATION_ERROR'
    });
  }
};

/**
 * Rate Limiting for Authentication Routes
 */
const authRateLimit = require('express-rate-limit')({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs for auth routes
  message: {
    success: false,
    error: 'Too many authentication attempts, please try again later',
    code: 'RATE_LIMIT_EXCEEDED'
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Skip rate limiting for successful requests
  skip: (req, res) => res.statusCode < 400
});

module.exports = {
  authenticate,
  authorize,
  optionalAuth,
  checkEmergencyMode,
  requireVerification,
  authRateLimit
};