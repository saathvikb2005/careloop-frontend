const express = require('express');
const { body, param, query } = require('express-validator');

const Notification = require('../models/Notification');
const User = require('../models/User');
const CaregiverPatient = require('../models/CaregiverPatient');
const { asyncHandler, AppError, handleValidationErrors } = require('../middleware/errorHandler');
const logger = require('../config/logger');
const smsService = require('../services/smsService');
const emailService = require('../services/emailService');

const router = express.Router();

/**
 * @route GET /api/notifications
 * @desc Get notifications for the current user
 * @access Private
 */
router.get('/', [
  query('status').optional().isIn(['unread', 'read', 'dismissed', 'archived']),
  query('type').optional().isIn(['alert', 'emergency', 'vitals', 'medication', 'appointment', 'caregiver_invitation', 'patient_request', 'system', 'reminder']),
  query('priority').optional().isIn(['low', 'medium', 'high', 'critical']),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('offset').optional().isInt({ min: 0 }).withMessage('Offset must be 0 or greater')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { user_id } = req.user;
  const { status, type, priority, limit = 20, offset = 0 } = req.query;
  
  // Build filter
  const filters = {};
  if (status) filters.status = status;
  if (type) filters.type = type;
  if (priority) filters.priority = priority;
  
  // Get notifications with pagination
  const notifications = await Notification.getForUser(user_id, filters)
    .limit(parseInt(limit))
    .skip(parseInt(offset));
    
  // Get total count for pagination
  const totalCount = await Notification.countDocuments({
    recipient_id: user_id,
    ...filters,
    $or: [
      { expires_at: { $exists: false } },
      { expires_at: null },
      { expires_at: { $gt: new Date() } }
    ]
  });

  res.json({
    success: true,
    message: 'Notifications retrieved successfully',
    data: {
      notifications: notifications,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total_count: totalCount,
        has_more: (parseInt(offset) + notifications.length) < totalCount
      }
    }
  });
}));

/**
 * @route GET /api/notifications/unread-count
 * @desc Get count of unread notifications
 * @access Private
 */
router.get('/unread-count', asyncHandler(async (req, res) => {
  const { user_id } = req.user;
  
  const unreadCount = await Notification.getUnreadCount(user_id);
  
  res.json({
    success: true,
    message: 'Unread count retrieved successfully',
    data: {
      unread_count: unreadCount
    }
  });
}));

/**
 * @route PUT /api/notifications/:notificationId/read
 * @desc Mark a notification as read
 * @access Private
 */
router.put('/:notificationId/read', [
  param('notificationId').isMongoId().withMessage('Invalid notification ID')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { notificationId } = req.params;
  const { user_id } = req.user;
  
  const notification = await Notification.findOne({
    _id: notificationId,
    recipient_id: user_id
  });
  
  if (!notification) {
    throw new AppError('Notification not found', 404, 'NOTIFICATION_NOT_FOUND');
  }
  
  if (notification.status !== 'unread') {
    return res.json({
      success: true,
      message: 'Notification already marked as read',
      data: { notification }
    });
  }
  
  await notification.markAsRead();
  
  res.json({
    success: true,
    message: 'Notification marked as read',
    data: { notification }
  });
}));

/**
 * @route PUT /api/notifications/read-multiple
 * @desc Mark multiple notifications as read
 * @access Private
 */
router.put('/read-multiple', [
  body('notification_ids')
    .isArray({ min: 1 })
    .withMessage('notification_ids must be a non-empty array'),
  body('notification_ids.*')
    .isMongoId()
    .withMessage('Each notification ID must be valid')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { notification_ids } = req.body;
  const { user_id } = req.user;
  
  const result = await Notification.markAsRead(user_id, notification_ids);
  
  res.json({
    success: true,
    message: `${result.modifiedCount} notifications marked as read`,
    data: {
      modified_count: result.modifiedCount,
      requested_count: notification_ids.length
    }
  });
}));

/**
 * @route PUT /api/notifications/read-all
 * @desc Mark all unread notifications as read
 * @access Private
 */
router.put('/read-all', asyncHandler(async (req, res) => {
  const { user_id } = req.user;
  
  const result = await Notification.updateMany(
    { 
      recipient_id: user_id,
      status: 'unread'
    },
    { 
      status: 'read',
      read_at: new Date()
    }
  );
  
  res.json({
    success: true,
    message: `${result.modifiedCount} notifications marked as read`,
    data: {
      modified_count: result.modifiedCount
    }
  });
}));

/**
 * @route PUT /api/notifications/:notificationId/dismiss
 * @desc Dismiss a notification
 * @access Private
 */
