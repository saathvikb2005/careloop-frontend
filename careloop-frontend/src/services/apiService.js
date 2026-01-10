/**
 * API Service Layer for CareLoop Backend Integration
 * 
 * This service handles all HTTP requests to the backend API.
 * All methods return promises and handle errors consistently.
 * 
 * Architecture:
 * - Main Backend: Node.js/Express on port 8001 (user management, alerts, emergency)
 * - Vitals Backend: Python/FastAPI on port 8000 (Fitbit integration only)
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001/api';
const VITALS_API_URL = import.meta.env.VITE_VITALS_API_URL || 'http://localhost:8080/api';
const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true';

/**
 * Get authentication token from localStorage
 */
const getAuthToken = () => {
  // Support both legacy and rebranded token keys
  return localStorage.getItem('healthease_auth_token') || localStorage.getItem('careloop_auth_token');
};

/**
 * Convert frontend camelCase fields to backend snake_case
 */
const convertToBackendFields = (data) => {
  const converted = { ...data };
  
  // Map common field conversions
  const fieldMappings = {
    heartRate: 'heart_rate',
    bloodSugar: 'blood_sugar',
    bloodType: 'blood_type',
    firstName: 'first_name',
    lastName: 'last_name',
    dateOfBirth: 'date_of_birth',
    patientId: 'user_id' // For most backend operations
  };
  
  Object.entries(fieldMappings).forEach(([camelCase, snakeCase]) => {
    if (data[camelCase] !== undefined) {
      converted[snakeCase] = data[camelCase];
    }
  });
  
  return converted;
};

/**
 * Convert backend snake_case fields to frontend camelCase
 */
const convertToFrontendFields = (data) => {
  const converted = { ...data };
  
  // Reverse field mappings
  const fieldMappings = {
    heart_rate: 'heartRate',
    blood_sugar: 'bloodSugar',
    blood_type: 'bloodType',
    first_name: 'firstName',
    last_name: 'lastName',
    date_of_birth: 'dateOfBirth',
    user_id: 'patientId'
  };
  
  Object.entries(fieldMappings).forEach(([snakeCase, camelCase]) => {
    if (data[snakeCase] !== undefined) {
      converted[camelCase] = data[snakeCase];
    }
  });
  
  return converted;
};

/**
 * Set authentication token in localStorage
 */
export const setAuthToken = (token) => {
  // Set both keys to maintain compatibility across components
  localStorage.setItem('healthease_auth_token', token);
  localStorage.setItem('careloop_auth_token', token);
};

/**
 * Remove authentication token from localStorage
 */
export const removeAuthToken = () => {
  localStorage.removeItem('healthease_auth_token');
  localStorage.removeItem('careloop_auth_token');
};

/**
 * Generic API request handler with authentication
 */
const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers
  };

  const config = {
    ...options,
    headers
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    // Handle non-JSON responses
    const contentType = response.headers.get('content-type');
    let data;
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      throw {
        status: response.status,
        message: data.error?.message || data.message || 'Request failed',
        code: data.error?.code,
        details: data.error?.details
      };
    }

    return data;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    
    // Handle network errors
    if (!error.status) {
      throw {
        status: 0,
        message: 'Network error - could not connect to server',
        code: 'NETWORK_ERROR'
      };
    }
    
    throw error;
  }
};

// ============================================
// AUTHENTICATION ENDPOINTS
// ============================================

