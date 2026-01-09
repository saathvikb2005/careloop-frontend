import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor (for adding auth tokens in future)
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor (for error handling)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized - redirect to login in future
      localStorage.removeItem('authToken');
    }
    return Promise.reject(error);
  }
);

// ============ VITALS API ============

/**
 * Submit new vital signs
 */
export const submitVitals = async (vitalsData) => {
  try {
    const response = await apiClient.post('/vitals', {
      ...vitalsData,
      timestamp: new Date().toISOString(),
    });
    return response.data;
  } catch (error) {
    console.error('Error submitting vitals:', error);
    throw error;
  }
};

/**
 * Get latest vitals for a patient
 */
export const getLatestVitals = async (patientId) => {
  try {
    const response = await apiClient.get(`/vitals/latest/${patientId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching latest vitals:', error);
    throw error;
  }
};

/**
 * Get vitals history for a patient
 */
export const getVitalsHistory = async (patientId, params = {}) => {
  try {
    const { startDate, endDate, limit = 50 } = params;
    const response = await apiClient.get(`/vitals/history/${patientId}`, {
      params: { startDate, endDate, limit },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching vitals history:', error);
    throw error;
  }
};

// ============ ALERTS API ============

/**
 * Create a new alert
 */
export const createAlert = async (alertData) => {
  try {
    const response = await apiClient.post('/alerts', alertData);
    return response.data;
  } catch (error) {
    console.error('Error creating alert:', error);
    throw error;
  }
};

/**
 * Get alerts for a patient
 */
export const getAlerts = async (patientId, params = {}) => {
  try {
    const { status, severity, limit = 20 } = params;
    const response = await apiClient.get(`/alerts/${patientId}`, {
      params: { status, severity, limit },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching alerts:', error);
    throw error;
  }
};

/**
 * Acknowledge an alert
 */
export const acknowledgeAlert = async (alertId, acknowledgedBy) => {
  try {
    const response = await apiClient.patch(`/alerts/${alertId}/acknowledge`, {
      acknowledgedBy,
      acknowledgedAt: new Date().toISOString(),
    });
    return response.data;
  } catch (error) {
    console.error('Error acknowledging alert:', error);
    throw error;
  }
};

/**
 * Resolve an alert
 */
export const resolveAlert = async (alertId, resolution) => {
  try {
    const response = await apiClient.patch(`/alerts/${alertId}/resolve`, {
      ...resolution,
      resolvedAt: new Date().toISOString(),
    });
    return response.data;
  } catch (error) {
    console.error('Error resolving alert:', error);
    throw error;
  }
};

// ============ NOTIFICATIONS API ============

/**
 * Send notification to specified roles
 */
export const sendNotification = async (notificationData) => {
  try {
    const response = await apiClient.post('/notifications/send', notificationData);
    return response.data;
  } catch (error) {
    console.error('Error sending notification:', error);
    throw error;
  }
};

/**
 * Trigger emergency response
 */
export const triggerEmergency = async (emergencyData) => {
  try {
    const response = await apiClient.post('/emergency/trigger', {
      ...emergencyData,
      timestamp: new Date().toISOString(),
    });
    return response.data;
  } catch (error) {
    console.error('Error triggering emergency:', error);
    throw error;
  }
};

// ============ PATIENTS API ============

/**
 * Get patient profile
 */
export const getPatientProfile = async (patientId) => {
  try {
    const response = await apiClient.get(`/patients/${patientId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching patient profile:', error);
    throw error;
  }
};

/**
 * Get all patients for a caregiver/doctor
 */
export const getPatients = async (role, userId) => {
  try {
    const response = await apiClient.get(`/${role}/patients`, {
      params: { userId },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching patients:', error);
    throw error;
  }
};

/**
 * Update patient profile
 */
export const updatePatientProfile = async (patientId, updates) => {
  try {
    const response = await apiClient.patch(`/patients/${patientId}`, updates);
    return response.data;
  } catch (error) {
    console.error('Error updating patient profile:', error);
    throw error;
  }
};

// ============ CAREGIVERS API ============

/**
 * Get caregiver contacts for a patient
 */
export const getCaregivers = async (patientId) => {
  try {
    const response = await apiClient.get(`/patients/${patientId}/caregivers`);
    return response.data;
  } catch (error) {
    console.error('Error fetching caregivers:', error);
    throw error;
  }
};

/**
 * Add caregiver to patient
 */
export const addCaregiver = async (patientId, caregiverData) => {
  try {
    const response = await apiClient.post(`/patients/${patientId}/caregivers`, caregiverData);
    return response.data;
  } catch (error) {
    console.error('Error adding caregiver:', error);
    throw error;
  }
};

/**
 * Update caregiver permissions
 */
export const updateCaregiverPermissions = async (patientId, caregiverId, permissions) => {
  try {
    const response = await apiClient.patch(`/patients/${patientId}/caregivers/${caregiverId}`, { permissions });
    return response.data;
  } catch (error) {
    console.error('Error updating caregiver permissions:', error);
    throw error;
  }
};

/**
 * Remove caregiver from patient
 */
export const removeCaregiver = async (patientId, caregiverId) => {
  try {
    const response = await apiClient.delete(`/patients/${patientId}/caregivers/${caregiverId}`);
    return response.data;
  } catch (error) {
    console.error('Error removing caregiver:', error);
    throw error;
  }
};

// ============ EMERGENCY CONTACTS API ============

/**
 * Get emergency contacts for a patient
 */
export const getEmergencyContacts = async (patientId) => {
  try {
    const response = await apiClient.get(`/patients/${patientId}/emergency-contacts`);
    return response.data;
  } catch (error) {
    console.error('Error fetching emergency contacts:', error);
    throw error;
  }
};

/**
 * Call emergency services (ambulance)
 */
export const callAmbulance = async (emergencyData) => {
  try {
    const response = await apiClient.post('/emergency/ambulance', {
      ...emergencyData,
      timestamp: new Date().toISOString(),
    });
    return response.data;
  } catch (error) {
    console.error('Error calling ambulance:', error);
    throw error;
  }
};

/**
 * Alert hospital specialty department
 */
export const alertHospital = async (hospitalAlertData) => {
  try {
    const response = await apiClient.post('/emergency/hospital', hospitalAlertData);
    return response.data;
  } catch (error) {
    console.error('Error alerting hospital:', error);
    throw error;
  }
};

// ============ MOCK DATA FUNCTIONS (for development without backend) ============

/**
 * Mock function to simulate API delay
 */
const mockDelay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Mock submit vitals (use when backend unavailable)
 */
export const mockSubmitVitals = async (vitalsData) => {
  await mockDelay();
  console.log('Mock: Vitals submitted:', vitalsData);
  return {
    success: true,
    message: 'Vitals recorded successfully',
    data: {
      id: `vitals_${Date.now()}`,
      ...vitalsData,
      timestamp: new Date().toISOString(),
    },
  };
};

/**
 * Mock create alert (use when backend unavailable)
 */
export const mockCreateAlert = async (alertData) => {
  await mockDelay();
  console.log('Mock: Alert created:', alertData);
  return {
    success: true,
    message: 'Alert created successfully',
    data: {
      id: `alert_${Date.now()}`,
      ...alertData,
      createdAt: new Date().toISOString(),
    },
  };
};

/**
 * Mock send notification (use when backend unavailable)
 */
export const mockSendNotification = async (notificationData) => {
  await mockDelay(300);
  console.log('Mock: Notification sent:', notificationData);
  return {
    success: true,
    message: 'Notifications sent successfully',
    sent: notificationData.recipients?.length || 0,
  };
};

/**
 * Mock trigger emergency (use when backend unavailable)
 */
export const mockTriggerEmergency = async (emergencyData) => {
  await mockDelay(200);
  console.log('Mock: EMERGENCY TRIGGERED:', emergencyData);
  return {
    success: true,
    message: 'Emergency response initiated',
    ambulanceETA: '8-12 minutes',
    data: emergencyData,
  };
};

// ============ FITBIT INTEGRATION API ============

/**
 * Check if user is authenticated with Fitbit
 */
export const checkFitbitAuth = async () => {
  try {
    const response = await apiClient.get('/api/auth/status');
    return response.data;
  } catch (error) {
    console.error('Error checking Fitbit auth:', error);
    return { authenticated: false, hasToken: false };
  }
};

/**
 * Initiate Fitbit OAuth login flow
 */
export const loginToFitbit = () => {
  // Redirect to Fitbit login endpoint
  window.location.href = `${API_BASE_URL}/login`;
};

/**
 * Get vitals data from Fitbit (heart rate and SpO2 only)
 */
export const getFitbitVitals = async () => {
  try {
    const response = await apiClient.get('/api/vitals/fitbit');
    return response.data;
  } catch (error) {
    console.error('Error fetching Fitbit vitals:', error);
    if (error.response?.status === 401) {
      throw new Error('Not authenticated with Fitbit. Please login first.');
    }
    throw error;
  }
};

/**
 * Get latest vitals combining Fitbit data with manual entries
 */
export const getLatestVitalsFromBackend = async () => {
  try {
    const response = await apiClient.get('/api/vitals/latest');
    return response.data;
  } catch (error) {
    console.error('Error fetching latest vitals from backend:', error);
    throw error;
  }
};

/**
 * Test backend connectivity
 */
export const testBackendConnection = async () => {
  try {
    const response = await apiClient.get('/test');
    return { success: true, data: response.data };
  } catch (error) {
    console.error('Backend connection test failed:', error);
    return { success: false, error: error.message };
  }
};

// ============ MEDICAL DEVICE INTEGRATION API ============

/**
 * Check if medical devices (BP monitor, glucose meter) are connected
 */
export const checkDeviceStatus = async () => {
  try {
    const response = await apiClient.get('/api/device/status');
    return response.data;
  } catch (error) {
    console.error('Error checking device status:', error);
    return { bp_monitor_connected: false, glucose_meter_connected: false };
  }
};

/**
 * Get blood pressure and blood sugar from medical devices
 */
export const getDeviceVitals = async () => {
  try {
    const response = await apiClient.get('/api/device/vitals');
    return response.data;
  } catch (error) {
    console.error('Error fetching device vitals:', error);
    if (error.response?.status === 503) {
      throw new Error('Medical devices not connected');
    }
    throw error;
  }
};

/**
 * Connect to medical devices
 */
export const connectDevices = async () => {
  try {
    const response = await apiClient.post('/api/device/connect');
    return response.data;
  } catch (error) {
    console.error('Error connecting devices:', error);
    throw error;
  }
};

// ============ NOTIFICATIONS API (Twilio SMS, Voice Calls) ============

/**
 * Send SMS notification via Twilio
 * @param {object} smsData - { to: phone number, message: string, urgency: string }
 * @returns {Promise<object>} - SMS delivery status
 */
export const sendSMS = async (smsData) => {
  try {
    const response = await apiClient.post('/notifications/sms', smsData);
    return response.data;
  } catch (error) {
    console.error('Error sending SMS:', error);
    throw error;
  }
};

/**
 * Make emergency phone call via Twilio Voice API
 * @param {object} callData - { to: phone number, message: string, priority: 'emergency' }
 * @returns {Promise<object>} - Call status
 */
export const makePhoneCall = async (callData) => {
  try {
    const response = await apiClient.post('/notifications/call', callData);
    return response.data;
  } catch (error) {
    console.error('Error making phone call:', error);
    throw error;
  }
};

/**
 * Send email notification via SendGrid
 * @param {object} emailData - { to, subject, html, urgency, attachments }
 * @returns {Promise<object>} - Email delivery status
 */
export const sendEmail = async (emailData) => {
  try {
    const response = await apiClient.post('/notifications/email', emailData);
    return response.data;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

/**
 * Send push notification via Firebase Cloud Messaging
 * @param {object} pushData - { token, notification, data }
 * @returns {Promise<object>} - Push notification status
 */
export const sendPushNotification = async (pushData) => {
  try {
    const response = await apiClient.post('/notifications/push', pushData);
    return response.data;
  } catch (error) {
    console.error('Error sending push notification:', error);
    throw error;
  }
};

// ============ HOSPITAL/EMERGENCY SERVICES API ============

/**
 * Find nearest hospitals by specialty
 * @param {object} searchParams - { latitude, longitude, specialty, radius }
 * @returns {Promise<array>} - List of hospitals with distances
 */
export const findHospitalsBySpecialty = async (searchParams) => {
  try {
    const response = await apiClient.post('/hospitals/search', searchParams);
    return response.data;
  } catch (error) {
    console.error('Error finding hospitals:', error);
    throw error;
  }
};

/**
 * Contact hospital specialty department
 * @param {object} contactData - { hospitalId, specialty, patientData, vitals }
 * @returns {Promise<object>} - Hospital contact status
 */
export const contactHospital = async (contactData) => {
  try {
    const response = await apiClient.post('/hospitals/contact', contactData);
    return response.data;
  } catch (error) {
    console.error('Error contacting hospital:', error);
    throw error;
  }
};

/**
 * Dispatch ambulance to patient location (TIER 4 emergency)
 * @param {object} emergencyData - { patientId, location, vitals, medicalHistory }
 * @returns {Promise<object>} - Ambulance dispatch status with ETA
 */
export const dispatchAmbulance = async (emergencyData) => {
  try {
    const response = await apiClient.post('/emergency/ambulance/dispatch', emergencyData);
    return response.data;
  } catch (error) {
    console.error('Error dispatching ambulance:', error);
    throw error;
  }
};

/**
 * Transmit patient data to ER system
 * @param {object} erData - { hospitalId, patientId, vitals, medicalHistory, allergies, medications }
 * @returns {Promise<object>} - ER transmission status
 */
export const transmitToER = async (erData) => {
  try {
    const response = await apiClient.post('/emergency/er/transmit', erData);
    return response.data;
  } catch (error) {
    console.error('Error transmitting to ER:', error);
    throw error;
  }
};

/**
 * Get comprehensive training data with 30+ fields
 * @returns {Promise<object>} - Training dataset with multiple records
 */
export const getTrainingData = async () => {
  try {
    const response = await apiClient.get('/api/vitals/training-data');
    return response.data;
  } catch (error) {
    console.error('Error fetching training data:', error);
    throw error;
  }
};

/**
 * Get comprehensive vitals with extended fields
 * @returns {Promise<object>} - Latest comprehensive vitals
 */
export const getComprehensiveVitals = async () => {
  try {
    const response = await apiClient.get('/api/vitals/latest');
    return response.data;
  } catch (error) {
    console.error('Error fetching comprehensive vitals:', error);
    throw error;
  }
};

// Export a flag to switch between real and mock APIs
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true' || false;

/**
 * Activate emergency with immediate notifications
 * @param {object} emergencyData - Emergency activation data
 * @returns {Promise<object>} - Emergency activation response
 */
export const activateEmergency = async (emergencyData) => {
  try {
    const response = await apiClient.post('/api/emergency/activate', emergencyData);
    return response.data;
  } catch (error) {
    console.error('Error activating emergency:', error);
    throw error;
  }
};

/**
 * Activate emergency with delayed notifications (for countdown)
 * @param {object} emergencyData - Emergency activation data with delay
 * @returns {Promise<object>} - Emergency activation response
 */
export const activateEmergencyWithDelay = async (emergencyData) => {
  try {
    const response = await apiClient.post('/api/emergency/activate-with-delay', emergencyData);
    return response.data;
  } catch (error) {
    console.error('Error activating emergency with delay:', error);
    throw error;
  }
};

/**
 * Send test emergency notification
 * @returns {Promise<object>} - Test notification result
 */
export const sendTestEmergencyNotification = async () => {
  try {
    const response = await apiClient.post('/api/emergency/test-notification');
    return response.data;
  } catch (error) {
    console.error('Error sending test emergency notification:', error);
    throw error;
  }
};

export default apiClient;

