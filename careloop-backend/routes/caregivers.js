const express = require('express');
const { body, query, param } = require('express-validator');

const User = require('../models/User');
const CaregiverPatient = require('../models/CaregiverPatient');
const Alert = require('../models/Alert');
const Vitals = require('../models/Vitals');
const { authenticate } = require('../middleware/auth');
const { handleValidationErrors, asyncHandler, AppError } = require('../middleware/errorHandler');
const logger = require('../config/logger');

const router = express.Router();

/**
 * @route GET /api/caregivers/patients
 * @desc Get all patients assigned to the caregiver
 * @access Private (Caregiver only)
 */
router.get('/patients', authenticate, asyncHandler(async (req, res) => {
  const { user_id } = req.user;
  
  // Get all active patient relationships
  const relationships = await CaregiverPatient.findPatientsByCaregiver(user_id, 'active');
  
  // Get additional stats for each patient
  const patientsWithStats = await Promise.all(relationships.map(async (rel) => {
    const patient = rel.patient;
    
    // Get recent vitals count
    const recentVitalsCount = await Vitals.countDocuments({
      patient_id: patient.user_id,
      recorded_at: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
    });
    
    // Get active alerts count
    const activeAlertsCount = await Alert.countDocuments({
      patient_id: patient.user_id,
      status: 'active'
    });
    
    // Get critical alerts count
    const criticalAlertsCount = await Alert.countDocuments({
      patient_id: patient.user_id,
      severity: 'critical',
      status: 'active'
    });
    
    // Calculate risk level based on alerts and vitals
    let riskLevel = 'low';
    if (criticalAlertsCount > 0) {
      riskLevel = 'critical';
    } else if (activeAlertsCount > 5) {
      riskLevel = 'high';
    } else if (activeAlertsCount > 2 || recentVitalsCount === 0) {
      riskLevel = 'medium';
    }
    
    // Determine online status (based on last login within 24 hours)
    const isOnline = patient.last_login && 
      patient.last_login > new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    return {
      ...rel,
      patient: {
        ...patient,
        stats: {
          recent_vitals_count: recentVitalsCount,
          active_alerts_count: activeAlertsCount,
          critical_alerts_count: criticalAlertsCount,
          risk_level: riskLevel,
          is_online: isOnline
        }
      }
    };
  }));

  res.json({
    success: true,
    message: 'Patients retrieved successfully',
    data: {
      patients: patientsWithStats,
      total_count: patientsWithStats.length
    }
  });
}));

/**
 * @route GET /api/caregivers/patients/:patientId
 * @desc Get detailed information for a specific patient
 * @access Private (Caregiver only)
 */
router.get('/patients/:patientId', [
  param('patientId').notEmpty().withMessage('Patient ID is required')
], handleValidationErrors, authenticate, asyncHandler(async (req, res) => {
  const { user_id } = req.user;
  const { patientId } = req.params;
  
  // Verify relationship exists and is active
  const relationship = await CaregiverPatient.findOne({
    caregiver_id: user_id,
    patient_id: patientId,
    status: 'active'
  });
  
  if (!relationship) {
    throw new AppError('Patient not found or access denied', 404, 'PATIENT_NOT_FOUND');
  }
  
  // Get patient details
  const patient = await User.findByUserId(patientId);
  if (!patient) {
    throw new AppError('Patient not found', 404, 'PATIENT_NOT_FOUND');
  }
  
  // Get recent vitals (last 30 days)
  const recentVitals = await Vitals.find({
    patient_id: patientId,
    recorded_at: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
  }).sort({ recorded_at: -1 }).limit(50);
  
  // Get active alerts
  const activeAlerts = await Alert.find({
    patient_id: patientId,
    status: 'active'
  }).sort({ created_at: -1 });
  
  // Get emergency status
  const isInEmergency = patient.emergency_mode && patient.emergency_mode.active;
  
  // Update last interaction
  await relationship.updateLastInteraction();
  
  res.json({
    success: true,
    message: 'Patient details retrieved successfully',
    data: {
      patient: {
        user_id: patient.user_id,
        email: patient.email,
        first_name: patient.first_name,
        last_name: patient.last_name,
        phone_number: patient.phone_number,
        date_of_birth: patient.date_of_birth,
        address: patient.address,
        emergency_mode: patient.emergency_mode,
        account_status: patient.account_status,
        last_login: patient.last_login
      },
      relationship: {
        type: relationship.relationship_type,
        description: relationship.relationship_description,
        priority: relationship.priority_level,
        permissions: relationship.permissions,
        created_at: relationship.createdAt
      },
      vitals: recentVitals,
      alerts: activeAlerts,
      emergency_status: {
        is_in_emergency: isInEmergency,
        emergency_details: isInEmergency ? patient.emergency_mode : null
      }
    }
  });
}));

