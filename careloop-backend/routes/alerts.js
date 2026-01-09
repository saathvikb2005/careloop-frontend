const express = require('express');
const { body, param, query } = require('express-validator');

const Alert = require('../models/Alert');
const { handleValidationErrors, asyncHandler, AppError } = require('../middleware/errorHandler');

const router = express.Router();

/**
 * @route GET /api/alerts
 * @desc Get user alerts
 * @access Private
 */
router.get('/', asyncHandler(async (req, res) => {
  const { 
    status, 
    severity, 
    alert_type, 
    limit = 20, 
    offset = 0 
  } = req.query;

  let query = { user_id: req.user.user_id };
  
  if (status) query.status = status;
  if (severity) query.severity = severity;
  if (alert_type) query.alert_type = alert_type;

  const alerts = await Alert.find(query)
    .sort({ created_at: -1 })
    .limit(parseInt(limit))
    .skip(parseInt(offset));

  const total = await Alert.countDocuments(query);

  res.json({
    success: true,
    data: {
      alerts: alerts.map(alert => ({
        alert_id: alert.alert_id,
        alert_type: alert.alert_type,
        severity: alert.severity,
        title: alert.title,
        message: alert.message,
        status: alert.status,
        created_at: alert.createdAt,
        urgency_score: alert.urgency_score,
        time_since_created: alert.time_since_created
      })),
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        has_more: offset + alerts.length < total
      }
    }
  });
}));

/**
 * @route PUT /api/alerts/:alert_id/acknowledge
 * @desc Acknowledge alert
 * @access Private
 */
router.put('/:alert_id/acknowledge', [
  param('alert_id').notEmpty(),
  body('note').optional().isString()
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { alert_id } = req.params;
  const { note } = req.body;

  const alert = await Alert.findOne({ 
    alert_id, 
    user_id: req.user.user_id 
  });
  
  if (!alert) {
    throw new AppError('Alert not found', 404, 'ALERT_NOT_FOUND');
  }

  await alert.acknowledge({
    user_id: req.user.user_id,
    name: `${req.user.first_name} ${req.user.last_name}`,
    role: req.user.role
  }, note);

  res.json({
    success: true,
    message: 'Alert acknowledged',
    data: { alert }
  });
}));

module.exports = router;