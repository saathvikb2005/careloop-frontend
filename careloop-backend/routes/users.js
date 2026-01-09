const express = require('express');
const { body, param, query } = require('express-validator');

const User = require('../models/User');
const CaregiverPatient = require('../models/CaregiverPatient');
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

/**
 * @route GET /api/users/caregivers
 * @desc Get all caregivers assigned to the patient
 * @access Private (Patient only)
 */
router.get('/caregivers', asyncHandler(async (req, res) => {
  const { user_id } = req.user;
  
  // Get all active caregiver relationships
  const relationships = await CaregiverPatient.findCaregiversByPatient(user_id, 'active');
  
  res.json({
    success: true,
    message: 'Caregivers retrieved successfully',
    data: {
      caregivers: relationships,
      total_count: relationships.length
    }
  });
}));

/**
 * @route GET /api/users/caregiver-invitations
 * @desc Get pending caregiver invitations for the patient
 * @access Private (Patient only)
 */
router.get('/caregiver-invitations', asyncHandler(async (req, res) => {
  const { user_id } = req.user;
  
  // Get all pending caregiver invitations
  const invitations = await CaregiverPatient.findCaregiversByPatient(user_id, 'pending');
  
  res.json({
    success: true,
    message: 'Caregiver invitations retrieved successfully',
    data: {
      invitations: invitations,
      total_count: invitations.length
    }
  });
}));

/**
 * @route POST /api/users/caregivers/accept
 * @desc Accept a caregiver invitation
 * @access Private (Patient only)
 */
router.post('/caregivers/accept', [
  body('invitation_token')
    .notEmpty()
    .withMessage('Invitation token is required')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { user_id } = req.user;
  const { invitation_token } = req.body;
  
  // Find the invitation
  const relationship = await CaregiverPatient.findOne({
    patient_id: user_id,
    invitation_token,
    status: 'pending'
  });
  
  if (!relationship) {
    throw new AppError('Invalid or expired invitation', 404, 'INVITATION_NOT_FOUND');
  }
  
  // Check if invitation is expired
  if (relationship.isInvitationExpired) {
    throw new AppError('Invitation has expired', 400, 'INVITATION_EXPIRED');
  }
  
  // Accept the invitation
  await relationship.acceptInvitation();
  
  // Get caregiver details
  const caregiver = await User.findByUserId(relationship.caregiver_id);
  
  logger.info(`Patient ${user_id} accepted caregiver invitation from ${relationship.caregiver_id}`);
  
  res.json({
    success: true,
    message: 'Caregiver invitation accepted successfully',
    data: {
      relationship: {
        caregiver: {
          user_id: caregiver.user_id,
          first_name: caregiver.first_name,
          last_name: caregiver.last_name,
          email: caregiver.email,
          phone_number: caregiver.phone_number
        },
        relationship_type: relationship.relationship_type,
        relationship_description: relationship.relationship_description,
        permissions: relationship.permissions,
        priority_level: relationship.priority_level,
        accepted_at: relationship.accepted_at
      }
    }
  });
}));

/**
 * @route POST /api/users/caregivers/reject
 * @desc Reject a caregiver invitation
 * @access Private (Patient only)
 */
router.post('/caregivers/reject', [
  body('invitation_token')
    .notEmpty()
    .withMessage('Invitation token is required')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { user_id } = req.user;
  const { invitation_token } = req.body;
  
  // Find and delete the invitation
  const relationship = await CaregiverPatient.findOneAndDelete({
    patient_id: user_id,
    invitation_token,
    status: 'pending'
  });
  
  if (!relationship) {
    throw new AppError('Invalid or expired invitation', 404, 'INVITATION_NOT_FOUND');
  }
  
  logger.info(`Patient ${user_id} rejected caregiver invitation from ${relationship.caregiver_id}`);
  
  res.json({
    success: true,
    message: 'Caregiver invitation rejected successfully'
  });
}));

/**
 * @route DELETE /api/users/caregivers/:caregiverId
 * @desc Remove a caregiver relationship
 * @access Private (Patient only)
 */
router.delete('/caregivers/:caregiverId', [
  param('caregiverId').notEmpty().withMessage('Caregiver ID is required')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { user_id } = req.user;
  const { caregiverId } = req.params;
  
  // Find and remove the relationship
  const relationship = await CaregiverPatient.findOneAndDelete({
    patient_id: user_id,
    caregiver_id: caregiverId,
    status: 'active'
  });
  
  if (!relationship) {
    throw new AppError('Caregiver relationship not found', 404, 'RELATIONSHIP_NOT_FOUND');
  }
  
  logger.info(`Patient ${user_id} removed caregiver relationship with ${caregiverId}`);
  
  res.json({
    success: true,
    message: 'Caregiver relationship removed successfully'
  });
}));

module.exports = router;