/**
 * @route POST /api/caregivers/patients/invite
 * @desc Invite a patient to connect with caregiver
 * @access Private (Caregiver only)
 */
router.post('/patients/invite', [
  body('patient_email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid patient email address'),
  body('relationship_type')
    .isIn(['family', 'professional', 'friend', 'spouse', 'child', 'parent', 'sibling', 'other'])
    .withMessage('Please provide a valid relationship type'),
  body('relationship_description')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Relationship description must be less than 100 characters'),
  body('permissions')
    .optional()
    .isObject()
    .withMessage('Permissions must be an object'),
  body('priority_level')
    .optional()
    .isIn(['primary', 'secondary', 'emergency'])
    .withMessage('Priority level must be primary, secondary, or emergency')
], handleValidationErrors, authenticate, asyncHandler(async (req, res) => {
  const { user_id } = req.user;
  const { 
    patient_email, 
    relationship_type, 
    relationship_description,
    permissions = {},
    priority_level = 'secondary'
  } = req.body;
  
  // Find the patient by email
  const patient = await User.findByEmail(patient_email);
  if (!patient) {
    throw new AppError('No user found with that email address', 404, 'PATIENT_NOT_FOUND');
  }
  
  // Check if patient role is valid
  if (patient.role !== 'patient') {
    throw new AppError('User is not registered as a patient', 400, 'INVALID_PATIENT_ROLE');
  }
  
  // Check if relationship already exists
  const existingRelationship = await CaregiverPatient.relationshipExists(user_id, patient.user_id);
  if (existingRelationship) {
    if (existingRelationship.status === 'active') {
      throw new AppError('You are already connected to this patient', 400, 'RELATIONSHIP_EXISTS');
    } else if (existingRelationship.status === 'pending') {
      throw new AppError('An invitation to this patient is already pending', 400, 'INVITATION_PENDING');
    }
  }
  
  // Create new relationship invitation
  const relationship = new CaregiverPatient({
    caregiver_id: user_id,
    patient_id: patient.user_id,
    relationship_type,
    relationship_description,
    permissions: {
      view_vitals: permissions.view_vitals ?? true,
      view_medical_history: permissions.view_medical_history ?? false,
      receive_alerts: permissions.receive_alerts ?? true,
      emergency_contact: permissions.emergency_contact ?? false,
      can_invite_doctors: permissions.can_invite_doctors ?? false
    },
    priority_level,
    invited_by: user_id,
    status: 'pending'
  });
  
  await relationship.save();
  
  // TODO: Send invitation email to patient
  // This would integrate with your email service
  
  logger.info(`Caregiver ${user_id} invited patient ${patient.user_id} (${patient_email})`);
  
  res.status(201).json({
    success: true,
    message: 'Patient invitation sent successfully',
    data: {
      invitation: {
        relationship_id: relationship._id,
        patient_email,
        relationship_type,
        relationship_description,
        invitation_token: relationship.invitation_token,
        expires_at: relationship.invitation_expires,
        status: relationship.status
      }
    }
  });
}));

/**
 * @route PUT /api/caregivers/patients/:patientId/permissions
 * @desc Update permissions for a patient relationship
 * @access Private (Caregiver only)
 */
router.put('/patients/:patientId/permissions', [
  param('patientId').notEmpty().withMessage('Patient ID is required'),
  body('permissions')
    .isObject()
    .withMessage('Permissions must be an object')
], handleValidationErrors, authenticate, asyncHandler(async (req, res) => {
  const { user_id } = req.user;
  const { patientId } = req.params;
  const { permissions } = req.body;
  
  // Find the relationship
  const relationship = await CaregiverPatient.findOne({
    caregiver_id: user_id,
    patient_id: patientId,
    status: 'active'
  });
  
  if (!relationship) {
    throw new AppError('Patient relationship not found or access denied', 404, 'RELATIONSHIP_NOT_FOUND');
  }
  
  // Update permissions
  Object.keys(permissions).forEach(key => {
    if (relationship.permissions.hasOwnProperty(key)) {
      relationship.permissions[key] = permissions[key];
    }
  });
  
  await relationship.save();
  
  logger.info(`Caregiver ${user_id} updated permissions for patient ${patientId}`);
  
  res.json({
    success: true,
    message: 'Patient permissions updated successfully',
    data: {
      permissions: relationship.permissions
    }
  });
}));