router.put('/:notificationId/dismiss', [
  param('notificationId').isMongoId().withMessage('Invalid notification ID')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { notificationId } = req.params;
  const { user_id } = req.user;
  
  const notification = await Notification.findOne({
    _id: notificationId,
    recipient_id: user_id
  });
  
  if (!notification) {
    throw new AppError('Notification not found', 404, 'NOTIFICATION_NOT_FOUND');
  }
  
  await notification.dismiss();
  
  res.json({
    success: true,
    message: 'Notification dismissed',
    data: { notification }
  });
}));

/**
 * @route DELETE /api/notifications/:notificationId
 * @desc Delete a notification
 * @access Private
 */
router.delete('/:notificationId', [
  param('notificationId').isMongoId().withMessage('Invalid notification ID')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { notificationId } = req.params;
  const { user_id } = req.user;
  
  const notification = await Notification.findOneAndDelete({
    _id: notificationId,
    recipient_id: user_id
  });
  
  if (!notification) {
    throw new AppError('Notification not found', 404, 'NOTIFICATION_NOT_FOUND');
  }
  
  logger.info(`Notification ${notificationId} deleted by user ${user_id}`);
  
  res.json({
    success: true,
    message: 'Notification deleted successfully'
  });
}));

/**
 * @route POST /api/notifications
 * @desc Create a new notification (for system/admin use)
 * @access Private (Admin/System only)
 */
router.post('/', [
  body('recipient_id').notEmpty().withMessage('Recipient ID is required'),
  body('type').isIn(['alert', 'emergency', 'vitals', 'medication', 'appointment', 'caregiver_invitation', 'patient_request', 'system', 'reminder']),
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Title must be 1-200 characters'),
  body('message').trim().isLength({ min: 1, max: 1000 }).withMessage('Message must be 1-1000 characters'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'critical'])
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { user_id, role } = req.user;
  const {
    recipient_id,
    type,
    title,
    message,
    priority = 'medium',
    action,
    metadata,
    expires_at
  } = req.body;
  
  // Only allow doctors, caregivers, and system to create notifications
  if (role !== 'doctor' && role !== 'admin' && type !== 'caregiver_invitation') {
    throw new AppError('Access denied. Only doctors and admins can create notifications', 403, 'ACCESS_DENIED');
  }
  
  // For caregivers, verify they can send notifications to this patient
  if (role === 'caregiver' && recipient_id !== user_id) {
    const relationship = await CaregiverPatient.findOne({
      caregiver_id: user_id,
      patient_id: recipient_id,
      status: 'active'
    });
    
    if (!relationship) {
      throw new AppError('Access denied. You can only send notifications to your assigned patients', 403, 'PERMISSION_DENIED');
    }
  }
  
  // Verify recipient exists
  const recipient = await User.findByUserId(recipient_id);
  if (!recipient) {
    throw new AppError('Recipient not found', 404, 'RECIPIENT_NOT_FOUND');
  }
  
  const notification = new Notification({
    recipient_id,
    type,
    title,
    message,
    priority,
    source: {
      type: 'user',
      id: user_id,
      name: `${req.user.first_name} ${req.user.last_name}`.trim()
    },
    action: action || { type: 'none' },
    metadata: metadata || {},
    expires_at: expires_at ? new Date(expires_at) : undefined
  });
  
  await notification.save();
  
  logger.info(`Notification created by ${user_id} for ${recipient_id}: ${type}`);
  
  res.status(201).json({
    success: true,
    message: 'Notification created successfully',
    data: { notification }
  });
}));

/**
 * @route GET /api/notifications/stats
 * @desc Get notification statistics for the user
 * @access Private
 */
