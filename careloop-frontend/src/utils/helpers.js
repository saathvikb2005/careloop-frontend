import { VITAL_THRESHOLDS, SEVERITY_LEVELS, RISK_WEIGHTS, DISEASE_SPECIALTIES, ALERT_MESSAGES } from './constants';

/**
 * Calculate individual vital sign risk score (0-100)
 * @param {string} vitalType - Type of vital sign
 * @param {number|object} value - Vital sign value
 * @returns {object} - { score, severity, message }
 */
export const calculateVitalRisk = (vitalType, value) => {
  let score = 0;
  let severity = SEVERITY_LEVELS.NORMAL;
  let message = '';
  let details = {};

  switch (vitalType) {
    case 'bloodPressure': {
      const { systolic, diastolic } = value;
      const thresholds = VITAL_THRESHOLDS.bloodPressure;
      
      let systolicScore = 0;
      let diastolicScore = 0;

      // Systolic scoring
      if (systolic >= thresholds.systolic.crisis.min) {
        systolicScore = 100;
        message = ALERT_MESSAGES.bloodPressure.veryHigh;
      } else if (systolic >= thresholds.systolic.stage2.min) {
        systolicScore = 75;
        message = ALERT_MESSAGES.bloodPressure.high;
      } else if (systolic >= thresholds.systolic.stage1.min) {
        systolicScore = 50;
        message = ALERT_MESSAGES.bloodPressure.high;
      } else if (systolic >= thresholds.systolic.elevated.min) {
        systolicScore = 25;
      } else if (systolic < thresholds.systolic.normal.min) {
        systolicScore = 40;
        message = ALERT_MESSAGES.bloodPressure.low;
      }

      // Diastolic scoring
      if (diastolic >= thresholds.diastolic.crisis.min) {
        diastolicScore = 100;
        message = ALERT_MESSAGES.bloodPressure.veryHigh;
      } else if (diastolic >= thresholds.diastolic.stage2.min) {
        diastolicScore = 75;
      } else if (diastolic >= thresholds.diastolic.stage1.min) {
        diastolicScore = 50;
      } else if (diastolic >= thresholds.diastolic.elevated.min) {
        diastolicScore = 25;
      } else if (diastolic < thresholds.diastolic.normal.min) {
        diastolicScore = 40;
        message = ALERT_MESSAGES.bloodPressure.low;
      }

      score = Math.max(systolicScore, diastolicScore);
      details = { systolic, diastolic, systolicScore, diastolicScore };
      break;
    }

    case 'heartRate': {
      const thresholds = VITAL_THRESHOLDS.heartRate;
      
      if (value >= thresholds.high.min) {
        score = 85;
        message = ALERT_MESSAGES.heartRate.veryHigh;
      } else if (value >= thresholds.elevated.min) {
        score = 50;
        message = ALERT_MESSAGES.heartRate.high;
      } else if (value < thresholds.low.max) {
        score = 45;
        message = ALERT_MESSAGES.heartRate.low;
      } else {
        score = 0;
      }
      details = { value };
      break;
    }

    case 'spo2': {
      const thresholds = VITAL_THRESHOLDS.spo2;
      
      if (value < thresholds.severeHypoxemia.max) {
        score = 100;
        message = ALERT_MESSAGES.spo2.veryLow;
      } else if (value < thresholds.moderateHypoxemia.max) {
        score = 75;
        message = ALERT_MESSAGES.spo2.veryLow;
      } else if (value < thresholds.mildHypoxemia.max) {
        score = 40;
        message = ALERT_MESSAGES.spo2.low;
      } else {
        score = 0;
      }
      details = { value };
      break;
    }

    case 'bloodSugar': {
      const thresholds = VITAL_THRESHOLDS.bloodSugar;
      
      if (value < thresholds.severeHypoglycemia.max) {
        score = 100;
        message = ALERT_MESSAGES.bloodSugar.veryLow;
      } else if (value < thresholds.hypoglycemia.max) {
        score = 60;
        message = ALERT_MESSAGES.bloodSugar.low;
      } else if (value >= thresholds.diabetic.min) {
        score = 80;
        message = ALERT_MESSAGES.bloodSugar.veryHigh;
      } else if (value >= thresholds.prediabetic.min) {
        score = 50;
        message = ALERT_MESSAGES.bloodSugar.high;
      } else {
        score = 0;
      }
      details = { value };
      break;
    }

    default:
      score = 0;
  }

  // Determine severity level based on score
  if (score >= 80) {
    severity = SEVERITY_LEVELS.EMERGENCY;
  } else if (score >= 60) {
    severity = SEVERITY_LEVELS.HIGH;
  } else if (score >= 40) {
    severity = SEVERITY_LEVELS.MODERATE;
  } else if (score >= 20) {
    severity = SEVERITY_LEVELS.MILD;
  } else {
    severity = SEVERITY_LEVELS.NORMAL;
  }

  return { score, severity, message, details };
};

