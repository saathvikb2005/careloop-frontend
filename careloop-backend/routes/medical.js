const express = require('express');
const { body, param, query } = require('express-validator');

const MedicalHistory = require('../models/MedicalHistory');
const User = require('../models/User');
const CaregiverPatient = require('../models/CaregiverPatient');
const { asyncHandler, AppError, handleValidationErrors } = require('../middleware/errorHandler');
const logger = require('../config/logger');

const router = express.Router();

/**
 * @route GET /api/medical/history
 * @desc Get medical history
 * @access Private
 */
router.get('/history', [
  query('record_type').optional().isIn(['diagnosis', 'procedure', 'medication', 'lab_result', 'imaging', 'vaccination', 'surgery', 'allergy', 'hospitalization', 'other']),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('offset').optional().isInt({ min: 0 }).withMessage('Offset must be 0 or greater'),
  query('patient_id').optional().isString()
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { record_type, limit = 20, offset = 0, patient_id } = req.query;
  const { user_id, role } = req.user;

  let targetPatientId = user_id;
  
  // If requesting another patient's medical history, verify caregiver permissions
  if (patient_id && patient_id !== user_id) {
    if (role !== 'caregiver' && role !== 'doctor') {
      throw new AppError('Access denied. Only caregivers and doctors can view other patients\' medical history', 403, 'ACCESS_DENIED');
    }
    
    // For caregivers, check if they have permission
    if (role === 'caregiver') {
      const relationship = await CaregiverPatient.findOne({
        caregiver_id: user_id,
        patient_id: patient_id,
        status: 'active'
      });
      
      if (!relationship || !relationship.permissions.view_medical_history) {
        throw new AppError('Access denied. You do not have permission to view this patient\'s medical history', 403, 'PERMISSION_DENIED');
      }
    }
    
    targetPatientId = patient_id;
  }

  let query = { patient_id: targetPatientId };
  if (record_type) query.record_type = record_type;

  const records = await MedicalHistory.find(query)
    .sort({ date_recorded: -1 })
    .limit(parseInt(limit))
    .skip(parseInt(offset));

  const totalCount = await MedicalHistory.countDocuments(query);

  res.json({
    success: true,
    message: 'Medical history retrieved successfully',
    data: { 
      medical_history: records,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total_count: totalCount,
        has_more: (parseInt(offset) + records.length) < totalCount
      }
    }
  });
}));

/**
 * @route POST /api/medical/history
 * @desc Add new medical record
 * @access Private
 */
router.post('/history', [
  body('record_type')
    .isIn(['diagnosis', 'procedure', 'medication', 'lab_result', 'imaging', 'vaccination', 'surgery', 'allergy', 'hospitalization', 'other'])
    .withMessage('Please provide a valid record type'),
  body('description')
    .trim()
    .isLength({ min: 5, max: 1000 })
    .withMessage('Description must be between 5 and 1000 characters'),
  body('date_recorded')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date'),
  body('provider_name')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Provider name must be less than 200 characters'),
  body('codes.icd10')
    .optional()
    .isString()
    .withMessage('ICD-10 code must be a string'),
  body('codes.snomed_ct')
    .optional()
    .isString()
    .withMessage('SNOMED CT code must be a string'),
  body('severity')
    .optional()
    .isIn(['mild', 'moderate', 'severe', 'critical'])
    .withMessage('Severity must be mild, moderate, severe, or critical'),
  body('patient_id')
    .optional()
    .isString()
    .withMessage('Patient ID must be a string')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { user_id, role } = req.user;
  const {
    record_type,
    description,
    date_recorded,
    provider_name,
    codes,
    severity,
    lab_values,
    medications,
    notes,
    attachments,
    patient_id
  } = req.body;

  let targetPatientId = user_id;
  
  // If adding record for another patient, verify permissions
  if (patient_id && patient_id !== user_id) {
    if (role !== 'doctor' && role !== 'caregiver') {
      throw new AppError('Access denied. Only doctors and caregivers can add medical records for other patients', 403, 'ACCESS_DENIED');
    }
    
    // For caregivers, they can only add records if they have permission
    if (role === 'caregiver') {
      const relationship = await CaregiverPatient.findOne({
        caregiver_id: user_id,
        patient_id: patient_id,
        status: 'active'
      });
      
      if (!relationship || !relationship.permissions.view_medical_history) {
        throw new AppError('Access denied. You do not have permission to add medical records for this patient', 403, 'PERMISSION_DENIED');
      }
    }
    
    targetPatientId = patient_id;
  }

  // Create medical record
  const medicalRecord = new MedicalHistory({
    patient_id: targetPatientId,
    record_type,
    description,
    date_recorded: date_recorded ? new Date(date_recorded) : new Date(),
    provider_name,
    codes: codes || {},
    severity,
    lab_values: lab_values || {},
    medications: medications || [],
    notes,
    attachments: attachments || [],
    added_by: user_id
  });

  await medicalRecord.save();

  logger.info(`Medical record added for patient ${targetPatientId} by user ${user_id}`);

  res.status(201).json({
    success: true,
    message: 'Medical record added successfully',
    data: {
      medical_record: medicalRecord
    }
  });
}));

