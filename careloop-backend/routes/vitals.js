const express = require('express');
const { body, param, query } = require('express-validator');

const Vitals = require('../models/Vitals');
const Alert = require('../models/Alert');
const User = require('../models/User');
const { handleValidationErrors, asyncHandler, AppError } = require('../middleware/errorHandler');
const logger = require('../config/logger');

const router = express.Router();

/**
 * @route POST /api/vitals
 * @desc Add new vitals record
 * @access Private
 */
router.post('/', [
  body('heart_rate.value').optional().isNumeric().withMessage('Heart rate must be a number'),
  body('blood_pressure.systolic').optional().isNumeric().withMessage('Systolic pressure must be a number'),
  body('blood_pressure.diastolic').optional().isNumeric().withMessage('Diastolic pressure must be a number'),
  body('blood_sugar.value').optional().isNumeric().withMessage('Blood sugar must be a number'),
  body('temperature.value').optional().isNumeric().withMessage('Temperature must be a number'),
  body('oxygen_saturation.value').optional().isNumeric().withMessage('Oxygen saturation must be a number'),
  body('weight.value').optional().isNumeric().withMessage('Weight must be a number'),
  body('source').isIn(['fitbit', 'manual_entry', 'apple_health', 'google_fit', 'hospital_device', 'home_device', 'smartwatch', 'blood_pressure_monitor', 'glucose_meter', 'thermometer', 'pulse_oximeter', 'scale']).withMessage('Invalid source'),
  body('recorded_at').optional().isISO8601().withMessage('Invalid date format')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const user = await User.findByUserId(req.user.user_id);
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  // Create vitals record
  const vitals = new Vitals({
    ...req.body,
    user_id: req.user.user_id,
    patient_id: user._id,
    entered_by: {
      user_id: req.user.user_id,
      name: `${req.user.first_name} ${req.user.last_name}`,
      role: req.user.role,
      entry_method: req.body.source === 'manual_entry' ? 'manual' : 'automatic'
    }
  });

  await vitals.save();

  // Create alerts for critical values
  if (vitals.flags.critical) {
    const alert = new Alert({
      user_id: req.user.user_id,
      patient_id: user._id,
      alert_type: 'vital_abnormal',
      severity: 'critical',
      title: 'Critical Vital Signs Detected',
      message: `Critical vital signs recorded: ${Object.entries(vitals.vital_summary).map(([key, value]) => `${key}: ${value}`).join(', ')}`,
      vitals_data: {
        heart_rate: vitals.heart_rate?.value,
        systolic_pressure: vitals.blood_pressure?.systolic,
        diastolic_pressure: vitals.blood_pressure?.diastolic,
        blood_sugar: vitals.blood_sugar?.value,
        temperature: vitals.temperature?.value,
        oxygen_saturation: vitals.oxygen_saturation?.value,
        recorded_at: vitals.recorded_at,
        source: vitals.source
      },
      source: vitals.source,
      priority: 9
    });

    await alert.save();
    await vitals.addAlert(alert._id);

    logger.warn(`Critical vitals detected for user ${req.user.user_id}: ${vitals.vital_summary}`);
  }

  res.status(201).json({
    success: true,
    message: 'Vitals recorded successfully',
    data: {
      vitals: vitals,
      alerts_generated: vitals.flags.critical ? 1 : 0
    }
  });
}));

/**
 * @route GET /api/vitals
 * @desc Get vitals history
 * @access Private
 */
router.get('/', [
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('offset').optional().isInt({ min: 0 }).withMessage('Offset must be >= 0'),
  query('source').optional().isIn(['fitbit', 'manual_entry', 'apple_health', 'google_fit', 'hospital_device', 'home_device', 'smartwatch', 'blood_pressure_monitor', 'glucose_meter', 'thermometer', 'pulse_oximeter', 'scale']),
  query('start_date').optional().isISO8601(),
  query('end_date').optional().isISO8601()
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { 
    limit = 50, 
    offset = 0, 
    source, 
    start_date, 
    end_date,
    abnormal_only 
  } = req.query;

  let query = { user_id: req.user.user_id };
  
  if (source) query.source = source;
  if (abnormal_only === 'true') query['flags.abnormal'] = true;
  
  if (start_date && end_date) {
    query.recorded_at = {
      $gte: new Date(start_date),
      $lte: new Date(end_date)
    };
  }

  const vitals = await Vitals.find(query)
    .sort({ recorded_at: -1 })
    .limit(parseInt(limit))
    .skip(parseInt(offset))
    .populate('generated_alerts', 'alert_id title severity status');

  const total = await Vitals.countDocuments(query);

  res.json({
    success: true,
    data: {
      vitals: vitals,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        has_more: offset + vitals.length < total
      }
    }
  });
}));

/**
 * @route GET /api/vitals/latest
 * @desc Get latest vitals
 * @access Private
 */