export const authService = {
  /**
   * Login user
   */
  login: async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    
    // Handle new Node.js backend response format
    if (data.success && data.data?.tokens?.access_token) {
      setAuthToken(data.data.tokens.access_token);
      // Store refresh token separately
      localStorage.setItem('careloop_refresh_token', data.data.tokens.refresh_token);
      // Store user info
      localStorage.setItem('careloop_user', JSON.stringify(data.data.user));
    }
    
    return data;
  },

  /**
   * Register new user
   */
  register: async (userData) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    
    // Handle new Node.js backend response format
    if (data.success && data.data?.tokens?.access_token) {
      setAuthToken(data.data.tokens.access_token);
      // Store refresh token separately
      localStorage.setItem('careloop_refresh_token', data.data.tokens.refresh_token);
      // Store user info
      localStorage.setItem('careloop_user', JSON.stringify(data.data.user));
    }
    
    return data;
  },

  /**
   * Logout user
   */
  logout: async () => {
    try {
      const refreshToken = localStorage.getItem('careloop_refresh_token');
      if (refreshToken) {
        await apiRequest('/auth/logout', { 
          method: 'POST',
          body: JSON.stringify({ refresh_token: refreshToken })
        });
      }
    } finally {
      removeAuthToken();
      localStorage.removeItem('careloop_refresh_token');
      localStorage.removeItem('careloop_user');
    }
  },

  /**
   * Refresh authentication token
   */
  refreshToken: async () => {
    const refreshToken = localStorage.getItem('careloop_refresh_token');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const data = await apiRequest('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: refreshToken })
    });

    if (data.success && data.data?.tokens?.access_token) {
      setAuthToken(data.data.tokens.access_token);
      localStorage.setItem('careloop_refresh_token', data.data.tokens.refresh_token);
      return data.data.tokens.access_token;
    }

    throw new Error('Token refresh failed');
  },

  /**
   * Check authentication status
   */
  checkStatus: async () => {
    return await apiRequest('/auth/verify-token');
  },

  /**
   * Get current user info from localStorage
   */
  getCurrentUser: () => {
    const userStr = localStorage.getItem('careloop_user');
    return userStr ? JSON.parse(userStr) : null;
  }
};

// ============================================
// VITALS ENDPOINTS
// ============================================

export const vitalsService = {
  /**
   * Submit new vitals reading
   */
  submit: async (vitalsData) => {
    // Convert to backend field names and ensure user_id is set
    const backendData = convertToBackendFields(vitalsData);
    
    // Validate required fields
    if (!backendData.user_id && !backendData.patientId) {
      throw new Error('User ID is required for vitals submission');
    }
    
    // Use user_id for backend if patientId was provided
    if (!backendData.user_id && backendData.patientId) {
      backendData.user_id = backendData.patientId;
    }
    
    const data = await apiRequest('/vitals', {
      method: 'POST',
      body: JSON.stringify(backendData)
    });
    
    // Convert response back to frontend field names
    return convertToFrontendFields(data);
  },

  /**
   * Get latest vitals for patient
   */
  getLatest: async (patientId) => {
    return await apiRequest(`/vitals/latest/${patientId}`);
  },

  /**
   * Get vitals history with optional filters
   */
  getHistory: async (patientId, filters = {}) => {
    const params = new URLSearchParams(filters);
    return await apiRequest(`/vitals/history/${patientId}?${params}`);
  },

  /**
   * Get vitals statistics
   */
  getStats: async (patientId, range = '7days') => {
    return await apiRequest(`/vitals/stats/${patientId}?range=${range}`);
  },

  /**
   * Get vitals from Fitbit
   */
  getFitbitVitals: async () => {
    return await apiRequest('/vitals/fitbit');
  },

  /**
   * Get vitals from connected device
   */
  getDeviceVitals: async () => {
    return await apiRequest('/api/device/vitals');
  }
};

// ============================================
// ALERTS ENDPOINTS
// ============================================

export const alertsService = {
  /**
   * Create new alert
   */
  create: async (alertData) => {
    return await apiRequest('/alerts', {
      method: 'POST',
      body: JSON.stringify(alertData)
    });
  },

  /**
   * Get alerts for patient with optional filters
   */
  getForPatient: async (patientId, filters = {}) => {
    const params = new URLSearchParams(filters);
    return await apiRequest(`/alerts/${patientId}?${params}`);
  },

  /**
   * Acknowledge alert
   */
  acknowledge: async (alertId, acknowledgedBy, notes) => {
    return await apiRequest(`/alerts/${alertId}/acknowledge`, {
      method: 'PATCH',
      body: JSON.stringify({ acknowledgedBy, notes })
    });
  },

  /**
   * Resolve alert
   */
  resolve: async (alertId, resolvedBy, resolution, followUpRequired = false) => {
    return await apiRequest(`/alerts/${alertId}/resolve`, {
      method: 'PATCH',
      body: JSON.stringify({ resolvedBy, resolution, followUpRequired })
    });
  }
};

// ============================================
// PATIENT ENDPOINTS
// ============================================