/**
 * @route GET /api/medical/history/:recordId
 * @desc Get specific medical record
 * @access Private
 */
router.get('/history/:recordId', [
  param('recordId').isMongoId().withMessage('Invalid record ID')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { recordId } = req.params;
  const { user_id, role } = req.user;

  const record = await MedicalHistory.findById(recordId);
  
  if (!record) {
    throw new AppError('Medical record not found', 404, 'RECORD_NOT_FOUND');
  }

  // Check if user has access to this record
  if (record.patient_id !== user_id) {
    if (role !== 'doctor' && role !== 'caregiver') {
      throw new AppError('Access denied', 403, 'ACCESS_DENIED');
    }
    
    if (role === 'caregiver') {
      const relationship = await CaregiverPatient.findOne({
        caregiver_id: user_id,
        patient_id: record.patient_id,
        status: 'active'
      });
      
      if (!relationship || !relationship.permissions.view_medical_history) {
        throw new AppError('Access denied. You do not have permission to view this patient\'s medical records', 403, 'PERMISSION_DENIED');
      }
    }
  }

  res.json({
    success: true,
    message: 'Medical record retrieved successfully',
    data: {
      medical_record: record
    }
  });
}));

/**
 * @route PUT /api/medical/history/:recordId
 * @desc Update medical record
 * @access Private
 */
router.put('/history/:recordId', [
  param('recordId').isMongoId().withMessage('Invalid record ID'),
  body('record_type')
    .optional()
    .isIn(['diagnosis', 'procedure', 'medication', 'lab_result', 'imaging', 'vaccination', 'surgery', 'allergy', 'hospitalization', 'other']),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 5, max: 1000 }),
  body('date_recorded')
    .optional()
    .isISO8601(),
  body('provider_name')
    .optional()
    .trim()
    .isLength({ max: 200 }),
  body('severity')
    .optional()
    .isIn(['mild', 'moderate', 'severe', 'critical'])
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { recordId } = req.params;
  const { user_id, role } = req.user;
  
  const record = await MedicalHistory.findById(recordId);
  
  if (!record) {
    throw new AppError('Medical record not found', 404, 'RECORD_NOT_FOUND');
  }

  // Check if user has permission to update this record
  if (record.patient_id !== user_id && record.added_by !== user_id) {
    if (role !== 'doctor') {
      throw new AppError('Access denied. Only the patient, original creator, or doctors can update medical records', 403, 'ACCESS_DENIED');
    }
  }

  // Update allowed fields
  const allowedFields = [
    'record_type', 'description', 'date_recorded', 'provider_name',
    'codes', 'severity', 'lab_values', 'medications', 'notes', 'attachments'
  ];

  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      if (field === 'date_recorded' && req.body[field]) {
        record[field] = new Date(req.body[field]);
      } else {
        record[field] = req.body[field];
      }
    }
  });

  // Update modified info
  record.last_modified_by = user_id;
  record.last_modified_at = new Date();

  await record.save();

  logger.info(`Medical record ${recordId} updated by user ${user_id}`);

  res.json({
    success: true,
    message: 'Medical record updated successfully',
    data: {
      medical_record: record
    }
  });
}));

