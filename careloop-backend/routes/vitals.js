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

/**
 * @route GET /api/vitals/trends
 * @desc Get vitals trends and analytics
 * @access Private
 */
router.get('/trends', [
  query('period').optional().isIn(['24h', '7d', '30d', '90d', '1y']).withMessage('Invalid period'),
  query('metric').optional().isIn(['heart_rate', 'blood_pressure', 'blood_sugar', 'temperature', 'oxygen_saturation', 'weight']),
  query('patient_id').optional().isString()
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { period = '30d', metric, patient_id } = req.query;
  const { user_id, role } = req.user;
  
  let targetPatientId = user_id;
  
  // Handle caregiver access to patient data
  if (patient_id && patient_id !== user_id) {
    if (role !== 'caregiver' && role !== 'doctor') {
      throw new AppError('Access denied', 403, 'ACCESS_DENIED');
    }
    
    // For caregivers, verify permissions
    if (role === 'caregiver') {
      const CaregiverPatient = require('../models/CaregiverPatient');
      const relationship = await CaregiverPatient.findOne({
        caregiver_id: user_id,
        patient_id: patient_id,
        status: 'active'
      });
      
      if (!relationship || !relationship.permissions.view_vitals) {
        throw new AppError('Access denied. You do not have permission to view this patient\'s vitals', 403, 'PERMISSION_DENIED');
      }
    }
    
    targetPatientId = patient_id;
  }
  
  // Calculate date range
  const periodDays = {
    '24h': 1,
    '7d': 7,
    '30d': 30,
    '90d': 90,
    '1y': 365
  };
  
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - periodDays[period]);
  
  // Build aggregation pipeline
  const matchStage = {
    user_id: targetPatientId,
    recorded_at: { $gte: startDate }
  };
  
  let pipeline = [{ $match: matchStage }];
  
  if (metric) {
    // Specific metric analysis
    pipeline.push(
      {
        $addFields: {
          metric_value: `$${metric}.value`,
          metric_unit: `$${metric}.unit`
        }
      },
      {
        $match: {
          metric_value: { $exists: true, $ne: null }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: period === '24h' ? '%Y-%m-%d %H:00:00' : 
                      period === '7d' ? '%Y-%m-%d' :
                      period === '30d' ? '%Y-%m-%d' : '%Y-%m-%d',
              date: '$recorded_at'
            }
          },
          avg_value: { $avg: '$metric_value' },
          min_value: { $min: '$metric_value' },
          max_value: { $max: '$metric_value' },
          count: { $sum: 1 },
          latest_unit: { $last: '$metric_unit' }
        }
      },
      { $sort: { _id: 1 } }
    );
  } else {
    // Overall vitals summary
    pipeline.push(
      {
        $group: {
          _id: {
            $dateToString: {
              format: period === '24h' ? '%Y-%m-%d %H:00:00' : 
                      period === '7d' ? '%Y-%m-%d' :
                      '%Y-%m-%d',
              date: '$recorded_at'
            }
          },
          heart_rate: { 
            $push: { 
              $cond: [
                { $ne: ['$heart_rate.value', null] },
                '$heart_rate.value',
                '$$REMOVE'
              ]
            }
          },
          systolic_bp: {
            $push: { 
              $cond: [
                { $ne: ['$blood_pressure.systolic', null] },
                '$blood_pressure.systolic',
                '$$REMOVE'
              ]
            }
          },
          diastolic_bp: {
            $push: { 
              $cond: [
                { $ne: ['$blood_pressure.diastolic', null] },
                '$blood_pressure.diastolic',
                '$$REMOVE'
              ]
            }
          },
          blood_sugar: {
            $push: { 
              $cond: [
                { $ne: ['$blood_sugar.value', null] },
                '$blood_sugar.value',
                '$$REMOVE'
              ]
            }
          },
          temperature: {
            $push: { 
              $cond: [
                { $ne: ['$temperature.value', null] },
                '$temperature.value',
                '$$REMOVE'
              ]
            }
          },
          oxygen_saturation: {
            $push: { 
              $cond: [
                { $ne: ['$oxygen_saturation.value', null] },
                '$oxygen_saturation.value',
                '$$REMOVE'
              ]
            }
          },
          weight: {
            $push: { 
              $cond: [
                { $ne: ['$weight.value', null] },
                '$weight.value',
                '$$REMOVE'
              ]
            }
          },
          count: { $sum: 1 }
        }
      },
      {
        $addFields: {
          heart_rate_avg: { $avg: '$heart_rate' },
          systolic_bp_avg: { $avg: '$systolic_bp' },
          diastolic_bp_avg: { $avg: '$diastolic_bp' },
          blood_sugar_avg: { $avg: '$blood_sugar' },
          temperature_avg: { $avg: '$temperature' },
          oxygen_saturation_avg: { $avg: '$oxygen_saturation' },
          weight_avg: { $avg: '$weight' }
        }
      },
      { $sort: { _id: 1 } }
    );
  }
  
  const trends = await Vitals.aggregate(pipeline);
  
  // Get overall statistics
  const statsMatch = { ...matchStage };
  const overallStats = await Vitals.aggregate([
    { $match: statsMatch },
    {
      $group: {
        _id: null,
        total_records: { $sum: 1 },
        avg_heart_rate: { $avg: '$heart_rate.value' },
        avg_systolic: { $avg: '$blood_pressure.systolic' },
        avg_diastolic: { $avg: '$blood_pressure.diastolic' },
        avg_blood_sugar: { $avg: '$blood_sugar.value' },
        avg_temperature: { $avg: '$temperature.value' },
        avg_oxygen_saturation: { $avg: '$oxygen_saturation.value' },
        avg_weight: { $avg: '$weight.value' },
        critical_count: {
          $sum: { $cond: ['$flags.critical', 1, 0] }
        },
        warning_count: {
          $sum: { $cond: ['$flags.warning', 1, 0] }
        }
      }
    }
  ]);
  
  res.json({
    success: true,
    message: 'Vitals trends retrieved successfully',
    data: {
      trends: trends,
      period: period,
      metric: metric || 'all',
      statistics: overallStats[0] || {},
      date_range: {
        start: startDate.toISOString(),
        end: new Date().toISOString()
      }
    }
  });
}));

