// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001';

// Vital Signs Normal Ranges & Thresholds
export const VITAL_THRESHOLDS = {
  bloodPressure: {
    systolic: {
      normal: { min: 90, max: 120 },
      elevated: { min: 120, max: 129 },
      stage1: { min: 130, max: 139 },
      stage2: { min: 140, max: 180 },
      crisis: { min: 180 }
    },
    diastolic: {
      normal: { min: 60, max: 80 },
      elevated: { min: 80, max: 89 },
      stage1: { min: 90, max: 99 },
      stage2: { min: 100, max: 120 },
      crisis: { min: 120 }
    }
  },
  heartRate: {
    normal: { min: 60, max: 100 },
    low: { max: 60 },
    elevated: { min: 100, max: 120 },
    high: { min: 120 }
  },
  spo2: {
    normal: { min: 95, max: 100 },
    mildHypoxemia: { min: 90, max: 94 },
    moderateHypoxemia: { min: 85, max: 89 },
    severeHypoxemia: { max: 85 }
  },
  bloodSugar: {
    normal: { min: 70, max: 140 },
    prediabetic: { min: 140, max: 199 },
    diabetic: { min: 200 },
    hypoglycemia: { max: 70 },
    severeHypoglycemia: { max: 54 }
  },
  temperature: {
    normal: { min: 97.0, max: 99.0 },
    lowGrade: { min: 99.1, max: 100.4 },
    fever: { min: 100.5, max: 103.0 },
    highFever: { min: 103.1 }
  }
};

// Severity-Based Alert Levels (Based on user's requirement)
export const SEVERITY_LEVELS = {
  NORMAL: {
    level: 0,
    label: 'Normal',
    color: '#10b981', // green
    percentage: 0,
    actions: ['Log data', 'Continue monitoring'],
    notifyRoles: []
  },
  MILD: {
    level: 1,
    label: 'Mild Concern',
    color: '#3b82f6', // blue
    percentage: 20,
    actions: ['Alert patient only', 'Suggest lifestyle changes'],
    notifyRoles: ['patient']
  },
  MODERATE: {
    level: 2,
    label: 'Moderate Risk',
    color: '#f59e0b', // amber
    percentage: 40,
    actions: ['Alert patient and caregiver', 'Monitor closely', 'Schedule check-up'],
    notifyRoles: ['patient', 'caregiver']
  },
  HIGH: {
    level: 3,
    label: 'High Risk',
    color: '#ef4444', // red
    percentage: 60,
    actions: ['Alert specialty hospital', 'Immediate medical attention', 'Notify all caregivers'],
    notifyRoles: ['patient', 'caregiver', 'hospital']
  },
  EMERGENCY: {
    level: 4,
    label: 'Emergency',
    color: '#dc2626', // dark red
    percentage: 100,
    actions: ['Call ambulance immediately', 'Alert emergency contacts', 'Send location and vitals to ER'],
    notifyRoles: ['patient', 'caregiver', 'hospital', 'ambulance', 'emergency_contacts']
  }
};

// Risk Score Calculation Weights
export const RISK_WEIGHTS = {
  bloodPressure: 0.30,
  heartRate: 0.25,
  spo2: 0.25,
  bloodSugar: 0.20
};

// Alert Messages
export const ALERT_MESSAGES = {
  bloodPressure: {
    high: 'Blood pressure is elevated. Please rest and monitor.',
    veryHigh: 'Blood pressure is dangerously high. Seek immediate medical attention.',
    low: 'Blood pressure is low. Stay hydrated and avoid sudden movements.'
  },
  heartRate: {
    high: 'Heart rate is elevated. Please sit down and rest.',
    veryHigh: 'Heart rate is dangerously high. Seek immediate medical attention.',
    low: 'Heart rate is lower than normal. Please consult your doctor.'
  },
  spo2: {
    low: 'Oxygen saturation is below normal. Ensure proper breathing.',
    veryLow: 'Oxygen saturation is critically low. Seek immediate medical attention.'
  },
  bloodSugar: {
    high: 'Blood sugar is elevated. Check your diet and medication.',
    veryHigh: 'Blood sugar is dangerously high. Contact your doctor immediately.',
    low: 'Blood sugar is low. Consume fast-acting carbohydrates immediately.',
    veryLow: 'Blood sugar is critically low. Seek immediate help.'
  }
};

// Disease-Specific Hospital Specialties
export const DISEASE_SPECIALTIES = {
  hypertension: {
    specialty: 'Cardiology',
    urgencyLevel: 'high',
    symptoms: ['high blood pressure', 'elevated heart rate']
  },
  diabetes: {
    specialty: 'Endocrinology',
    urgencyLevel: 'high',
    symptoms: ['high blood sugar', 'low blood sugar']
  },
  cardiacIssues: {
    specialty: 'Cardiology',
    urgencyLevel: 'critical',
    symptoms: ['chest pain', 'irregular heartbeat', 'extreme heart rate']
  },
  respiratoryIssues: {
    specialty: 'Pulmonology',
    urgencyLevel: 'critical',
    symptoms: ['low oxygen', 'breathing difficulty']
  },
  generalConcern: {
    specialty: 'General Medicine',
    urgencyLevel: 'moderate',
    symptoms: ['multiple abnormal vitals']
  }
};

// User Roles
export const USER_ROLES = {
  PATIENT: 'patient',
  CAREGIVER: 'caregiver',
  DOCTOR: 'doctor',
  HOSPITAL: 'hospital',
  EMERGENCY: 'emergency'
};

// Notification Types
export const NOTIFICATION_TYPES = {
  IN_APP: 'in_app',
  EMAIL: 'email',
  SMS: 'sms',
  PHONE_CALL: 'phone_call',
  PUSH: 'push_notification'
};

// Emergency Contact Types
export const EMERGENCY_CONTACTS = {
  AMBULANCE: '911',
  PRIMARY_CAREGIVER: 'primary',
  SECONDARY_CAREGIVER: 'secondary',
  FAMILY_MEMBER: 'family',
  EMERGENCY_CONTACT: 'emergency'
};

// Alert History Status
export const ALERT_STATUS = {
  PENDING: 'pending',
  ACKNOWLEDGED: 'acknowledged',
  RESOLVED: 'resolved',
  ESCALATED: 'escalated'
};

// Time Constants (in milliseconds)
export const TIME_CONSTANTS = {
  VITAL_CHECK_INTERVAL: 15 * 60 * 1000, // 15 minutes
  ALERT_TIMEOUT: 5 * 60 * 1000, // 5 minutes before escalation
  EMERGENCY_RESPONSE_TIME: 2 * 60 * 1000, // 2 minutes
  DATA_REFRESH_INTERVAL: 30 * 1000 // 30 seconds
};