/**
 * Calculate overall risk score based on all vitals
 * @param {object} vitals - All vital signs
 * @returns {object} - { overallScore, severity, criticalVitals, alerts }
 */
export const calculateOverallRisk = (vitals) => {
  const risks = {
    bloodPressure: calculateVitalRisk('bloodPressure', {
      systolic: vitals.systolic || vitals.bloodPressureSystolic,
      diastolic: vitals.diastolic || vitals.bloodPressureDiastolic
    }),
    heartRate: calculateVitalRisk('heartRate', vitals.heartRate),
    spo2: calculateVitalRisk('spo2', vitals.spo2 || vitals.oxygenLevel),
    bloodSugar: calculateVitalRisk('bloodSugar', vitals.bloodSugar)
  };

  // Calculate weighted overall score
  let overallScore = 0;
  overallScore += risks.bloodPressure.score * RISK_WEIGHTS.bloodPressure;
  overallScore += risks.heartRate.score * RISK_WEIGHTS.heartRate;
  overallScore += risks.spo2.score * RISK_WEIGHTS.spo2;
  overallScore += risks.bloodSugar.score * RISK_WEIGHTS.bloodSugar;

  // Find critical vitals (score >= 60)
  const criticalVitals = [];
  const alerts = [];

  Object.entries(risks).forEach(([vitalType, risk]) => {
    if (risk.score >= 60) {
      criticalVitals.push({
        type: vitalType,
        score: risk.score,
        severity: risk.severity,
        message: risk.message,
        details: risk.details
      });
    }
    if (risk.message) {
      alerts.push({
        type: vitalType,
        message: risk.message,
        severity: risk.severity
      });
    }
  });

  // Determine overall severity
  let severity = SEVERITY_LEVELS.NORMAL;
  if (overallScore >= 80) {
    severity = SEVERITY_LEVELS.EMERGENCY;
  } else if (overallScore >= 60) {
    severity = SEVERITY_LEVELS.HIGH;
  } else if (overallScore >= 40) {
    severity = SEVERITY_LEVELS.MODERATE;
  } else if (overallScore >= 20) {
    severity = SEVERITY_LEVELS.MILD;
  }

  return {
    overallScore: Math.round(overallScore),
    severity,
    criticalVitals,
    alerts,
    individualRisks: risks
  };
};

/**
 * Determine which disease specialty to alert based on vitals
 * @param {object} riskAnalysis - Result from calculateOverallRisk
 * @returns {object} - { specialty, urgencyLevel, reason }
 */
