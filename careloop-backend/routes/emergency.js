const express = require('express');
const { body, param } = require('express-validator');

const Emergency = require('../models/Emergency');
const Alert = require('../models/Alert');
const User = require('../models/User');
const { authorize, checkEmergencyMode } = require('../middleware/auth');
const { handleValidationErrors, asyncHandler, AppError } = require('../middleware/errorHandler');
const logger = require('../config/logger');

const router = express.Router();

// Apply emergency mode checking to all emergency routes
router.use(checkEmergencyMode);

/**
 * @route POST /api/emergency/activate
 * @desc Activate emergency mode
 * @access Private
 */
router.post('/activate', [
  body('emergency_type')
    .isIn(['panic_button', 'fall_detected', 'vital_emergency', 'manual_activation', 'caregiver_activation', 'automatic_trigger', 'medical_emergency', 'cardiac_event', 'seizure', 'accident'])
    .withMessage('Invalid emergency type'),
  body('severity')
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Severity must be low, medium, high, or critical'),
  body('location')
    .isObject()
    .withMessage('Location is required'),
  body('location.latitude')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Valid latitude is required'),
  body('location.longitude')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Valid longitude is required'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  body('patient_vitals')
    .optional()
    .isObject()
    .withMessage('Patient vitals must be an object'),
  body('trigger_device')
    .optional()
    .isObject()
    .withMessage('Trigger device info must be an object')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const {
    emergency_type,
    severity,
    location,
    description,
    patient_vitals,
    trigger_device
  } = req.body;

  // Get user details
  const user = await User.findByUserId(req.user.user_id);
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  // Check for active emergencies
  const activeEmergencies = await Emergency.findActive(req.user.user_id);
  if (activeEmergencies.length > 0) {
    throw new AppError('Emergency already active', 409, 'EMERGENCY_ACTIVE');
  }

  // Generate emergency ID
  const emergency_id = `emr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  // Prepare patient info for emergency
  const patient_info = {
    full_name: `${user.first_name} ${user.last_name}`,
    age: user.age,
    blood_type: user.blood_type,
    medical_conditions: user.medical_conditions || [],
    allergies: user.allergies || [],
    current_medications: user.current_medications || [],
    emergency_contacts: [], // TODO: Get from user's emergency contacts
    doctor_info: {} // TODO: Get from user's doctor info
  };

  // Create emergency record
  const emergency = new Emergency({
    emergency_id,
    user_id: req.user.user_id,
    patient_id: user._id,
    emergency_type,
    severity,
    title: `Emergency: ${emergency_type.replace('_', ' ')}`,
    description: description || `Emergency activated by ${user.first_name} ${user.last_name}`,
    location: {
      latitude: location.latitude,
      longitude: location.longitude,
      address: location.address || '',
      accuracy: location.accuracy || null,
      floor: location.floor || '',
      room: location.room || '',
      landmark: location.landmark || '',
      coordinates_source: location.source || 'gps'
    },
    patient_info,
    emergency_vitals: patient_vitals ? {
      ...patient_vitals,
      recorded_at: new Date(),
      source: patient_vitals.source || 'manual'
    } : undefined,
    trigger_device: trigger_device || {
      device_type: 'mobile_app',
      device_id: req.get('User-Agent') || 'unknown'
    },
    created_by: {
      user_id: req.user.user_id,
      name: `${req.user.first_name} ${req.user.last_name}`,
      role: req.user.role,
      trigger_method: 'manual_activation'
    },
    priority: severity === 'critical' ? 10 : severity === 'high' ? 8 : 6
  });

  await emergency.save();

  // Update user emergency mode
  user.emergency_mode = true;
  user.emergency_activated_at = new Date();
  await user.save();

  // Create associated alert
  const alert = new Alert({
    alert_id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    user_id: req.user.user_id,
    patient_id: user._id,
    alert_type: 'emergency_activated',
    severity: severity,
    title: `Emergency Activated: ${emergency_type.replace('_', ' ')}`,
    message: `Emergency has been activated by ${user.first_name} ${user.last_name}`,
    description: description,
    location: emergency.location,
    emergency_id: emergency._id,
    priority: emergency.priority,
    source: 'emergency_button'
  });

  await alert.save();

  // Add emergency reference to alert
  emergency.related_alerts.push(alert._id);
  await emergency.save();

  // Log emergency activation
  logger.warn(`Emergency activated by ${user.email} (${req.user.user_id}): ${emergency_type} at ${location.latitude}, ${location.longitude}`);

  // TODO: Send notifications to emergency contacts, caregivers, and emergency services

  res.status(201).json({
    success: true,
    message: 'Emergency activated successfully',
    data: {
      emergency: {
        emergency_id: emergency.emergency_id,
        emergency_type: emergency.emergency_type,
        severity: emergency.severity,
        status: emergency.status,
        created_at: emergency.createdAt,
        location: emergency.location,
        patient_info: emergency.patient_info
      },
      alert: {
        alert_id: alert.alert_id,
        title: alert.title,
        severity: alert.severity,
        created_at: alert.createdAt
      }
    }
  });
}));

/**
 * @route POST /api/emergency/:emergency_id/contact-services
 * @desc Contact emergency services
 * @access Private
 */
router.post('/:emergency_id/contact-services', [
  param('emergency_id')
    .notEmpty()
    .withMessage('Emergency ID is required'),
  body('contact_method')
    .optional()
    .isIn(['911', 'local_ems', 'hospital_direct', 'security'])
    .withMessage('Invalid contact method'),
  body('dispatch_number')
    .optional()
    .isString()
    .withMessage('Dispatch number must be a string')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { emergency_id } = req.params;
  const { contact_method = '911', dispatch_number } = req.body;

  // Find emergency
  const emergency = await Emergency.findOne({ 
    emergency_id, 
    user_id: req.user.user_id 
  });
  
  if (!emergency) {
    throw new AppError('Emergency not found', 404, 'EMERGENCY_NOT_FOUND');
  }

  if (emergency.status === 'resolved') {
    throw new AppError('Cannot contact services for resolved emergency', 400, 'EMERGENCY_RESOLVED');
  }

  // Contact emergency services
  await emergency.contactEmergencyServices(contact_method, dispatch_number);

  // Update emergency status
  emergency.status = 'responding';
  await emergency.save();

  logger.warn(`Emergency services contacted for emergency ${emergency_id} by ${req.user.user_id}: ${contact_method}`);

  res.json({
    success: true,
    message: 'Emergency services contacted successfully',
    data: {
      emergency_services: emergency.emergency_services,
      contact_time: emergency.emergency_services.contact_time,
      contact_method: emergency.emergency_services.contact_method
    }
  });
}));

/**
 * @route POST /api/emergency/:emergency_id/resolve
 * @desc Resolve emergency
 * @access Private
 */
router.post('/:emergency_id/resolve', [
  param('emergency_id')
    .notEmpty()
    .withMessage('Emergency ID is required'),
  body('resolution_type')
    .isIn(['patient_safe', 'false_alarm', 'medical_attention_given', 'hospitalized', 'cancelled', 'system_error'])
    .withMessage('Valid resolution type is required'),
  body('resolution_details')
    .optional()
    .isString()
    .withMessage('Resolution details must be a string'),
  body('follow_up_required')
    .optional()
    .isBoolean()
    .withMessage('Follow up required must be boolean')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { emergency_id } = req.params;
  const { resolution_type, resolution_details, follow_up_required = false } = req.body;

  // Find emergency
  const emergency = await Emergency.findOne({ 
    emergency_id, 
    user_id: req.user.user_id 
  });
  
  if (!emergency) {
    throw new AppError('Emergency not found', 404, 'EMERGENCY_NOT_FOUND');
  }

  if (emergency.status === 'resolved') {
    throw new AppError('Emergency already resolved', 400, 'ALREADY_RESOLVED');
  }

  // Resolve emergency
  await emergency.resolve({
    user_id: req.user.user_id,
    name: `${req.user.first_name} ${req.user.last_name}`,
    role: req.user.role
  }, resolution_type, resolution_details);

  // Update user emergency mode if this was the last active emergency
  const activeEmergencies = await Emergency.findActive(req.user.user_id);
  if (activeEmergencies.length === 0) {
    const user = await User.findByUserId(req.user.user_id);
    user.emergency_mode = false;
    await user.save();
  }

  // Resolve related alerts
  if (emergency.related_alerts.length > 0) {
    await Alert.updateMany(
      { _id: { $in: emergency.related_alerts } },
      { 
        status: 'resolved',
        resolved_by: {
          user_id: req.user.user_id,
          name: `${req.user.first_name} ${req.user.last_name}`,
          role: req.user.role
        },
        resolved_at: new Date(),
        resolution_note: `Emergency resolved: ${resolution_type}`
      }
    );
  }

  logger.info(`Emergency resolved ${emergency_id} by ${req.user.user_id}: ${resolution_type}`);

  res.json({
    success: true,
    message: 'Emergency resolved successfully',
    data: {
      emergency_id: emergency.emergency_id,
      status: emergency.status,
      resolution: emergency.resolution,
      duration_minutes: emergency.duration_minutes
    }
  });
}));

/**
 * @route GET /api/emergency/active
 * @desc Get active emergencies
 * @access Private
 */
router.get('/active', asyncHandler(async (req, res) => {
  const emergencies = await Emergency.findActive(req.user.user_id)
    .populate('related_alerts', 'alert_id title severity status created_at');

  res.json({
    success: true,
    data: {
      emergencies: emergencies.map(emergency => ({
        emergency_id: emergency.emergency_id,
        emergency_type: emergency.emergency_type,
        severity: emergency.severity,
        status: emergency.status,
        title: emergency.title,
        description: emergency.description,
        location: emergency.location,
        created_at: emergency.createdAt,
        duration_minutes: emergency.duration_minutes,
        urgency_score: emergency.urgency_score,
        emergency_services: emergency.emergency_services,
        related_alerts: emergency.related_alerts
      }))
    }
  });
}));

/**
 * @route GET /api/emergency/:emergency_id
 * @desc Get emergency details
 * @access Private
 */
router.get('/:emergency_id', [
  param('emergency_id')
    .notEmpty()
    .withMessage('Emergency ID is required')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { emergency_id } = req.params;

  const emergency = await Emergency.findOne({ 
    emergency_id, 
    user_id: req.user.user_id 
  }).populate('related_alerts');
  
  if (!emergency) {
    throw new AppError('Emergency not found', 404, 'EMERGENCY_NOT_FOUND');
  }

  res.json({
    success: true,
    data: {
      emergency: emergency
    }
  });
}));

/**
 * @route GET /api/emergency/history
 * @desc Get emergency history
 * @access Private
 */
router.get('/history', asyncHandler(async (req, res) => {
  const { limit = 20, offset = 0, status } = req.query;

  let query = { user_id: req.user.user_id };
  if (status) {
    query.status = status;
  }

  const emergencies = await Emergency.find(query)
    .sort({ created_at: -1 })
    .limit(parseInt(limit))
    .skip(parseInt(offset))
    .populate('related_alerts', 'alert_id title severity status');

  const total = await Emergency.countDocuments(query);

  res.json({
    success: true,
    data: {
      emergencies: emergencies.map(emergency => ({
        emergency_id: emergency.emergency_id,
        emergency_type: emergency.emergency_type,
        severity: emergency.severity,
        status: emergency.status,
        title: emergency.title,
        created_at: emergency.createdAt,
        resolved_at: emergency.resolution?.resolved_at,
        duration_minutes: emergency.duration_minutes,
        resolution_type: emergency.resolution?.resolution_type
      })),
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        has_more: offset + emergencies.length < total
      }
    }
  });
}));

module.exports = router;