const express = require('express');
const { body, param } = require('express-validator');

const Emergency = require('../models/Emergency');
const Alert = require('../models/Alert');
const User = require('../models/User');
const { authorize, checkEmergencyMode } = require('../middleware/auth');
const { handleValidationErrors, asyncHandler, AppError } = require('../middleware/errorHandler');
const logger = require('../config/logger');
const notificationOrchestrator = require('../services/notificationOrchestrator');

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
    emergency_contacts: user.emergency_contacts || [],
    doctor_info: user.doctor_info || {}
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

  // Prepare emergency data for notifications
  const emergencyNotificationData = {
    userId: req.user.user_id,
    userName: `${user.first_name} ${user.last_name}`,
    emergencyType: emergency_type,
    timestamp: emergency.createdAt,
    location: location,
    vitals: req.body.vitals || [],
    patientId: req.user.user_id,
    emergencyId: emergency.emergency_id
  };

  // Send emergency notifications (async - don't wait for completion)
  notificationOrchestrator.sendEmergencyNotifications(emergencyNotificationData)
    .then(notificationResults => {
      logger.info(`Emergency notifications sent: ${notificationResults.totalNotificationsSent} total notifications`);
    })
    .catch(notificationError => {
      logger.error('Failed to send emergency notifications:', notificationError.message);
    });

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

/**
 * @route GET /api/emergency/contacts
 * @desc Get all emergency contacts for user
 * @access Private
 */
router.get('/contacts', authorize, asyncHandler(async (req, res) => {
  const user = await User.findOne({ user_id: req.user.user_id })
    .select('emergency_contacts phone email first_name last_name');
  
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Include system emergency contacts
  const systemContacts = [
    { phone: '+91 63011 24757', email: 'siva.10172005@gmail.com', name: 'Emergency Contact 1', is_system: true },
    { phone: '+91 70751 99255', email: 'saathvikbachali@gmail.com', name: 'Emergency Contact 2', is_system: true }
  ];

  // Get caregivers
  const CaregiverPatient = require('../models/CaregiverPatient');
  const caregiverRelationships = await CaregiverPatient.find({ 
    patient_id: req.user.user_id,
    status: 'active'
  }).select('caregiver_id');
  
  let caregiverContacts = [];
  if (caregiverRelationships.length > 0) {
    const caregiverIds = caregiverRelationships.map(rel => rel.caregiver_id);
    const caregivers = await User.find({ 
      user_id: { $in: caregiverIds } 
    }).select('phone email first_name last_name');
    
    caregiverContacts = caregivers.map(caregiver => ({
      name: `${caregiver.first_name} ${caregiver.last_name}`,
      phone: caregiver.phone,
      email: caregiver.email,
      is_caregiver: true
    }));
  }

  res.json({
    success: true,
    data: {
      patient_contact: {
        name: `${user.first_name} ${user.last_name}`,
        phone: user.phone,
        email: user.email,
        is_patient: true
      },
      emergency_contacts: user.emergency_contacts || [],
      system_contacts: systemContacts,
      caregiver_contacts: caregiverContacts,
      total_contacts: 1 + (user.emergency_contacts?.length || 0) + systemContacts.length + caregiverContacts.length
    }
  });
}));

/**
 * @route POST /api/emergency/test-notification
 * @desc Send test emergency notification
 * @access Private
 */
router.post('/test-notification', authorize, asyncHandler(async (req, res) => {
  const user = await User.findOne({ user_id: req.user.user_id })
    .select('first_name last_name phone email');
  
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const testData = {
    userId: req.user.user_id,
    userName: `${user.first_name} ${user.last_name}`,
    emergencyType: 'Test Emergency Alert - System Verification',
    timestamp: new Date().toISOString(),
    location: {
      address: 'Test Location, Bangalore, Karnataka',
      coordinates: { latitude: 12.9716, longitude: 77.5946 }
    },
    vitals: [
      { type: 'Heart Rate', value: 110, unit: 'bpm', status: 'elevated' },
      { type: 'Blood Pressure', value: '150/95', unit: 'mmHg', status: 'elevated' }
    ]
  };

  const notificationResults = await notificationOrchestrator.sendTestNotifications(testData);

  res.json({
    success: true,
    message: 'Test emergency notification sent',
    data: {
      notification_results: notificationResults,
      test_data: testData
    }
  });
}));