export const determineSpecialty = (riskAnalysis) => {
  const { criticalVitals, individualRisks } = riskAnalysis;

  // Check for emergency cardiac or respiratory issues
  if (individualRisks.spo2.score >= 75) {
    return {
      ...DISEASE_SPECIALTIES.respiratoryIssues,
      reason: 'Critical oxygen saturation levels detected'
    };
  }

  if (individualRisks.heartRate.score >= 85 || individualRisks.bloodPressure.score >= 80) {
    return {
      ...DISEASE_SPECIALTIES.cardiacIssues,
      reason: 'Severe cardiovascular abnormalities detected'
    };
  }

  // Check for diabetes-related issues
  if (individualRisks.bloodSugar.score >= 60) {
    return {
      ...DISEASE_SPECIALTIES.diabetes,
      reason: 'Critical blood sugar levels detected'
    };
  }

  // Check for hypertension
  if (individualRisks.bloodPressure.score >= 50) {
    return {
      ...DISEASE_SPECIALTIES.hypertension,
      reason: 'Elevated blood pressure requiring attention'
    };
  }

  // Multiple abnormal vitals
  if (criticalVitals.length >= 2) {
    return {
      ...DISEASE_SPECIALTIES.generalConcern,
      reason: 'Multiple vital signs showing abnormal readings'
    };
  }

  return null;
};

/**
 * Generate alert notification based on severity with 4-tier escalation logic
 * @param {object} riskAnalysis - Result from calculateOverallRisk
 * @param {object} patientInfo - Patient information
 * @param {array} caregivers - List of patient's caregivers with contact info
 * @param {object} location - Patient's current location (latitude, longitude)
 * @returns {object} - Alert details with 4-tier notification plan
 */