router.get('/stats', asyncHandler(async (req, res) => {
  const { user_id } = req.user;
  
  const [
    totalCount,
    unreadCount,
    criticalCount,
    typeStats,
    recentActivity
  ] = await Promise.all([
    Notification.countDocuments({ recipient_id: user_id }),
    Notification.getUnreadCount(user_id),
    Notification.countDocuments({ 
      recipient_id: user_id, 
      priority: 'critical',
      status: { $in: ['unread', 'read'] }
    }),
    Notification.aggregate([
      { $match: { recipient_id: user_id } },
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
    Notification.find({ recipient_id: user_id })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('type priority createdAt')
  ]);
  
  res.json({
    success: true,
    message: 'Notification stats retrieved successfully',
    data: {
      stats: {
        total_notifications: totalCount,
        unread_count: unreadCount,
        critical_count: criticalCount,
        by_type: typeStats,
        recent_activity: recentActivity
      }
    }
  });
}));

/**
 * @route POST /api/notifications/caregiver-alert
 * @desc Send risk assessment alerts to caregivers via SMS/Email
 * @access Private
 */
router.post('/caregiver-alert', [
  body('patientId').notEmpty().withMessage('Patient ID is required'),
  body('riskData').isObject().withMessage('Risk data is required'),
  body('riskData.risk_percentage').isFloat({ min: 0, max: 100 }).withMessage('Risk percentage must be between 0-100'),
  body('riskData.risk_level').isIn(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).withMessage('Invalid risk level'),
  body('alertId').optional().isString()
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { patientId, riskData, alertId } = req.body;
  
  // Get patient details
  const patient = await User.findOne({ user_id: patientId });
  if (!patient) {
    throw new AppError('Patient not found', 404, 'PATIENT_NOT_FOUND');
  }
  
  // Get active caregivers for this patient
  const caregiverRelationships = await CaregiverPatient.find({
    patient_id: patientId,
    status: 'active'
  });
  
  if (caregiverRelationships.length === 0) {
    logger.warn(`No active caregivers found for patient ${patientId}`);
    return res.json({
      success: true,
      message: 'No active caregivers to notify',
      data: { notifications_sent: 0, results: [] }
    });
  }
  
  // Get caregiver user details
  const caregiverIds = caregiverRelationships.map(r => r.caregiver_id);
  const caregivers = await User.find({
    user_id: { $in: caregiverIds }
  });
  
  const notificationResults = [];
  const patientName = `${patient.first_name} ${patient.last_name}`;
  
  // Prepare notification data
  const notificationData = {
    userName: patientName,
    emergencyType: `Health Risk Alert - ${riskData.risk_level} Risk (${riskData.risk_percentage}%)`,
    timestamp: new Date().toISOString(),
    vitals: riskData.latest_vitals || [],
    patientId: patientId,
    riskLevel: riskData.risk_level,
    riskPercentage: riskData.risk_percentage
  };
  
  // Send notifications to each caregiver
  for (const caregiver of caregivers) {
    const caregiverName = `${caregiver.first_name} ${caregiver.last_name}`;
    
    // Send SMS if phone number exists
    if (caregiver.phone) {
      try {
        const smsResult = await smsService.sendEmergencySMS(
          caregiver.phone,
          notificationData
        );
        
        notificationResults.push({
          recipient: caregiverName,
          contact: caregiver.phone,
          method: 'sms',
          status: smsResult.success ? 'sent' : 'failed',
          messageId: smsResult.messageId,
          testMode: smsResult.testMode
        });
        
        logger.info(`SMS sent to caregiver ${caregiverName} (${caregiver.phone}): ${smsResult.success ? 'Success' : 'Failed'}`);
      } catch (error) {
        logger.error(`Failed to send SMS to ${caregiverName}:`, error.message);
        notificationResults.push({
          recipient: caregiverName,
          contact: caregiver.phone,
          method: 'sms',
          status: 'failed',
          error: error.message
        });
      }
    }
    
    // Send Email if email exists
    if (caregiver.email) {
      try {
        const emailResult = await emailService.sendEmergencyEmail(
          caregiver.email,
          notificationData
        );
        
        notificationResults.push({
          recipient: caregiverName,
          contact: caregiver.email,
          method: 'email',
          status: emailResult.success ? 'sent' : 'failed',
          messageId: emailResult.messageId,
          testMode: emailResult.testMode
        });
        
        logger.info(`Email sent to caregiver ${caregiverName} (${caregiver.email}): ${emailResult.success ? 'Success' : 'Failed'}`);
      } catch (error) {
        logger.error(`Failed to send email to ${caregiverName}:`, error.message);
        notificationResults.push({
          recipient: caregiverName,
          contact: caregiver.email,
          method: 'email',
          status: 'failed',
          error: error.message
        });
      }
    }
    
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  const successCount = notificationResults.filter(r => r.status === 'sent').length;
  
  logger.info(`Caregiver notifications completed: ${successCount}/${notificationResults.length} successful for patient ${patientId}`);
  
  res.json({
    success: true,
    message: `Notifications sent to ${caregivers.length} caregiver(s)`,
    data: {
      patient_id: patientId,
      patient_name: patientName,
      risk_level: riskData.risk_level,
      risk_percentage: riskData.risk_percentage,
      caregivers_notified: caregivers.length,
      notifications_sent: successCount,
      notifications_failed: notificationResults.length - successCount,
      results: notificationResults
    }
  });
}));

module.exports = router;