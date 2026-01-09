const logger = require('../config/logger');

/**
 * Global Error Handler Middleware
 * Handles all errors thrown in the application
 */
const errorHandler = (err, req, res, next) => {
  // Log the error
  logger.error('Error occurred:', {
    error: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    user: req.user ? req.user.user_id : 'Anonymous'
  });

  // Default error response
  let error = {
    success: false,
    error: 'Internal Server Error',
    code: 'INTERNAL_ERROR'
  };

  // Handle specific error types
  if (err.name === 'ValidationError') {
    // Mongoose validation error
    const errors = Object.values(err.errors).map(e => ({
      field: e.path,
      message: e.message,
      value: e.value
    }));
    
    error = {
      success: false,
      error: 'Validation Error',
      code: 'VALIDATION_ERROR',
      details: errors
    };
    
    return res.status(400).json(error);
  }

  if (err.name === 'CastError') {
    // Mongoose cast error (invalid ObjectId, etc.)
    error = {
      success: false,
      error: 'Invalid ID format',
      code: 'INVALID_ID',
      field: err.path,
      value: err.value
    };
    
    return res.status(400).json(error);
  }

  if (err.code === 11000) {
    // MongoDB duplicate key error
    const field = Object.keys(err.keyValue)[0];
    const value = err.keyValue[field];
    
    error = {
      success: false,
      error: `Duplicate value for field: ${field}`,
      code: 'DUPLICATE_VALUE',
      field: field,
      value: value
    };
    
    return res.status(409).json(error);
  }

  if (err.name === 'JsonWebTokenError') {
    // JWT token error
    error = {
      success: false,
      error: 'Invalid token',
      code: 'INVALID_TOKEN'
    };
    
    return res.status(401).json(error);
  }

  if (err.name === 'TokenExpiredError') {
    // JWT token expired
    error = {
      success: false,
      error: 'Token has expired',
      code: 'TOKEN_EXPIRED'
    };
    
    return res.status(401).json(error);
  }

  if (err.name === 'MongoNetworkError') {
    // Database connection error
    error = {
      success: false,
      error: 'Database connection error',
      code: 'DATABASE_ERROR'
    };
    
    return res.status(503).json(error);
  }

  if (err.name === 'MulterError') {
    // File upload error
    let message = 'File upload error';
    
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'File size too large';
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      message = 'Too many files';
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'Unexpected file field';
    }
    
    error = {
      success: false,
      error: message,
      code: 'FILE_UPLOAD_ERROR',
      multer_code: err.code
    };
    
    return res.status(400).json(error);
  }

  // Custom application errors
  if (err.isOperational) {
    error = {
      success: false,
      error: err.message,
      code: err.code || 'OPERATIONAL_ERROR',
      statusCode: err.statusCode || 500
    };
    
    return res.status(err.statusCode || 500).json(error);
  }

  // Handle specific HTTP status codes
  if (err.status || err.statusCode) {
    const statusCode = err.status || err.statusCode;
    
    if (statusCode === 404) {
      error = {
        success: false,
        error: 'Resource not found',
        code: 'NOT_FOUND'
      };
    } else if (statusCode === 403) {
      error = {
        success: false,
        error: 'Access forbidden',
        code: 'FORBIDDEN'
      };
    } else if (statusCode === 401) {
      error = {
        success: false,
        error: 'Unauthorized',
        code: 'UNAUTHORIZED'
      };
    }
    
    return res.status(statusCode).json(error);
  }

  // Handle development vs production error details
  if (process.env.NODE_ENV === 'development') {
    // In development, include stack trace
    error.stack = err.stack;
    error.details = {
      name: err.name,
      message: err.message
    };
  }

  // Default 500 error
  res.status(500).json(error);
};

/**
 * 404 Not Found Handler
 */
const notFoundHandler = (req, res) => {
  logger.warn(`404 Not Found: ${req.method} ${req.originalUrl} from ${req.ip}`);
  
  res.status(404).json({
    success: false,
    error: 'Route not found',
    code: 'ROUTE_NOT_FOUND',
    method: req.method,
    path: req.originalUrl
  });
};

/**
 * Async Error Wrapper
 * Wraps async route handlers to catch errors and pass to error handler
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Custom Application Error Class
 */
class AppError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Request Validation Error Handler
 */
const handleValidationErrors = (req, res, next) => {
  const errors = require('express-validator').validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorDetails = errors.array().map(error => ({
      field: error.path || error.param,
      message: error.msg,
      value: error.value,
      location: error.location
    }));
    
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      code: 'VALIDATION_FAILED',
      details: errorDetails
    });
  }
  
  next();
};

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler,
  AppError,
  handleValidationErrors
};