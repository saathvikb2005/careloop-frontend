/**
 * Data Validation Utilities for Backend-Frontend Consistency
 * 
 * This file contains utilities to validate data structures and ensure
 * consistency between frontend camelCase and backend snake_case fields.
 */

/**
 * Backend schema field mappings for validation
 */
export const BACKEND_FIELD_MAPPINGS = {
  // User/Patient fields
  first_name: 'firstName',
  last_name: 'lastName', 
  date_of_birth: 'dateOfBirth',
  blood_type: 'bloodType',
  
  // Vitals fields
  heart_rate: 'heartRate',
  blood_sugar: 'bloodSugar',
  
  // Common ID fields
  user_id: 'userId', // Note: patientId should map to user_id in backend
  
  // Alert fields
  alert_type: 'alertType',
  vital_type: 'vitalType',
  vital_value: 'vitalValue',
  threshold_value: 'thresholdValue',
  
  // Medical fields
  prescribing_doctor: 'prescribingDoctor',
  time_of_day: 'timeOfDay',
  start_date: 'startDate',
  end_date: 'endDate',
  side_effects: 'sideEffects',
  pills_per_bottle: 'pillsPerBottle',
  refill_reminder_days: 'refillReminderDays',
  
  // Emergency fields
  emergency_contact: 'emergencyContact',
  is_primary: 'isPrimary'
};

/**
 * Validate that required user ID is present
 * @param {Object} data - Data object to validate
 * @param {string} context - Context where validation is happening
 * @returns {string|null} - User ID if valid, null if not found
 */
export const validateUserId = (data, context = 'unknown') => {
  const userId = data.user_id || data.userId || data.patientId || data.id;
  
  if (!userId) {
    console.error(`❌ [${context}] Missing required user ID. Data:`, data);
    return null;
  }
  
  // Check if it looks like a UUID (basic validation)
  if (typeof userId === 'string' && userId.includes('-') && userId.length === 36) {
    return userId;
  }
  
  // Check for hardcoded test IDs that should be removed
  const testIds = ['patient_001', 'demo_patient', 'unknown'];
  if (testIds.includes(userId)) {
    console.warn(`⚠️ [${context}] Found test/hardcoded ID: ${userId}. This should be replaced with actual user ID.`);
    return null;
  }
  
  // If it's not a UUID, it might be a legacy ID - log warning but allow
  console.warn(`⚠️ [${context}] User ID doesn't look like UUID: ${userId}`);
  return userId;
};

/**
 * Convert frontend camelCase object to backend snake_case
 * @param {Object} data - Frontend data object
 * @returns {Object} - Backend compatible data object
 */
export const convertToBackend = (data) => {
  if (!data || typeof data !== 'object') {
    return data;
  }
  
  const converted = { ...data };
  
  Object.entries(BACKEND_FIELD_MAPPINGS).forEach(([backendField, frontendField]) => {
    if (data[frontendField] !== undefined) {
      converted[backendField] = data[frontendField];
      // Keep frontend field for compatibility during transition
    }
  });
  
  return converted;
};

/**
 * Convert backend snake_case object to frontend camelCase
 * @param {Object} data - Backend data object
 * @returns {Object} - Frontend compatible data object
 */
export const convertToFrontend = (data) => {
  if (!data || typeof data !== 'object') {
    return data;
  }
  
  const converted = { ...data };
  
  Object.entries(BACKEND_FIELD_MAPPINGS).forEach(([backendField, frontendField]) => {
    if (data[backendField] !== undefined) {
      converted[frontendField] = data[backendField];
      // Keep backend field for debugging
    }
  });
  
  return converted;
};

/**
 * Validate vitals data structure
 * @param {Object} vitals - Vitals data object
 * @param {string} source - Source of the validation (e.g., 'AddVitals', 'EmergencyMode')
 * @returns {Object} - Validation result with valid data and errors
 */