/**
 * @route POST /api/emergency/activate-with-delay
 * @desc Activate emergency with notification delay (for frontend countdown)
 * @access Private
 */
router.post('/activate-with-delay', [
  body('location.latitude')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Valid latitude is required'),
  body('location.longitude')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Valid longitude is required'),
  body('emergency_type')
    .optional()
    .isIn(['medical', 'fall', 'chest_pain', 'breathing', 'other'])
    .withMessage('Invalid emergency type'),
  body('delay_seconds')
    .optional()
    .isInt({ min: 1, max: 60 })
    .withMessage('Delay must be between 1-60 seconds')
], handleValidationErrors, authorize, asyncHandler(async (req, res) => {
  const { location, emergency_type = 'medical', delay_seconds = 10, vitals } = req.body;
  
  const user = await User.findOne({ user_id: req.user.user_id });
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Create emergency record first (same as regular activation)
  const emergency_id = `EMG-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

  const patient_info = {
    full_name: `${user.first_name} ${user.last_name}`,
    age: user.age,
    blood_type: user.blood_type,
    medical_conditions: user.medical_conditions || [],
    allergies: user.allergies || [],
    current_medications: user.current_medications || [],
    emergency_contacts: user.emergency_contacts || [],
    doctor_info: user.doctor_info || {}
  };

  const emergency = new Emergency({
    emergency_id,
    user_id: req.user.user_id,
    emergency_type,
    status: 'active',
    severity: 'high',
    location,
    patient_info,
    vitals_snapshot: vitals || [],
    related_alerts: [],
    escalation_rules: {
      immediate_notifications: ['emergency_contacts', 'caregivers'],
      escalation_timeline: [
        { minutes: 5, action: 'notify_emergency_services' },
        { minutes: 15, action: 'escalate_to_manager' }
      ]
    }
  });

  await emergency.save();

  // Create alert
  const alert_id = `ALT-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
  const alert = new Alert({
    alert_id,
    user_id: req.user.user_id,
    type: 'emergency',
    severity: 'critical',
    title: `Emergency Alert - ${emergency_type}`,
    message: `Emergency activated by ${user.first_name} ${user.last_name}`,
    source: 'manual',
    acknowledged: false,
    actions_taken: []
  });

  await alert.save();
  
  emergency.related_alerts.push(alert._id);
  await emergency.save();

  // Log emergency activation
  logger.warn(`Emergency activated with ${delay_seconds}s delay by ${user.email}: ${emergency_type}`);

  // Prepare emergency data for delayed notifications
  const emergencyNotificationData = {
    userId: req.user.user_id,
    userName: `${user.first_name} ${user.last_name}`,
    emergencyType: emergency_type,
    timestamp: emergency.createdAt,
    location: location,
    vitals: vitals || [],
    patientId: req.user.user_id,
    emergencyId: emergency.emergency_id
  };

  // Send delayed emergency notifications
  notificationOrchestrator.sendDelayedEmergencyNotification(emergencyNotificationData, delay_seconds)
    .then(notificationResults => {
      logger.info(`Delayed emergency notifications sent: ${notificationResults.totalNotificationsSent} total notifications`);
    })
    .catch(notificationError => {
      logger.error('Failed to send delayed emergency notifications:', notificationError.message);
    });

  res.status(201).json({
    success: true,
    message: `Emergency activated successfully with ${delay_seconds}s notification delay`,
    data: {
      emergency: {
        emergency_id: emergency.emergency_id,
        emergency_type: emergency.emergency_type,
        severity: emergency.severity,
        status: emergency.status,
        created_at: emergency.createdAt,
        location: emergency.location,
        patient_info: emergency.patient_info,
        notification_delay: delay_seconds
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

module.exports = router;