router.get('/latest', asyncHandler(async (req, res) => {
  const vitals = await Vitals.findLatest(req.user.user_id, 1);
  
  res.json({
    success: true,
    data: {
      vitals: vitals[0] || null
    }
  });
}));

/**
 * @route GET /api/vitals/summary
 * @desc Get vitals summary with stats
 * @access Private
 */
router.get('/summary', [
  query('days').optional().isInt({ min: 1, max: 365 }).withMessage('Days must be between 1 and 365')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { days = 30 } = req.query;
  
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - parseInt(days));
  
  const vitals = await Vitals.findByDateRange(req.user.user_id, startDate, new Date());
  
  // Calculate statistics
  const stats = {
    total_readings: vitals.length,
    abnormal_readings: vitals.filter(v => v.flags.abnormal).length,
    critical_readings: vitals.filter(v => v.flags.critical).length,
    sources: {},
    averages: {}
  };
  
  // Source breakdown
  vitals.forEach(v => {
    stats.sources[v.source] = (stats.sources[v.source] || 0) + 1;
  });
  
  // Calculate averages
  const hrValues = vitals.filter(v => v.heart_rate?.value).map(v => v.heart_rate.value);
  const sysValues = vitals.filter(v => v.blood_pressure?.systolic).map(v => v.blood_pressure.systolic);
  const diaValues = vitals.filter(v => v.blood_pressure?.diastolic).map(v => v.blood_pressure.diastolic);
  const bsValues = vitals.filter(v => v.blood_sugar?.value).map(v => v.blood_sugar.value);
  
  if (hrValues.length) {
    stats.averages.heart_rate = Math.round(hrValues.reduce((a, b) => a + b, 0) / hrValues.length);
  }
  if (sysValues.length && diaValues.length) {
    stats.averages.blood_pressure = {
      systolic: Math.round(sysValues.reduce((a, b) => a + b, 0) / sysValues.length),
      diastolic: Math.round(diaValues.reduce((a, b) => a + b, 0) / diaValues.length)
    };
  }
  if (bsValues.length) {
    stats.averages.blood_sugar = Math.round(bsValues.reduce((a, b) => a + b, 0) / bsValues.length);
  }
  
  res.json({
    success: true,
    data: {
      period_days: parseInt(days),
      latest_vitals: vitals[0] || null,
      statistics: stats,
      recent_vitals: vitals.slice(0, 10)
    }
  });
}));

/**
 * @route GET /api/vitals/:vitals_id
 * @desc Get specific vitals record
 * @access Private
 */
router.get('/:vitals_id', [
  param('vitals_id').notEmpty().withMessage('Vitals ID is required')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { vitals_id } = req.params;
  
  const vitals = await Vitals.findOne({ 
    vitals_id, 
    user_id: req.user.user_id 
  }).populate('generated_alerts');
  
  if (!vitals) {
    throw new AppError('Vitals record not found', 404, 'VITALS_NOT_FOUND');
  }
  
  res.json({
    success: true,
    data: {
      vitals: vitals
    }
  });
}));

/**
 * @route PUT /api/vitals/:vitals_id
 * @desc Update vitals record
 * @access Private
 */
router.put('/:vitals_id', [
  param('vitals_id').notEmpty().withMessage('Vitals ID is required'),
  body('notes').optional().isString().withMessage('Notes must be a string'),
  body('symptoms').optional().isArray().withMessage('Symptoms must be an array'),
  body('medication_taken').optional().isBoolean().withMessage('Medication taken must be boolean')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { vitals_id } = req.params;
  
  const vitals = await Vitals.findOne({ 
    vitals_id, 
    user_id: req.user.user_id 
  });
  
  if (!vitals) {
    throw new AppError('Vitals record not found', 404, 'VITALS_NOT_FOUND');
  }
  
  // Update allowed fields
  const allowedFields = ['notes', 'symptoms', 'medication_taken'];
  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      vitals[field] = req.body[field];
    }
  });
  
  await vitals.save();
  
  res.json({
    success: true,
    message: 'Vitals updated successfully',
    data: {
      vitals: vitals
    }
  });
}));

/**
 * @route DELETE /api/vitals/:vitals_id
 * @desc Delete vitals record
 * @access Private
 */
router.delete('/:vitals_id', [
  param('vitals_id').notEmpty().withMessage('Vitals ID is required')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { vitals_id } = req.params;
  
  const vitals = await Vitals.findOneAndDelete({ 
    vitals_id, 
    user_id: req.user.user_id 
  });
  
  if (!vitals) {
    throw new AppError('Vitals record not found', 404, 'VITALS_NOT_FOUND');
  }
  
  logger.info(`Vitals record deleted: ${vitals_id} by user ${req.user.user_id}`);
  
  res.json({
    success: true,
    message: 'Vitals record deleted successfully'
  });
}));

module.exports = router;