export const generateAlert = (riskAnalysis, patientInfo = {}, caregivers = [], location = null) => {
  const { severity, overallScore, criticalVitals, alerts } = riskAnalysis;
  const specialty = determineSpecialty(riskAnalysis);

  // 4-TIER ESCALATION LOGIC based on risk score percentage
  let escalationTier = 1;
  let escalationPlan = {};

  if (overallScore < 20) {
    // TIER 1: <20% - Patient notification only (in-app alert)
    escalationTier = 1;
    escalationPlan = {
      tier: 1,
      description: 'Minor concern - Patient notification only',
      actions: [
        'Send in-app notification to patient',
        'Display alert banner in dashboard',
        'Log vitals for monitoring'
      ],
      recipients: {
        patient: true,
        caregivers: [],
        hospital: null,
        emergency: false
      },
      notificationMethods: {
        inApp: true,
        sms: false,
        email: false,
        phone: false
      },
      urgency: 'low',
      responseTime: 'within 1 hour'
    };
  } else if (overallScore < 40) {
    // TIER 2: 20-40% - Patient + Primary Caregiver (SMS)
    escalationTier = 2;
    const primaryCaregiver = caregivers.find(cg => cg.permissions?.receiveNotifications && cg.status === 'active');
    
    escalationPlan = {
      tier: 2,
      description: 'Moderate concern - Patient and caregiver alert',
      actions: [
        'Send in-app notification to patient',
        'Send SMS to patient phone',
        `Send SMS to primary caregiver${primaryCaregiver ? ` (${primaryCaregiver.name})` : ''}`,
        'Send email summary to caregiver',
        'Log vitals for monitoring'
      ],
      recipients: {
        patient: true,
        caregivers: primaryCaregiver ? [primaryCaregiver] : [],
        hospital: null,
        emergency: false
      },
      notificationMethods: {
        inApp: true,
        sms: true,
        email: true,
        phone: false
      },
      urgency: 'medium',
      responseTime: 'within 30 minutes'
    };
  } else if (overallScore < 60) {
    // TIER 3: 40-60% - Contact Specialty Hospital
    escalationTier = 3;
    const allActiveCaregivers = caregivers.filter(cg => cg.permissions?.receiveNotifications && cg.status === 'active');
    
    escalationPlan = {
      tier: 3,
      description: 'Serious concern - Hospital specialty department notified',
      actions: [
        'Send immediate SMS to patient',
        'Send SMS to all active caregivers',
        'Send email with vital details to caregivers',
        `Contact ${specialty?.specialty || 'General Medicine'} department at nearest hospital`,
        'Trigger hospital API integration for bed availability',
        'Prepare patient medical history for transmission',
        'Calculate route to hospital',
        'Enable emergency mode in app'
      ],
      recipients: {
        patient: true,
        caregivers: allActiveCaregivers,
        hospital: specialty ? {
          specialty: specialty.specialty,
          urgencyLevel: specialty.urgencyLevel,
          reason: specialty.reason
        } : null,
        emergency: false
      },
      notificationMethods: {
        inApp: true,
        sms: true,
        email: true,
        phone: true,
        hospitalAPI: true
      },
      urgency: 'high',
      responseTime: 'within 10 minutes',
      hospitalInfo: {
        searchRadius: '10 km',
        specialty: specialty?.specialty || 'Emergency Medicine',
        requirementsChecked: true
      }
    };
  } else {
    // TIER 4: 60-100% - Automatic Ambulance Dispatch
    escalationTier = 4;
    const emergencyCaregivers = caregivers.filter(cg => cg.permissions?.emergencyControl || cg.permissions?.receiveNotifications);
    
    escalationPlan = {
      tier: 4,
      description: 'CRITICAL EMERGENCY - Automatic ambulance dispatch',
      actions: [
        '🚨 AUTOMATICALLY DISPATCH AMBULANCE TO PATIENT LOCATION',
        'Send emergency SMS to patient with ETA',
        'Send emergency SMS to all caregivers with patient location',
        'Call all emergency contacts (phone calls)',
        'Send critical vitals to ambulance/ER via API',
        'Send complete medical history to ER system',
        'Transmit current location coordinates',
        'Alert nearest emergency room for incoming patient',
        `Notify ${specialty?.specialty || 'Emergency Medicine'} team at hospital`,
        'Enable real-time vital monitoring stream',
        'Activate emergency mode with countdown timer'
      ],
      recipients: {
        patient: true,
        caregivers: emergencyCaregivers,
        hospital: specialty ? {
          specialty: specialty.specialty,
          urgencyLevel: 'CRITICAL',
          reason: specialty.reason,
          erNotified: true
        } : null,
        emergency: true
      },
      notificationMethods: {
        inApp: true,
        sms: true,
        email: true,
        phone: true,
        hospitalAPI: true,
        ambulanceDispatch: true,
        erTransmission: true
      },
      urgency: 'critical',
      responseTime: 'IMMEDIATE - 8-12 minutes',
      ambulanceInfo: {
        autoDispatch: true,
        location: location || { latitude: null, longitude: null, note: 'Location not available - manual dispatch required' },
        estimatedArrival: '8-12 minutes',
        dispatchTime: new Date().toISOString(),
        vitalTransmission: 'real-time'
      }
    };
  }

  const alert = {
    id: `alert_${Date.now()}`,
    timestamp: new Date().toISOString(),
    patientId: patientInfo.id || 'unknown',
    patientName: patientInfo.name || 'Patient',
    patientPhone: patientInfo.phone || null,
    severity: severity.label,
    severityLevel: severity.level,
    riskScore: overallScore,
    criticalVitals,
    alerts,
    specialty: specialty || null,
    
    // 4-TIER ESCALATION SYSTEM
    escalationTier,
    escalationPlan,
    
    // Legacy notification plan (for backward compatibility)
    notificationPlan: {
      roles: severity.notifyRoles,
      actions: severity.actions,
      urgency: escalationTier === 4 ? 'critical' : escalationTier === 3 ? 'high' : escalationTier === 2 ? 'medium' : 'low'
    },
    
    status: 'pending',
    
    // Patient context for emergency responders
    patientContext: {
      age: patientInfo.age || null,
      gender: patientInfo.gender || null,
      conditions: patientInfo.conditions || [],
      medications: patientInfo.medications || [],
      allergies: patientInfo.allergies || [],
      emergencyContacts: patientInfo.emergencyContacts || []
    },
    
    // Location for emergency dispatch
    location: location || null
  };

  // Add emergency-specific details for TIER 4 (critical)
  if (escalationTier === 4) {
    alert.emergency = {
      callAmbulance: true,
      autoDispatch: true,
      sendLocation: true,
      locationCoordinates: location,
      alertEmergencyContacts: true,
      sendVitalsToER: true,
      sendMedicalHistory: true,
      estimatedResponseTime: '8-12 minutes',
      dispatchTimestamp: new Date().toISOString(),
      criticalStatus: true
    };
  }

  // Add hospital contact info for TIER 3 (serious)
  if (escalationTier === 3) {
    alert.hospitalContact = {
      searchForHospital: true,
      specialty: specialty?.specialty || 'Emergency Medicine',
      radius: '10 km',
      checkAvailability: true,
      sendPatientData: true
    };
  }

  return alert;
};