/**
 * @route DELETE /api/medical/history/:recordId
 * @desc Delete medical record
 * @access Private
 */
router.delete('/history/:recordId', [
  param('recordId').isMongoId().withMessage('Invalid record ID')
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { recordId } = req.params;
  const { user_id, role } = req.user;
  
  const record = await MedicalHistory.findById(recordId);
  
  if (!record) {
    throw new AppError('Medical record not found', 404, 'RECORD_NOT_FOUND');
  }

  // Check if user has permission to delete this record
  if (record.patient_id !== user_id && record.added_by !== user_id) {
    if (role !== 'doctor') {
      throw new AppError('Access denied. Only the patient, original creator, or doctors can delete medical records', 403, 'ACCESS_DENIED');
    }
  }

  await MedicalHistory.findByIdAndDelete(recordId);

  logger.info(`Medical record ${recordId} deleted by user ${user_id}`);

  res.json({
    success: true,
    message: 'Medical record deleted successfully'
  });
}));

/**
 * @route GET /api/medical/summary
 * @desc Get medical summary for a patient
 * @access Private
 */
router.get('/summary', [
  query('patient_id').optional().isString()
], handleValidationErrors, asyncHandler(async (req, res) => {
  const { patient_id } = req.query;
  const { user_id, role } = req.user;

  let targetPatientId = user_id;
  
  // If requesting another patient's summary, verify permissions
  if (patient_id && patient_id !== user_id) {
    if (role !== 'caregiver' && role !== 'doctor') {
      throw new AppError('Access denied', 403, 'ACCESS_DENIED');
    }
    
    if (role === 'caregiver') {
      const relationship = await CaregiverPatient.findOne({
        caregiver_id: user_id,
        patient_id: patient_id,
        status: 'active'
      });
      
      if (!relationship || !relationship.permissions.view_medical_history) {
        throw new AppError('Access denied. You do not have permission to view this patient\'s medical summary', 403, 'PERMISSION_DENIED');
      }
    }
    
    targetPatientId = patient_id;
  }

  // Get summary data
  const [
    totalRecords,
    diagnosisCount,
    medicationCount,
    allergyCount,
    recentRecords,
    chronicConditions,
    currentMedications
  ] = await Promise.all([
    MedicalHistory.countDocuments({ patient_id: targetPatientId }),
    MedicalHistory.countDocuments({ patient_id: targetPatientId, record_type: 'diagnosis' }),
    MedicalHistory.countDocuments({ patient_id: targetPatientId, record_type: 'medication' }),
    MedicalHistory.countDocuments({ patient_id: targetPatientId, record_type: 'allergy' }),
    MedicalHistory.find({ patient_id: targetPatientId })
      .sort({ date_recorded: -1 })
      .limit(5),
    MedicalHistory.find({ 
      patient_id: targetPatientId, 
      record_type: 'diagnosis',
      severity: { $in: ['moderate', 'severe', 'critical'] }
    }).sort({ date_recorded: -1 }),
    MedicalHistory.find({ 
      patient_id: targetPatientId, 
      record_type: 'medication' 
    }).sort({ date_recorded: -1 }).limit(10)
  ]);

  res.json({
    success: true,
    message: 'Medical summary retrieved successfully',
    data: {
      summary: {
        total_records: totalRecords,
        record_counts: {
          diagnoses: diagnosisCount,
          medications: medicationCount,
          allergies: allergyCount
        },
        recent_records: recentRecords,
        chronic_conditions: chronicConditions,
        current_medications: currentMedications
      }
    }
  });
}));

module.exports = router;