/**
 * @route GET /api/vitals/analytics
 * @desc Get comprehensive vitals analytics and risk assessment
 * @access Private
 */
router.get('/analytics', [
  query('patient_id').optional().isString()
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { patient_id } = req.query;
  const { user_id, role } = req.user;
  
  let targetPatientId = user_id;
  
  // Handle caregiver access
  if (patient_id && patient_id !== user_id) {
    if (role !== 'caregiver' && role !== 'doctor') {
      throw new AppError('Access denied', 403, 'ACCESS_DENIED');
    }
    
    if (role === 'caregiver') {
      const CaregiverPatient = require('../models/CaregiverPatient');
      const relationship = await CaregiverPatient.findOne({
        caregiver_id: user_id,
        patient_id: patient_id,
        status: 'active'
      });
      
      if (!relationship || !relationship.permissions.view_vitals) {
        throw new AppError('Permission denied', 403, 'PERMISSION_DENIED');
      }
    }
    
    targetPatientId = patient_id;
  }
  
  const now = new Date();
  const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  // Get comprehensive analytics
  const [
    recentVitals,
    riskAnalytics,
    trendAnalytics,
    complianceMetrics,
    alertsHistory
  ] = await Promise.all([
    // Recent vitals summary
    Vitals.findOne({ user_id: targetPatientId }).sort({ recorded_at: -1 }),
    
    // Risk assessment
    Vitals.aggregate([
      { $match: { user_id: targetPatientId, recorded_at: { $gte: last30Days } } },
      {
        $group: {
          _id: null,
          critical_readings: { $sum: { $cond: ['$flags.critical', 1, 0] } },
          warning_readings: { $sum: { $cond: ['$flags.warning', 1, 0] } },
          total_readings: { $sum: 1 },
          avg_heart_rate: { $avg: '$heart_rate.value' },
          max_systolic: { $max: '$blood_pressure.systolic' },
          min_diastolic: { $min: '$blood_pressure.diastolic' },
          max_blood_sugar: { $max: '$blood_sugar.value' },
          abnormal_temp_count: {
            $sum: {
              $cond: [
                {
                  $or: [
                    { $gt: ['$temperature.value', 38] },
                    { $lt: ['$temperature.value', 36] }
                  ]
                },
                1, 0
              ]
            }
          }
        }
      }
    ]),
    
    // 7-day vs 30-day trend comparison
    Promise.all([
      Vitals.aggregate([
        { $match: { user_id: targetPatientId, recorded_at: { $gte: last7Days } } },
        {
          $group: {
            _id: null,
            avg_heart_rate: { $avg: '$heart_rate.value' },
            avg_systolic: { $avg: '$blood_pressure.systolic' },
            avg_diastolic: { $avg: '$blood_pressure.diastolic' }
          }
        }
      ]),
      Vitals.aggregate([
        { $match: { user_id: targetPatientId, recorded_at: { $gte: last30Days } } },
        {
          $group: {
            _id: null,
            avg_heart_rate: { $avg: '$heart_rate.value' },
            avg_systolic: { $avg: '$blood_pressure.systolic' },
            avg_diastolic: { $avg: '$blood_pressure.diastolic' }
          }
        }
      ])
    ]),
    
    // Compliance metrics (frequency of readings)
    Vitals.aggregate([
      { $match: { user_id: targetPatientId, recorded_at: { $gte: last30Days } } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$recorded_at' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]),
    
    // Related alerts
    Alert.find({ 
      patient_id: targetPatientId,
      alert_type: { $in: ['vitals_critical', 'vitals_warning', 'heart_rate_alert', 'bp_alert'] },
      created_at: { $gte: last30Days }
    }).sort({ created_at: -1 }).limit(10)
  ]);
  
  // Calculate risk score
  const riskData = riskAnalytics[0] || {};
  let riskScore = 0;
  let riskLevel = 'low';
  
  if (riskData.total_readings > 0) {
    const criticalRate = riskData.critical_readings / riskData.total_readings;
    const warningRate = riskData.warning_readings / riskData.total_readings;
    
    riskScore = (criticalRate * 60) + (warningRate * 30);
    
    if (riskScore >= 40) {
      riskLevel = 'critical';
    } else if (riskScore >= 20) {
      riskLevel = 'high';
    } else if (riskScore >= 10) {
      riskLevel = 'medium';
    }
  }
  
  // Calculate compliance rate
  const daysWithReadings = complianceMetrics.length;
  const complianceRate = (daysWithReadings / 30) * 100;
  
  res.json({
    success: true,
    message: 'Vitals analytics retrieved successfully',
    data: {
      risk_assessment: {
        risk_level: riskLevel,
        risk_score: Math.round(riskScore),
        critical_readings: riskData.critical_readings || 0,
        warning_readings: riskData.warning_readings || 0,
        total_readings: riskData.total_readings || 0,
        abnormal_temperature_count: riskData.abnormal_temp_count || 0
      },
      recent_vitals: recentVitals,
      trends: {
        last_7_days: trendAnalytics[0][0] || {},
        last_30_days: trendAnalytics[1][0] || {}
      },
      compliance: {
        rate: Math.round(complianceRate),
        days_with_readings: daysWithReadings,
        target_days: 30,
        daily_readings: complianceMetrics
      },
      related_alerts: alertsHistory,
      analysis_period: {
        start: last30Days.toISOString(),
        end: now.toISOString()
      }
    }
  });
}));

/**
 * @route POST /api/vitals/bulk
 * @desc Add multiple vitals records (for device sync)
 * @access Private
 */
router.post('/bulk', [
  body('vitals').isArray({ min: 1 }).withMessage('Vitals must be a non-empty array'),
  body('vitals.*.source').isIn(['fitbit', 'apple_health', 'google_fit', 'hospital_device', 'home_device', 'smartwatch']),
  body('vitals.*.recorded_at').isISO8601().withMessage('Each record must have a valid recorded_at date')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { vitals } = req.body;
  const { user_id } = req.user;
  
  const user = await User.findByUserId(user_id);
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }
  
  // Process vitals in batch
  const processedVitals = vitals.map(vitalData => ({
    ...vitalData,
    user_id: user_id,
    patient_id: user._id,
    entered_by: {
      user_id: user_id,
      name: `${user.first_name} ${user.last_name}`,
      role: user.role,
      entry_method: 'automatic'
    }
  }));
  
  const savedVitals = await Vitals.insertMany(processedVitals);
  
  // Check for any critical values and create alerts
  let alertsCreated = 0;
  for (const vital of savedVitals) {
    if (vital.flags.critical) {
      await Alert.create({
        alert_id: `vitals_${vital.vitals_id}_${Date.now()}`,
        patient_id: user_id,
        alert_type: 'vitals_critical',
        severity: 'critical',
        message: `Critical vitals detected: ${vital.source} reading`,
        vitals_data: vital.toObject(),
        status: 'active'
      });
      alertsCreated++;
    }
  }
  
  logger.info(`Bulk vitals import: ${savedVitals.length} records, ${alertsCreated} alerts created for user ${user_id}`);
  
  res.status(201).json({
    success: true,
    message: `${savedVitals.length} vitals records imported successfully`,
    data: {
      imported_count: savedVitals.length,
      alerts_created: alertsCreated,
      vitals: savedVitals
    }
  });
}));

module.exports = router;