/**
 * Format vital signs for display
 * @param {object} vitals - Raw vital signs data
 * @returns {object} - Formatted vitals
 */
export const formatVitals = (vitals) => {
  return {
    bloodPressure: `${vitals.systolic || vitals.bloodPressureSystolic}/${vitals.diastolic || vitals.bloodPressureDiastolic}`,
    heartRate: `${vitals.heartRate} bpm`,
    spo2: `${vitals.spo2 || vitals.oxygenLevel}%`,
    bloodSugar: `${vitals.bloodSugar} mg/dL`,
    temperature: vitals.temperature ? `${vitals.temperature}°F` : 'N/A'
  };
};

/**
 * Validate vital signs input
 * @param {object} vitals - Vital signs to validate
 * @returns {object} - { isValid, errors }
 */
export const validateVitals = (vitals) => {
  const errors = {};
  let isValid = true;

  // Blood Pressure
  if (!vitals.systolic || vitals.systolic < 40 || vitals.systolic > 250) {
    errors.systolic = 'Systolic BP must be between 40-250 mmHg';
    isValid = false;
  }
  if (!vitals.diastolic || vitals.diastolic < 30 || vitals.diastolic > 150) {
    errors.diastolic = 'Diastolic BP must be between 30-150 mmHg';
    isValid = false;
  }

  // Heart Rate
  if (!vitals.heartRate || vitals.heartRate < 30 || vitals.heartRate > 220) {
    errors.heartRate = 'Heart rate must be between 30-220 bpm';
    isValid = false;
  }

  // SpO2
  const spo2Value = vitals.spo2 || vitals.oxygenLevel;
  if (!spo2Value || spo2Value < 60 || spo2Value > 100) {
    errors.spo2 = 'Oxygen saturation must be between 60-100%';
    isValid = false;
  }

  // Blood Sugar
  if (!vitals.bloodSugar || vitals.bloodSugar < 20 || vitals.bloodSugar > 600) {
    errors.bloodSugar = 'Blood sugar must be between 20-600 mg/dL';
    isValid = false;
  }

  return { isValid, errors };
};

/**
 * Get risk color based on severity
 * @param {object} severity - Severity level object
 * @returns {string} - Color code
 */
export const getRiskColor = (severity) => {
  return severity?.color || SEVERITY_LEVELS.NORMAL.color;
};

/**
 * Get severity label from severity level
 * @param {number|object} severity - Severity level (0-4) or severity object
 * @returns {string} - Severity label
 */
export const getSeverityLabel = (severity) => {
  // Handle if severity is an object with level property
  const level = typeof severity === 'object' ? severity.level : severity;
  
  switch (level) {
    case 0: return SEVERITY_LEVELS.NORMAL.label;
    case 1: return SEVERITY_LEVELS.MILD.label;
    case 2: return SEVERITY_LEVELS.MODERATE.label;
    case 3: return SEVERITY_LEVELS.HIGH.label;
    case 4: return SEVERITY_LEVELS.EMERGENCY.label;
    default: return 'Unknown';
  }
};

/**
 * Format timestamp for display
 * @param {string} timestamp - ISO timestamp
 * @returns {string} - Formatted date/time
 */
export const formatTimestamp = (timestamp) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
};

/**
 * Check if vitals need immediate attention
 * @param {object} vitals - Vital signs
 * @returns {boolean} - True if emergency
 */
export const isEmergency = (vitals) => {
  const riskAnalysis = calculateOverallRisk(vitals);
  return riskAnalysis.severity.level === 4;
};
