const express = require('express');
const { body, param, query } = require('express-validator');

const User = require('../models/User');
const { authorize } = require('../middleware/auth');
const { handleValidationErrors, asyncHandler, AppError } = require('../middleware/errorHandler');
const logger = require('../config/logger');

const router = express.Router();

/**
 * @route GET /api/users/profile
 * @desc Get user profile
 * @access Private
 */
router.get('/profile', asyncHandler(async (req, res) => {
  const user = await User.findByUserId(req.user.user_id);
  
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  res.json({
    success: true,
    data: {
      user: user
    }
  });
}));

/**
 * @route PUT /api/users/profile
 * @desc Update user profile
 * @access Private
 */
router.put('/profile', [
  body('first_name').optional().trim().isLength({ min: 2, max: 50 }),
  body('last_name').optional().trim().isLength({ min: 2, max: 50 }),
  body('phone_number').optional().matches(/^\+?[\d\s\-\(\)]+$/),
  body('blood_type').optional().isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown']),
  body('medical_conditions').optional().isArray(),
  body('allergies').optional().isArray(),
  body('address').optional().isObject()
], handleValidationErrors, asyncHandler(async (req, res) => {
  const user = await User.findByUserId(req.user.user_id);
  
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  // Update allowed fields
  const allowedFields = [
    'first_name', 'last_name', 'phone_number', 'blood_type', 
    'medical_conditions', 'allergies', 'address', 'height', 'weight'
  ];

  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      user[field] = req.body[field];
    }
  });

  await user.save();

  logger.info(`User profile updated: ${user.email} (${req.user.user_id})`);

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      user: user
    }
  });
}));

module.exports = router;