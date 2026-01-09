import React, { createContext, useContext, useState, useEffect } from 'react';
import apiService from '../services/apiService';

// Create Context
const HealthDataContext = createContext();

// Custom hook to use the health data context
export const useHealthData = () => {
  const context = useContext(HealthDataContext);
  if (!context) {
    throw new Error('useHealthData must be used within HealthDataProvider');
  }
  return context;
};

// Provider Component
export const HealthDataProvider = ({ children }) => {
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  // Legacy role state (for backward compatibility)
  const [userRole, setUserRole] = useState('patient');
  
  // Health data state
  const [currentVitals, setCurrentVitals] = useState(null);
  const [riskAnalysis, setRiskAnalysis] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [vitalsHistory, setVitalsHistory] = useState([]);
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [patientInfo, setPatientInfo] = useState({
    id: null, // Will be set from authenticated user
    first_name: 'John',
    last_name: 'Doe',
    name: 'John Doe', // Computed field for backward compatibility
    age: 72,
    gender: 'male',
    conditions: ['Hypertension', 'Type 2 Diabetes'],
    medications: [],
    allergies: [],
    blood_type: 'O+', // Match backend schema field name
    bloodType: 'O+', // Keep for backward compatibility
    date_of_birth: '1954-03-15', // Match backend schema field name
    dob: '1954-03-15' // Keep for backward compatibility
  });
  const [caregivers, setCaregivers] = useState([]);
  const [medicalHistory, setMedicalHistory] = useState({
    patientInfo: {
      first_name: 'John',
      last_name: 'Doe',
      name: 'John Doe', // Computed for compatibility
      date_of_birth: '1954-03-15',
      dob: '1954-03-15', // Compatibility
      blood_type: 'O+',
      bloodType: 'O+' // Compatibility
    },
    conditions: [],
    medications: [],
    allergies: [],
    hospitalizations: [],
    familyHistory: [], // Keep camelCase for frontend
    family_history: [], // Add snake_case for backend
    immunizations: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        setAuthLoading(true);
        const savedToken = localStorage.getItem('healthease_auth_token');
        const savedUser = localStorage.getItem('healthease_user');
        
        if (savedToken && savedUser) {
          const userData = JSON.parse(savedUser);
          
          // Try to verify token with backend
          if (!apiService.USE_MOCK_API) {
            try {
              const response = await apiService.auth.checkStatus();
              if (response.success) {
                setAuthToken(savedToken);
                setUser(userData);
                setIsAuthenticated(true);
                setUserRole(userData.role || 'patient');
                
                // Update patient info with user data
                if (userData.role === 'patient') {
                  setPatientInfo(prev => ({
                    ...prev,
                    id: userData.id || userData._id,
                    first_name: userData.first_name || userData.firstName || userData.name?.split(' ')[0] || prev.first_name,
                    last_name: userData.last_name || userData.lastName || userData.name?.split(' ')[1] || prev.last_name,
                    name: userData.name || `${userData.first_name || ''} ${userData.last_name || ''}`.trim() || prev.name,
                    email: userData.email,
                    blood_type: userData.blood_type || userData.bloodType || prev.blood_type,
                    bloodType: userData.bloodType || userData.blood_type || prev.bloodType,
                    date_of_birth: userData.date_of_birth || userData.dob || prev.date_of_birth,
                    dob: userData.dob || userData.date_of_birth || prev.dob
                  }));
                }
              } else {
                // Token invalid, clear auth
                logout();
              }
            } catch (error) {
              console.error('Token verification failed:', error);
              // In mock mode or on error, trust localStorage
              setAuthToken(savedToken);
              setUser(userData);
              setIsAuthenticated(true);
              setUserRole(userData.role || 'patient');
            }
          } else {
            // Mock mode - trust localStorage
            setAuthToken(savedToken);
            setUser(userData);
            setIsAuthenticated(true);
            setUserRole(userData.role || 'patient');
          }
        }
        
        // Load other data from localStorage
        const savedVitals = localStorage.getItem('healthease_vitals');
        const savedRisk = localStorage.getItem('healthease_risk');
        const savedAlerts = localStorage.getItem('healthease_alerts');
        const savedPatient = localStorage.getItem('healthease_patient');
        const savedCaregivers = localStorage.getItem('healthease_caregivers');
        const savedMedicalHistory = localStorage.getItem('healthease_medical_history');
        const savedVitalsHistory = localStorage.getItem('healthease_vitals_history');
        const savedEmergencyContacts = localStorage.getItem('healthease_emergency_contacts');

        if (savedVitals) setCurrentVitals(JSON.parse(savedVitals));
        if (savedRisk) setRiskAnalysis(JSON.parse(savedRisk));
        if (savedAlerts) setAlerts(JSON.parse(savedAlerts));
        if (savedPatient) setPatientInfo(prev => ({ ...prev, ...JSON.parse(savedPatient) }));
        if (savedCaregivers) setCaregivers(JSON.parse(savedCaregivers));
        if (savedMedicalHistory) setMedicalHistory(JSON.parse(savedMedicalHistory));
        if (savedVitalsHistory) setVitalsHistory(JSON.parse(savedVitalsHistory));
        if (savedEmergencyContacts) setEmergencyContacts(JSON.parse(savedEmergencyContacts));
      } catch (error) {
        console.error('Error loading saved data:', error);
      } finally {
        setAuthLoading(false);
      }
    };
    
    checkAuth();
  }, []);

  // Authentication methods
  const login = async (email, password) => {
    try {
      setAuthLoading(true);
      setError(null);

      // Try API login
      if (!apiService.USE_MOCK_API) {
        try {
          const response = await apiService.auth.login({ email, password });
          
          if (response.success && response.token) {
            const userData = response.user;
            const token = response.token;
            
            // Save to localStorage
            localStorage.setItem('healthease_auth_token', token);
            localStorage.setItem('healthease_user', JSON.stringify(userData));
            
            // Update state
            setAuthToken(token);
            setUser(userData);
            setIsAuthenticated(true);
            setUserRole(userData.role || 'patient');
            
            // Update patient info if patient
            if (userData.role === 'patient') {
              setPatientInfo(prev => ({
                ...prev,
                id: userData.id || userData._id,
                name: userData.name,
                email: userData.email,
                age: userData.age,
                dob: userData.dateOfBirth
              }));
            }
            
            return { success: true, user: userData };
          }
          
          return { success: false, message: response.message || 'Login failed' };
        } catch (apiError) {
          console.error('API login error:', apiError);
          // Fall through to mock login
        }
      }
      
      // Mock login for development
      const mockUsers = {
        'patient@demo.com': { 
          id: 'patient_001', 
          name: 'John Doe', 
          email: 'patient@demo.com', 
          role: 'patient',
          age: 72,
          dateOfBirth: '1954-03-15'
        },
        'caregiver@demo.com': { 
          id: 'caregiver_001', 
          name: 'Jane Smith', 
          email: 'caregiver@demo.com', 
          role: 'caregiver' 
        },
        'doctor@demo.com': { 
          id: 'doctor_001', 
          name: 'Dr. Emily Johnson', 
          email: 'doctor@demo.com', 
          role: 'doctor' 
        }
      };
      
      const userData = mockUsers[email.toLowerCase()];
      
      if (userData && password === 'demo123') {
        const mockToken = 'mock_token_' + Date.now();
        
        localStorage.setItem('healthease_auth_token', mockToken);
        localStorage.setItem('healthease_user', JSON.stringify(userData));
        
        setAuthToken(mockToken);
        setUser(userData);
        setIsAuthenticated(true);
        setUserRole(userData.role);
        
        if (userData.role === 'patient') {
          setPatientInfo(prev => ({
            ...prev,
            ...userData
          }));
        }
        
        return { success: true, user: userData };
      }
      
      return { success: false, message: 'Invalid email or password' };
    } catch (err) {
      setError(err.message || 'Login failed');
      console.error('Login error:', err);
      return { success: false, message: err.message || 'Login failed' };
    } finally {
      setAuthLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setAuthLoading(true);
      setError(null);

      // Try API registration
      if (!apiService.USE_MOCK_API) {
        try {
          const response = await apiService.auth.register(userData);
          
          if (response.success) {
            return { success: true, message: 'Registration successful' };
          }
          
          return { success: false, message: response.message || 'Registration failed' };
        } catch (apiError) {
          console.error('API registration error:', apiError);
          // Fall through to mock registration
        }
      }
      
      // Mock registration for development
      console.log('Mock registration:', userData);
      return { 
        success: true, 
        message: 'Account created successfully (mock mode)' 
      };
    } catch (err) {
      setError(err.message || 'Registration failed');
      console.error('Registration error:', err);
      return { success: false, message: err.message || 'Registration failed' };
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = async () => {
    try {
      // Try API logout
      if (!apiService.USE_MOCK_API && authToken) {
        try {
          await apiService.auth.logout();
        } catch (apiError) {
          console.error('API logout error:', apiError);
        }
      }
      
      // Clear auth state
      setAuthToken(null);
      setUser(null);
      setIsAuthenticated(false);
      setUserRole('patient');
      
      // Clear localStorage
      localStorage.removeItem('healthease_auth_token');
      localStorage.removeItem('healthease_user');
      
      // Optionally clear all data
      clearAllData();
      
      return { success: true };
    } catch (err) {
      console.error('Logout error:', err);
      return { success: false, message: err.message };
    }
  };

  // Save vitals to localStorage and state
  const updateVitals = async (vitals) => {
    try {
      setLoading(true);
      setError(null);

      // Try to submit to backend if not using mock API
      if (!apiService.USE_MOCK_API) {
        try {
          await apiService.vitals.submit({
            patientId: user?.id || user?._id || patientInfo.id,
            ...vitals
          });
        } catch (apiError) {
          console.error('API error, using localStorage:', apiError);
          // Continue with localStorage even if API fails
        }
      }

      // Update local state and localStorage
      setCurrentVitals(vitals);
      localStorage.setItem('careloop_vitals', JSON.stringify(vitals));
      
      // Add to vitals history
      const historyEntry = {
        ...vitals,
        timestamp: new Date().toISOString(),
        id: Date.now().toString()
      };
      const updatedHistory = [historyEntry, ...vitalsHistory].slice(0, 1000);
      setVitalsHistory(updatedHistory);
      localStorage.setItem('careloop_vitals_history', JSON.stringify(updatedHistory));
    } catch (err) {
      setError(err.message || 'Failed to update vitals');
      console.error('Error updating vitals:', err);
    } finally {
      setLoading(false);
    }
  };

  // Save risk analysis
  const updateRiskAnalysis = (risk) => {
    setRiskAnalysis(risk);
    localStorage.setItem('careloop_risk', JSON.stringify(risk));
  };

  // Add new alert
  const addAlert = async (alert) => {
    try {
      setLoading(true);
      setError(null);

      // Try to create alert via API
      if (!apiService.USE_MOCK_API) {
        try {
          await apiService.alerts.create({
            patientId: user?.id || user?._id || patientInfo.id,
            ...alert
          });
        } catch (apiError) {
          console.error('API error, using localStorage:', apiError);
        }
      }

      // Update local state
      const updatedAlerts = [alert, ...alerts].slice(0, 50);
      setAlerts(updatedAlerts);
      localStorage.setItem('careloop_alerts', JSON.stringify(updatedAlerts));
    } catch (err) {
      setError(err.message || 'Failed to add alert');
      console.error('Error adding alert:', err);
    } finally {
      setLoading(false);
    }
  };

  // Update patient info
  const updatePatientInfo = async (info) => {
    try {
      setLoading(true);
      setError(null);

      // Try to update via API
      if (!apiService.USE_MOCK_API) {
        try {
          await apiService.patient.updateProfile(user?.id || user?._id || patientInfo.id, info);
        } catch (apiError) {
          console.error('API error, using localStorage:', apiError);
        }
      }

      setPatientInfo(info);
      localStorage.setItem('careloop_patient', JSON.stringify(info));
    } catch (err) {
      setError(err.message || 'Failed to update patient info');
      console.error('Error updating patient info:', err);
    } finally {
      setLoading(false);
    }
  };

  // Caregiver management
  const addCaregiver = async (caregiver) => {
    try {
      setLoading(true);
      setError(null);

      // Try to add via API
      if (!apiService.USE_MOCK_API) {
        try {
          const result = await apiService.patient.addCaregiver(user?.id || user?._id || patientInfo.id, caregiver);
          caregiver = result.caregiver || { ...caregiver, id: result.id };
        } catch (apiError) {
          console.error('API error, using localStorage:', apiError);
          caregiver = { ...caregiver, id: Date.now().toString() };
        }
      } else {
        caregiver = { ...caregiver, id: Date.now().toString() };
      }

      const updatedCaregivers = [...caregivers, caregiver];
      setCaregivers(updatedCaregivers);
      localStorage.setItem('careloop_caregivers', JSON.stringify(updatedCaregivers));
    } catch (err) {
      setError(err.message || 'Failed to add caregiver');
      console.error('Error adding caregiver:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateCaregiver = async (caregiverId, updates) => {
    try {
      setLoading(true);
      setError(null);

      // Try to update via API
      if (!apiService.USE_MOCK_API) {
        try {
          await apiService.patient.updateCaregiver(user?.id || user?._id || patientInfo.id, caregiverId, updates);
        } catch (apiError) {
          console.error('API error, using localStorage:', apiError);
        }
      }

      const updatedCaregivers = caregivers.map(cg =>
        cg.id === caregiverId ? { ...cg, ...updates } : cg
      );
      setCaregivers(updatedCaregivers);
      localStorage.setItem('careloop_caregivers', JSON.stringify(updatedCaregivers));
    } catch (err) {
      setError(err.message || 'Failed to update caregiver');
      console.error('Error updating caregiver:', err);
    } finally {
      setLoading(false);
    }
  };

  const removeCaregiver = async (caregiverId) => {
    try {
      setLoading(true);
      setError(null);

      // Try to remove via API
      if (!apiService.USE_MOCK_API) {
        try {
          await apiService.patient.removeCaregiver(user?.id || user?._id || patientInfo.id, caregiverId);
        } catch (apiError) {
          console.error('API error, using localStorage:', apiError);
        }
      }

      const updatedCaregivers = caregivers.filter(cg => cg.id !== caregiverId);
      setCaregivers(updatedCaregivers);
      localStorage.setItem('careloop_caregivers', JSON.stringify(updatedCaregivers));
    } catch (err) {
      setError(err.message || 'Failed to remove caregiver');
      console.error('Error removing caregiver:', err);
    } finally {
      setLoading(false);
    }
  };

  // Medical history management
  const updateMedicalHistory = (history) => {
    setMedicalHistory(history);
    localStorage.setItem('careloop_medical_history', JSON.stringify(history));
  };

  const addMedication = async (medication) => {
    try {
      setLoading(true);
      setError(null);

      // Try to add via API
      if (!apiService.USE_MOCK_API) {
        try {
          const result = await apiService.medicalHistory.addMedication(patientInfo.id, medication);
          medication = result.medication || { ...medication, id: result.id };
        } catch (apiError) {
          console.error('API error, using localStorage:', apiError);
          medication = { ...medication, id: Date.now().toString() };
        }
      } else {
        medication = { ...medication, id: Date.now().toString() };
      }

      const updated = {
        ...medicalHistory,
        medications: [...medicalHistory.medications, medication]
      };
      setMedicalHistory(updated);
      localStorage.setItem('careloop_medical_history', JSON.stringify(updated));
    } catch (err) {
      setError(err.message || 'Failed to add medication');
      console.error('Error adding medication:', err);
    } finally {
      setLoading(false);
    }
  };

  const addAllergy = async (allergy) => {
    try {
      setLoading(true);
      setError(null);

      // Try to add via API
      if (!apiService.USE_MOCK_API) {
        try {
          const result = await apiService.medicalHistory.addAllergy(patientInfo.id, allergy);
          allergy = result.allergy || { ...allergy, id: result.id };
        } catch (apiError) {
          console.error('API error, using localStorage:', apiError);
          allergy = { ...allergy, id: Date.now().toString() };
        }
      } else {
        allergy = { ...allergy, id: Date.now().toString() };
      }

      const updated = {
        ...medicalHistory,
        allergies: [...medicalHistory.allergies, allergy]
      };
      setMedicalHistory(updated);
      localStorage.setItem('careloop_medical_history', JSON.stringify(updated));
    } catch (err) {
      setError(err.message || 'Failed to add allergy');
      console.error('Error adding allergy:', err);
    } finally {
      setLoading(false);
    }
  };

  const addCondition = async (condition) => {
    try {
      setLoading(true);
      setError(null);

      // Try to add via API
      if (!apiService.USE_MOCK_API) {
        try {
          const result = await apiService.medicalHistory.addCondition(patientInfo.id, condition);
          condition = result.condition || { ...condition, id: result.id };
        } catch (apiError) {
          console.error('API error, using localStorage:', apiError);
          condition = { ...condition, id: Date.now().toString() };
        }
      } else {
        condition = { ...condition, id: Date.now().toString() };
      }

      const updated = {
        ...medicalHistory,
        conditions: [...(medicalHistory.conditions || []), condition]
      };
      setMedicalHistory(updated);
      localStorage.setItem('careloop_medical_history', JSON.stringify(updated));
    } catch (err) {
      setError(err.message || 'Failed to add condition');
      console.error('Error adding condition:', err);
    } finally {
      setLoading(false);
    }
  };

  const addHospitalization = async (hospitalization) => {
    try {
      setLoading(true);
      setError(null);

      // Try to add via API
      if (!apiService.USE_MOCK_API) {
        try {
          const result = await apiService.medicalHistory.addHospitalization(patientInfo.id, hospitalization);
          hospitalization = result.hospitalization || { ...hospitalization, id: result.id };
        } catch (apiError) {
          console.error('API error, using localStorage:', apiError);
          hospitalization = { ...hospitalization, id: Date.now().toString() };
        }
      } else {
        hospitalization = { ...hospitalization, id: Date.now().toString() };
      }

      const updated = {
        ...medicalHistory,
        hospitalizations: [...(medicalHistory.hospitalizations || []), hospitalization]
      };
      setMedicalHistory(updated);
      localStorage.setItem('careloop_medical_history', JSON.stringify(updated));
    } catch (err) {
      setError(err.message || 'Failed to add hospitalization');
      console.error('Error adding hospitalization:', err);
    } finally {
      setLoading(false);
    }
  };

  const addFamilyHistory = async (familyHistoryItem) => {
    try {
      setLoading(true);
      setError(null);

      // Try to add via API
      if (!apiService.USE_MOCK_API) {
        try {
          const result = await apiService.medicalHistory.addFamilyHistory(patientInfo.id, familyHistoryItem);
          familyHistoryItem = result.familyHistoryItem || { ...familyHistoryItem, id: result.id };
        } catch (apiError) {
          console.error('API error, using localStorage:', apiError);
          familyHistoryItem = { ...familyHistoryItem, id: Date.now().toString() };
        }
      } else {
        familyHistoryItem = { ...familyHistoryItem, id: Date.now().toString() };
      }

      const updated = {
        ...medicalHistory,
        familyHistory: [...(medicalHistory.familyHistory || []), familyHistoryItem]
      };
      setMedicalHistory(updated);
      localStorage.setItem('careloop_medical_history', JSON.stringify(updated));
    } catch (err) {
      setError(err.message || 'Failed to add family history');
      console.error('Error adding family history:', err);
    } finally {
      setLoading(false);
    }
  };

  const addImmunization = async (immunization) => {
    try {
      setLoading(true);
      setError(null);

      // Try to add via API
      if (!apiService.USE_MOCK_API) {
        try {
          const result = await apiService.medicalHistory.addImmunization(patientInfo.id, immunization);
          immunization = result.immunization || { ...immunization, id: result.id };
        } catch (apiError) {
          console.error('API error, using localStorage:', apiError);
          immunization = { ...immunization, id: Date.now().toString() };
        }
      } else {
        immunization = { ...immunization, id: Date.now().toString() };
      }

      const updated = {
        ...medicalHistory,
        immunizations: [...(medicalHistory.immunizations || []), immunization]
      };
      setMedicalHistory(updated);
      localStorage.setItem('careloop_medical_history', JSON.stringify(updated));
    } catch (err) {
      setError(err.message || 'Failed to add immunization');
      console.error('Error adding immunization:', err);
    } finally {
      setLoading(false);
    }
  };

  // Emergency contacts management
  const addEmergencyContact = async (contact) => {
    try {
      setLoading(true);
      setError(null);

      // Try to add via API
      if (!apiService.USE_MOCK_API) {
        try {
          const result = await apiService.emergency.addContact(patientInfo.id, contact);
          contact = result.contact || { ...contact, id: result.id };
        } catch (apiError) {
          console.error('API error, using localStorage:', apiError);
          contact = { ...contact, id: Date.now().toString() };
        }
      } else {
        contact = { ...contact, id: Date.now().toString() };
      }

      const updatedContacts = [...emergencyContacts, contact];
      setEmergencyContacts(updatedContacts);
      localStorage.setItem('careloop_emergency_contacts', JSON.stringify(updatedContacts));
    } catch (err) {
      setError(err.message || 'Failed to add emergency contact');
      console.error('Error adding emergency contact:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateEmergencyContact = async (contactId, updates) => {
    try {
      setLoading(true);
      setError(null);

      // Try to update via API
      if (!apiService.USE_MOCK_API) {
        try {
          await apiService.emergency.updateContact(patientInfo.id, contactId, updates);
        } catch (apiError) {
          console.error('API error, using localStorage:', apiError);
        }
      }

      const updatedContacts = emergencyContacts.map(c =>
        c.id === contactId ? { ...c, ...updates } : c
      );
      setEmergencyContacts(updatedContacts);
      localStorage.setItem('careloop_emergency_contacts', JSON.stringify(updatedContacts));
    } catch (err) {
      setError(err.message || 'Failed to update emergency contact');
      console.error('Error updating emergency contact:', err);
    } finally {
      setLoading(false);
    }
  };

  const removeEmergencyContact = async (contactId) => {
    try {
      setLoading(true);
      setError(null);

      // Try to remove via API
      if (!apiService.USE_MOCK_API) {
        try {
          await apiService.emergency.deleteContact(patientInfo.id, contactId);
        } catch (apiError) {
          console.error('API error, using localStorage:', apiError);
        }
      }

      const updatedContacts = emergencyContacts.filter(c => c.id !== contactId);
      setEmergencyContacts(updatedContacts);
      localStorage.setItem('careloop_emergency_contacts', JSON.stringify(updatedContacts));
    } catch (err) {
      setError(err.message || 'Failed to remove emergency contact');
      console.error('Error removing emergency contact:', err);
    } finally {
      setLoading(false);
    }
  };

  // Switch user role
  const switchRole = (role) => {
    setUserRole(role);
    localStorage.setItem('healthease_user_role', role);
  };

  // Clear all data
  const clearAllData = () => {
    setCurrentVitals(null);
    setRiskAnalysis(null);
    setAlerts([]);
    setCaregivers([]);
    setVitalsHistory([]);
    setEmergencyContacts([]);
    setMedicalHistory({
      patientInfo: {
        name: 'John Doe',
        dob: '1954-03-15',
        bloodType: 'O+'
      },
      conditions: [],
      medications: [],
      allergies: [],
      hospitalizations: [],
      familyHistory: [],
      immunizations: []
    });
    localStorage.removeItem('healthease_vitals');
    localStorage.removeItem('healthease_risk');
    localStorage.removeItem('healthease_alerts');
    localStorage.removeItem('healthease_caregivers');
    localStorage.removeItem('healthease_medical_history');
    localStorage.removeItem('healthease_vitals_history');
    localStorage.removeItem('healthease_emergency_contacts');
  };

  const value = {
    // Authentication
    isAuthenticated,
    user,
    authToken,
    authLoading,
    login,
    register,
    logout,
    
    // Legacy/compatibility
    userRole,
    switchRole,
    
    // Health data
    currentVitals,
    riskAnalysis,
    alerts,
    vitalsHistory,
    emergencyContacts,
    patientInfo,
    caregivers,
    medicalHistory,
    loading,
    error,
    updateVitals,
    updateRiskAnalysis,
    addAlert,
    updatePatientInfo,
    addCaregiver,
    updateCaregiver,
    removeCaregiver,
    updateMedicalHistory,
    addMedication,
    addAllergy,
    addCondition,
    addHospitalization,
    addFamilyHistory,
    addImmunization,
    addEmergencyContact,
    updateEmergencyContact,
    removeEmergencyContact,
    clearAllData
  };

  return (
    <HealthDataContext.Provider value={value}>
      {children}
    </HealthDataContext.Provider>
  );
};