export const validateVitalsData = (vitals, source = 'unknown') => {
  const errors = [];
  const warnings = [];
  
  if (!vitals || typeof vitals !== 'object') {
    errors.push('Vitals data must be an object');
    return { valid: false, errors, warnings, data: null };
  }
  
  // Check for required fields (at least one vital sign)
  const vitalFields = ['systolic', 'diastolic', 'heart_rate', 'heartRate', 'spo2', 'blood_sugar', 'bloodSugar', 'temperature', 'weight'];
  const hasVitalData = vitalFields.some(field => vitals[field] !== undefined && vitals[field] !== null && vitals[field] !== '');
  
  if (!hasVitalData) {
    errors.push('At least one vital sign measurement is required');
  }
  
  // Check field consistency
  if (vitals.heartRate && !vitals.heart_rate) {
    warnings.push('Frontend heartRate field found but no backend heart_rate field');
  }
  
  if (vitals.bloodSugar && !vitals.blood_sugar) {
    warnings.push('Frontend bloodSugar field found but no backend blood_sugar field');
  }
  
  // Validate user ID
  const userId = validateUserId(vitals, `validateVitalsData[${source}]`);
  if (!userId) {
    errors.push('Valid user ID is required for vitals submission');
  }
  
  // Convert to backend format
  const backendData = convertToBackend(vitals);
  
  if (warnings.length > 0) {
    console.warn(`⚠️ [${source}] Vitals validation warnings:`, warnings);
  }
  
  return {
    valid: errors.length === 0,
    errors,
    warnings,
    data: backendData,
    userId
  };
};

/**
 * Validate emergency data structure  
 * @param {Object} emergencyData - Emergency data object
 * @param {string} source - Source of the validation
 * @returns {Object} - Validation result
 */
export const validateEmergencyData = (emergencyData, source = 'unknown') => {
  const errors = [];
  const warnings = [];
  
  if (!emergencyData || typeof emergencyData !== 'object') {
    errors.push('Emergency data must be an object');
    return { valid: false, errors, warnings, data: null };
  }
  
  // Validate user ID
  const userId = validateUserId(emergencyData, `validateEmergencyData[${source}]`);
  if (!userId) {
    errors.push('Valid user ID is required for emergency operations');
  }
  
  // Check for required emergency fields
  if (!emergencyData.urgency && !emergencyData.severity) {
    warnings.push('Emergency urgency/severity level not specified');
  }
  
  if (!emergencyData.location && !emergencyData.patientLocation) {
    warnings.push('Patient location not available for emergency response');
  }
  
  const backendData = convertToBackend(emergencyData);
  
  return {
    valid: errors.length === 0,
    errors,
    warnings,
    data: backendData,
    userId
  };
};

/**
 * Log data consistency issues for debugging
 * @param {string} context - Where the issue was found
 * @param {Object} data - The problematic data
 * @param {string} issue - Description of the issue
 */
export const logDataInconsistency = (context, data, issue) => {
  console.group(`🔍 Data Consistency Issue [${context}]`);
  console.error('Issue:', issue);
  console.table(data);
  console.trace('Stack trace:');
  console.groupEnd();
};

/**
 * Development helper to check for common consistency issues
 * Only runs in development mode
 */
export const developmentConsistencyCheck = () => {
  if (import.meta.env.PROD) {
    return; // Skip in production
  }
  
  // Check localStorage for inconsistent data
  const checkStorageItem = (key, expectedFields) => {
    try {
      const item = localStorage.getItem(key);
      if (item) {
        const data = JSON.parse(item);
        const missingFields = expectedFields.filter(field => !(field in data));
        if (missingFields.length > 0) {
          console.warn(`🔍 [${key}] Missing expected fields:`, missingFields);
        }
      }
    } catch (error) {
      console.error(`🔍 [${key}] Error parsing stored data:`, error);
    }
  };
  
  // Check common storage items
  checkStorageItem('healthease_user', ['id', 'email', 'role']);
  checkStorageItem('healthease_patient', ['id', 'first_name', 'last_name']);
  checkStorageItem('healthease_vitals', ['systolic', 'diastolic']);
  
  console.log('🔍 Development consistency check completed');
};