/**
 * @route DELETE /api/caregivers/patients/:patientId
 * @desc Remove a patient relationship
 * @access Private (Caregiver only)
 */
router.delete('/patients/:patientId', [
  param('patientId').notEmpty().withMessage('Patient ID is required')
], handleValidationErrors, authenticate, asyncHandler(async (req, res) => {
  const { user_id } = req.user;
  const { patientId } = req.params;
  
  // Find and remove the relationship
  const relationship = await CaregiverPatient.findOneAndDelete({
    caregiver_id: user_id,
    patient_id: patientId
  });
  
  if (!relationship) {
    throw new AppError('Patient relationship not found', 404, 'RELATIONSHIP_NOT_FOUND');
  }
  
  logger.info(`Caregiver ${user_id} removed patient relationship with ${patientId}`);
  
  res.json({
    success: true,
    message: 'Patient relationship removed successfully'
  });
}));

/**
 * @route GET /api/caregivers/patients/:patientId/vitals
 * @desc Get vitals for a specific patient
 * @access Private (Caregiver only)
 */
router.get('/patients/:patientId/vitals', [
  param('patientId').notEmpty().withMessage('Patient ID is required'),
  query('days').optional().isInt({ min: 1, max: 365 }).withMessage('Days must be between 1 and 365')
], handleValidationErrors, authenticate, asyncHandler(async (req, res) => {
  const { user_id } = req.user;
  const { patientId } = req.params;
  const days = parseInt(req.query.days) || 30;
  
  // Verify relationship and permissions
  const relationship = await CaregiverPatient.findOne({
    caregiver_id: user_id,
    patient_id: patientId,
    status: 'active'
  });
  
  if (!relationship) {
    throw new AppError('Patient not found or access denied', 404, 'PATIENT_NOT_FOUND');
  }
  
  if (!relationship.permissions.view_vitals) {
    throw new AppError('You do not have permission to view this patient\'s vitals', 403, 'PERMISSION_DENIED');
  }
  
  // Get vitals
  const vitals = await Vitals.find({
    patient_id: patientId,
    recorded_at: { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) }
  }).sort({ recorded_at: -1 });
  
  // Update last interaction
  await relationship.updateLastInteraction();
  
  res.json({
    success: true,
    message: 'Patient vitals retrieved successfully',
    data: {
      vitals,
      period: `${days} days`,
      total_records: vitals.length
    }
  });
}));

/**
 * @route GET /api/caregivers/patients/:patientId/alerts
 * @desc Get alerts for a specific patient
 * @access Private (Caregiver only)
 */
router.get('/patients/:patientId/alerts', [
  param('patientId').notEmpty().withMessage('Patient ID is required'),
  query('status').optional().isIn(['active', 'acknowledged', 'resolved', 'cancelled']),
  query('severity').optional().isIn(['low', 'medium', 'high', 'critical'])
], handleValidationErrors, authenticate, asyncHandler(async (req, res) => {
  const { user_id } = req.user;
  const { patientId } = req.params;
  const { status, severity } = req.query;
  
  // Verify relationship and permissions
  const relationship = await CaregiverPatient.findOne({
    caregiver_id: user_id,
    patient_id: patientId,
    status: 'active'
  });
  
  if (!relationship) {
    throw new AppError('Patient not found or access denied', 404, 'PATIENT_NOT_FOUND');
  }
  
  if (!relationship.permissions.receive_alerts) {
    throw new AppError('You do not have permission to view this patient\'s alerts', 403, 'PERMISSION_DENIED');
  }
  
  // Build query
  const query = { patient_id: patientId };
  if (status) query.status = status;
  if (severity) query.severity = severity;
  
  // Get alerts
  const alerts = await Alert.find(query).sort({ created_at: -1 });
  
  // Update last interaction
  await relationship.updateLastInteraction();
  
  res.json({
    success: true,
    message: 'Patient alerts retrieved successfully',
    data: {
      alerts,
      total_count: alerts.length
    }
  });
}));

module.exports = router;