export const patientService = {
  /**
   * Get patient profile
   */
  getProfile: async (patientId) => {
    return await apiRequest(`/patients/${patientId}`);
  },

  /**
   * Update patient profile
   */
  updateProfile: async (patientId, updates) => {
    return await apiRequest(`/patients/${patientId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  },

  /**
   * Get patient caregivers
   */
  getCaregivers: async (patientId) => {
    return await apiRequest(`/patients/${patientId}/caregivers`);
  },

  /**
   * Add caregiver to patient
   */
  addCaregiver: async (patientId, caregiverData) => {
    return await apiRequest(`/patients/${patientId}/caregivers`, {
      method: 'POST',
      body: JSON.stringify(caregiverData)
    });
  },

  /**
   * Update caregiver
   */
  updateCaregiver: async (patientId, caregiverId, updates) => {
    return await apiRequest(`/patients/${patientId}/caregivers/${caregiverId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  },

  /**
   * Remove caregiver
   */
  removeCaregiver: async (patientId, caregiverId) => {
    return await apiRequest(`/patients/${patientId}/caregivers/${caregiverId}`, {
      method: 'DELETE'
    });
  }
};

// ============================================
// MEDICAL HISTORY ENDPOINTS
// ============================================

export const medicalHistoryService = {
  /**
   * Get complete medical history
   */
  get: async (patientId) => {
    return await apiRequest(`/patients/${patientId}/medical-history`);
  },

  /**
   * Update complete medical history
   */
  update: async (patientId, medicalHistory) => {
    return await apiRequest(`/patients/${patientId}/medical-history`, {
      method: 'PUT',
      body: JSON.stringify(medicalHistory)
    });
  },

  // Conditions
  addCondition: async (patientId, condition) => {
    return await apiRequest(`/patients/${patientId}/conditions`, {
      method: 'POST',
      body: JSON.stringify(condition)
    });
  },

  deleteCondition: async (patientId, conditionId) => {
    return await apiRequest(`/patients/${patientId}/conditions/${conditionId}`, {
      method: 'DELETE'
    });
  },

  // Medications
  addMedication: async (patientId, medication) => {
    return await apiRequest(`/patients/${patientId}/medications`, {
      method: 'POST',
      body: JSON.stringify(medication)
    });
  },

  updateMedication: async (patientId, medicationId, updates) => {
    return await apiRequest(`/patients/${patientId}/medications/${medicationId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  },

  deleteMedication: async (patientId, medicationId) => {
    return await apiRequest(`/patients/${patientId}/medications/${medicationId}`, {
      method: 'DELETE'
    });
  },

  logMedicationIntake: async (patientId, medicationId, takenAt, timeOfDay) => {
    return await apiRequest(`/patients/${patientId}/medications/${medicationId}/log`, {
      method: 'POST',
      body: JSON.stringify({ takenAt, timeOfDay })
    });
  },

  getMedicationAdherence: async (patientId, medicationId, range = '30days') => {
    return await apiRequest(`/patients/${patientId}/medications/${medicationId}/adherence?range=${range}`);
  },

  // Allergies
  addAllergy: async (patientId, allergy) => {
    return await apiRequest(`/patients/${patientId}/allergies`, {
      method: 'POST',
      body: JSON.stringify(allergy)
    });
  },

  deleteAllergy: async (patientId, allergyId) => {
    return await apiRequest(`/patients/${patientId}/allergies/${allergyId}`, {
      method: 'DELETE'
    });
  },

  // Hospitalizations
  addHospitalization: async (patientId, hospitalization) => {
    return await apiRequest(`/patients/${patientId}/hospitalizations`, {
      method: 'POST',
      body: JSON.stringify(hospitalization)
    });
  },

  // Family History
  addFamilyHistory: async (patientId, familyHistory) => {
    return await apiRequest(`/patients/${patientId}/family-history`, {
      method: 'POST',
      body: JSON.stringify(familyHistory)
    });
  },

  // Immunizations
  addImmunization: async (patientId, immunization) => {
    return await apiRequest(`/patients/${patientId}/immunizations`, {
      method: 'POST',
      body: JSON.stringify(immunization)
    });
  }
};

// ============================================
// EMERGENCY ENDPOINTS
// ============================================

export const emergencyService = {
  /**
   * Trigger emergency alert
   */
  trigger: async (emergencyData) => {
    return await apiRequest('/emergency/trigger', {
      method: 'POST',
      body: JSON.stringify(emergencyData)
    });
  },

  /**
   * Dispatch ambulance
   */
  dispatchAmbulance: async (dispatchData) => {
    return await apiRequest('/emergency/ambulance/dispatch', {
      method: 'POST',
      body: JSON.stringify(dispatchData)
    });
  },

  /**
   * Transmit data to ER
   */
  transmitToER: async (erData) => {
    return await apiRequest('/emergency/er/transmit', {
      method: 'POST',
      body: JSON.stringify(erData)
    });
  },

  /**
   * Search nearby hospitals
   */
  searchHospitals: async (latitude, longitude, specialty, radius = 10000) => {
    return await apiRequest('/hospitals/search', {
      method: 'POST',
      body: JSON.stringify({ latitude, longitude, specialty, radius })
    });
  },

  /**
   * Contact hospital
   */
  contactHospital: async (hospitalId, contactData) => {
    return await apiRequest('/hospitals/contact', {
      method: 'POST',
      body: JSON.stringify({ hospitalId, ...contactData })
    });
  },

  /**
   * Get emergency contacts
   */
  getContacts: async (patientId) => {
    return await apiRequest(`/patients/${patientId}/emergency-contacts`);
  },

  /**
   * Add emergency contact
   */
  addContact: async (patientId, contact) => {
    return await apiRequest(`/patients/${patientId}/emergency-contacts`, {
      method: 'POST',
      body: JSON.stringify(contact)
    });
  },

  /**
   * Update emergency contact
   */
  updateContact: async (patientId, contactId, updates) => {
    return await apiRequest(`/patients/${patientId}/emergency-contacts/${contactId}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  },

  /**
   * Delete emergency contact
   */
  deleteContact: async (patientId, contactId) => {
    return await apiRequest(`/patients/${patientId}/emergency-contacts/${contactId}`, {
      method: 'DELETE'
    });
  },

  /**
   * Get emergency profile (for QR code)
   */
  getProfile: async (patientId) => {
    return await apiRequest(`/patients/${patientId}/emergency-profile`);
  },

  /**
   * Generate emergency QR code token
   */
  generateQRCode: async (patientId) => {
    return await apiRequest(`/patients/${patientId}/emergency-qr`, {
      method: 'POST'
    });
  }
};

// ============================================
// NOTIFICATIONS ENDPOINTS
// ============================================

export const notificationsService = {
  /**
   * Send notification to multiple recipients
   */
  send: async (notificationData) => {
    return await apiRequest('/notifications/send', {
      method: 'POST',
      body: JSON.stringify(notificationData)
    });
  },

  /**
   * Send SMS
   */
  sendSMS: async (to, message, priority = 'normal') => {
    return await apiRequest('/notifications/sms', {
      method: 'POST',
      body: JSON.stringify({ to, message, priority })
    });
  },

  /**
   * Make emergency call
   */
  makeCall: async (to, message, patientId, priority = 'critical') => {
    return await apiRequest('/notifications/call', {
      method: 'POST',
      body: JSON.stringify({ to, message, patientId, priority })
    });
  },

  /**
   * Send email
   */
  sendEmail: async (to, subject, body, html, attachments = []) => {
    return await apiRequest('/notifications/email', {
      method: 'POST',
      body: JSON.stringify({ to, subject, body, html, attachments })
    });
  },

  /**
   * Send push notification
   */
  sendPush: async (to, title, body, data = {}) => {
    return await apiRequest('/notifications/push', {
      method: 'POST',
      body: JSON.stringify({ to, title, body, data })
    });
  }
};

// ============================================
// DEVICE INTEGRATION ENDPOINTS
// ============================================

export const deviceService = {
  /**
   * Get Fitbit OAuth URL
   */
  getFitbitAuthURL: async () => {
    return await apiRequest('/login');
  },

  /**
   * Connect to medical device
   */
  connectDevice: async () => {
    return await apiRequest('/api/device/connect', {
      method: 'POST'
    });
  }
};

// ============================================
// EXPORT ALL SERVICES
// ============================================

export default {
  auth: authService,
  vitals: vitalsService,
  alerts: alertsService,
  patient: patientService,
  medicalHistory: medicalHistoryService,
  emergency: emergencyService,
  notifications: notificationsService,
  device: deviceService,
  // Utility methods
  getAuthToken,
  setAuthToken,
  removeAuthToken,
  USE_MOCK_API
};
