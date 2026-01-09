import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from 'react-toastify';
import "./AddVitals.css";
import { 
  calculateOverallRisk, 
  generateAlert, 
  validateVitals,
  isEmergency 
} from "../utils/helpers";
import { 
  submitVitals, 
  createAlert, 
  sendNotification,
  triggerEmergency,
  mockSubmitVitals,
  mockCreateAlert,
  mockSendNotification,
  mockTriggerEmergency,
  USE_MOCK_API,
  getFitbitVitals,
  checkFitbitAuth,
  getDeviceVitals,
  checkDeviceStatus
} from "../services/api";
import { SEVERITY_LEVELS } from "../utils/constants";
import Button from "../components/Button";
import AlertItem from "../components/AlertItem";
import Header from "../components/Header";
import Breadcrumbs from "../components/Breadcrumbs";
import FitbitConnect from "../components/FitbitConnect";
import { useHealthData } from "../context/HealthDataContext";


const AddVitals = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { 
    updateVitals, 
    updateRiskAnalysis, 
    addAlert, 
    patientInfo, 
    user, 
    isAuthenticated 
  } = useHealthData();
  
  const [formData, setFormData] = useState({
    systolicBP: "",
    diastolicBP: "",
    heartRate: "",
    spo2: "",
    bloodSugar: "",
    loading: false,
  });

  const [fitbitStatus, setFitbitStatus] = useState({
    authenticated: false,
    loading: true,
  });

  const [editMode, setEditMode] = useState(false);
  const [fitbitFetched, setFitbitFetched] = useState(false);
  const [deviceFetched, setDeviceFetched] = useState(false);
  const [autoFetchEnabled, setAutoFetchEnabled] = useState(true);
  const [autoFetchInterval, setAutoFetchInterval] = useState(600000); // 10 minutes in ms
  const [lastFetchTime, setLastFetchTime] = useState(null);

  const [riskAnalysis, setRiskAnalysis] = useState(null);
  const [alertGenerated, setAlertGenerated] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  // Handle Fitbit OAuth callback
  useEffect(() => {
    const fitbitConnected = searchParams.get('fitbit_connected');
    const fitbitError = searchParams.get('fitbit_error');

    if (fitbitConnected === 'true') {
      toast.success('🎉 Successfully connected to Fitbit! You can now fetch your heart rate and SpO2 data.');
      
      // Update Fitbit status
      setFitbitStatus({
        authenticated: true,
        loading: false,
      });

      // Clear URL parameters
      setSearchParams({});

      // Auto-fetch Fitbit data after 2 seconds
      setTimeout(() => {
        handleFetchFitbit();
      }, 2000);
    }

    if (fitbitError) {
      toast.error('❌ Failed to connect to Fitbit. Please try again.');
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  // Auto-fetch functionality - runs on mount and at intervals
  useEffect(() => {
    const fetchAllData = async () => {
      if (!autoFetchEnabled) return;

      console.log('Auto-fetching vitals data...');
      
      // Fetch from Fitbit if authenticated (includes Heart Rate and SpO2)
      if (fitbitStatus.authenticated) {
        console.log('✅ Auto-fetching Heart Rate & SpO2 from Fitbit...');
        await handleFetchFitbit();
      } else {
        console.log('⚠️ Fitbit not connected - skipping Heart Rate & SpO2 auto-fetch');
      }
      
      // Always fetch from medical devices (they're always "connected" in demo)
      console.log('✅ Auto-fetching BP & Blood Sugar from medical devices...');
      await handleFetchDevices();
      
      setLastFetchTime(new Date());
    };

    // Fetch immediately on mount
    const initialTimeout = setTimeout(() => {
      fetchAllData();
    }, 3000); // Wait 3 seconds for auth check

    // Set up interval for periodic fetching
    const intervalId = setInterval(() => {
      fetchAllData();
    }, autoFetchInterval);

    // Cleanup
    return () => {
      clearTimeout(initialTimeout);
      clearInterval(intervalId);
    };
  }, [autoFetchEnabled, autoFetchInterval, fitbitStatus.authenticated]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear validation error for this field
    if (validationErrors[e.target.name]) {
      setValidationErrors({
        ...validationErrors,
        [e.target.name]: null
      });
    }
  };

  const handleFetchFitbit = async () => {
    // Use loading state from form instead of status
    setFormData(prev => ({ ...prev, loading: true }));

    try {
      // Check authentication first
      const authStatus = await checkFitbitAuth();
      
      if (!authStatus.authenticated) {
        toast.error("❌ Please connect your Fitbit first using the button above");
        setFormData(prev => ({ ...prev, loading: false }));
        return;
      }

      // Fetch Fitbit vitals
      const fitbitData = await getFitbitVitals();
      
      console.log('Fitbit data received:', fitbitData); // Debug log
      
      // Auto-fill form with Fitbit data using functional update
      setFormData(prevData => ({
        ...prevData,
        heartRate: fitbitData.heartRate ? String(fitbitData.heartRate) : prevData.heartRate,
        spo2: fitbitData.spo2 ? String(fitbitData.spo2) : prevData.spo2,
        loading: false
      }));

      setFitbitFetched(true);
      toast.success(`✅ Fetched from Fitbit! Heart Rate: ${fitbitData.heartRate || 'N/A'}, SpO2: ${fitbitData.spo2 || 'N/A'}%. ${fitbitData.heartRate_note || fitbitData.spo2_note ? '(Using mock data for demo)' : ''}`);
    } catch (error) {
      console.error('Error fetching Fitbit data:', error);
      setFormData(prev => ({ ...prev, loading: false }));
      toast.error('❌ Error fetching data from Fitbit. Please try again.');
    }
  };

  const handleFitbitAuthChange = (authenticated) => {
    setFitbitStatus({
      authenticated,
      loading: false,
    });
  };

  const handleFetchDevices = async () => {
    setFormData(prev => ({ ...prev, loading: true }));

    try {
      // Fetch device vitals
      const deviceData = await getDeviceVitals();
      
      console.log('Device data received:', deviceData); // Debug log
      
      // Auto-fill form with device data using functional update
      setFormData(prevData => ({
        ...prevData,
        systolicBP: deviceData.bloodPressure?.systolic ? String(deviceData.bloodPressure.systolic) : prevData.systolicBP,
        diastolicBP: deviceData.bloodPressure?.diastolic ? String(deviceData.bloodPressure.diastolic) : prevData.diastolicBP,
        bloodSugar: deviceData.bloodSugar?.value ? String(deviceData.bloodSugar.value) : prevData.bloodSugar,
        loading: false
      }));

      setDeviceFetched(true);
      toast.success(`✅ Fetched from devices! BP: ${deviceData.bloodPressure?.systolic}/${deviceData.bloodPressure?.diastolic} mmHg, Blood Sugar: ${deviceData.bloodSugar?.value} mg/dL. ${deviceData.note || ''}`);
    } catch (error) {
      console.error('Error fetching device data:', error);
      setFormData(prev => ({ ...prev, loading: false }));
      toast.error(`❌ Failed to fetch from devices: ${error.message}`);
    }
  };

  const processVitalsAndAlerts = async (vitals) => {
    // Step 1: Calculate risk score and severity
    const riskAnalysis = calculateOverallRisk(vitals);
    setRiskAnalysis(riskAnalysis);
    updateRiskAnalysis(riskAnalysis); // Save to context

    // Step 2: Generate alert based on severity
    const alert = generateAlert(riskAnalysis, patientInfo);
    setAlertGenerated(alert);
    addAlert(alert); // Save to context and alert history

    // Step 3: Execute severity-based alert pipeline
    await executeSeverityPipeline(alert, riskAnalysis, vitals);

    return { riskAnalysis, alert };
  };

  const executeSeverityPipeline = async (alert, riskAnalysis, vitals) => {
    const { severity } = riskAnalysis;
    
    console.log(`🚨 Alert Level: ${severity.label} (${severity.percentage}%)`);
    console.log(`Actions: ${severity.actions.join(', ')}`);
    console.log(`Notify Roles: ${severity.notifyRoles.join(', ')}`);

    const submitAlertFn = USE_MOCK_API ? mockCreateAlert : createAlert;
    const sendNotificationFn = USE_MOCK_API ? mockSendNotification : sendNotification;
    const triggerEmergencyFn = USE_MOCK_API ? mockTriggerEmergency : triggerEmergency;

    try {
      // Save alert to backend
      await submitAlertFn(alert);

      // Execute actions based on severity level
      switch (severity.level) {
        case 0: // NORMAL
          console.log('✅ Normal readings - no alerts needed');
          break;

        case 1: // MILD (< 20%)
          console.log('📱 Alerting PATIENT only');
          await sendNotificationFn({
            recipients: ['patient'],
            alert,
            type: 'in_app',
            message: `Your vitals show mild concern. ${riskAnalysis.alerts[0]?.message || 'Please monitor closely.'}`
          });
          break;

        case 2: // MODERATE (< 40%)
          console.log('📱 Alerting PATIENT and CAREGIVER');
          await sendNotificationFn({
            recipients: ['patient', 'caregiver'],
            alert,
            type: 'sms',
            message: `Moderate risk detected. Vitals require attention.`
          });
          break;

        case 3: // HIGH (< 60%)
          console.log('🏥 Alerting SPECIALTY HOSPITAL + Patient + Caregiver');
          const specialty = alert.specialty;
          await sendNotificationFn({
            recipients: ['patient', 'caregiver', 'hospital'],
            alert,
            type: 'phone_call',
            message: `HIGH RISK: ${specialty?.specialty || 'Medical'} attention needed immediately.`,
            hospitalDepartment: specialty?.specialty,
            urgencyLevel: specialty?.urgencyLevel
          });
          break;

        case 4: // EMERGENCY (100%)
          console.log('🚑 EMERGENCY! Calling AMBULANCE automatically');
          await triggerEmergencyFn({
            alert,
            patientLocation: 'TODO: Get GPS coordinates', // TODO: Add geolocation
            vitals,
            medicalHistory: 'TODO: Fetch patient medical history',
            emergencyType: alert.specialty?.specialty || 'General Emergency',
            estimatedResponseTime: '8-12 minutes'
          });
          
          // Also notify all contacts
          await sendNotificationFn({
            recipients: ['patient', 'caregiver', 'hospital', 'ambulance', 'emergency_contacts'],
            alert,
            type: 'emergency_broadcast',
            message: 'EMERGENCY: Ambulance dispatched. Critical vitals detected.'
          });
          
          // Redirect to emergency mode
          setTimeout(() => {
            navigate('/emergency', { 
              state: { 
                vitals, 
                alert, 
                ambulanceDispatched: true 
              } 
            });
          }, 2000);
          break;

        default:
          console.log('Unknown severity level');
      }
    } catch (error) {
      console.error('Error in severity pipeline:', error);
      throw error;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormData(prev => ({ ...prev, loading: true }));
    setRiskAnalysis(null);
    setAlertGenerated(null);
    setValidationErrors({});

    // Convert form data to vitals object
    const vitals = {
      systolic: parseInt(formData.systolicBP),
      diastolic: parseInt(formData.diastolicBP),
      heartRate: parseInt(formData.heartRate),
      spo2: parseInt(formData.spo2),
      bloodSugar: parseInt(formData.bloodSugar)
    };

    // Validate vitals
    const validation = validateVitals(vitals);
    if (!validation.isValid) {
      setValidationErrors(validation.errors);
      setFormData(prev => ({ ...prev, loading: false }));
      toast.error("❌ Please correct the validation errors before submitting.");
      
      // Scroll to first error
      const firstErrorField = Object.keys(validation.errors)[0];
      const errorElement = document.querySelector(`input[name="${firstErrorField}BP"], input[name="${firstErrorField}"], input[name="${firstErrorField}Sugar"]`);
      if (errorElement) {
        errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        errorElement.focus();
      }
      
      return;
    }

    // Additional validation for required fields
    if (!vitals.systolic || !vitals.diastolic || !vitals.heartRate || !vitals.spo2 || !vitals.bloodSugar) {
      setFormData(prev => ({ ...prev, loading: false }));
      toast.error("❌ All fields are required. Please fill in all vital signs.");
      return;
    }

    // Check for NaN values
    if (isNaN(vitals.systolic) || isNaN(vitals.diastolic) || isNaN(vitals.heartRate) || 
        isNaN(vitals.spo2) || isNaN(vitals.bloodSugar)) {
      setFormData(prev => ({ ...prev, loading: false }));
      toast.error("❌ Please enter valid numeric values for all fields.");
      return;
    }

    try {
      // Submit vitals to backend
      const submitFn = USE_MOCK_API ? mockSubmitVitals : submitVitals;
      
      // Prepare data with both backend (snake_case) and frontend (camelCase) field names for compatibility
      const submitData = {
        // Backend schema fields
        systolic: vitals.systolic,
        diastolic: vitals.diastolic,
        heart_rate: vitals.heartRate, // Convert to backend field name
        spo2: vitals.spo2,
        blood_sugar: vitals.bloodSugar, // Convert to backend field name
        temperature: vitals.temperature,
        weight: vitals.weight,
        // Frontend compatibility fields
        heartRate: vitals.heartRate,
        bloodSugar: vitals.bloodSugar,
        // Metadata
        user_id: user?.id || user?._id || patientInfo?.id, // Backend field name
        patientId: user?.id || user?._id || patientInfo?.id, // Frontend compatibility
        patientLocation: 'TODO: Get GPS coordinates', // TODO: Use LocationService
        medicalHistory: 'TODO: Fetch patient medical history' // TODO: Fetch from context
      };
      await submitFn(submitData);

      // Save vitals to context
      updateVitals(vitals);

      // Process risk analysis and generate alerts
      const { riskAnalysis, alert } = await processVitalsAndAlerts(vitals);

      // Check if emergency
      if (isEmergency(vitals)) {
        toast.error("🚨 EMERGENCY DETECTED! Ambulance has been called automatically.");
      } else {
        toast.success(`✅ Vitals submitted successfully. Risk Level: ${riskAnalysis.severity.label}`);
      }
      
      setFormData(prev => ({ ...prev, loading: false }));

      // Reset form after successful submission (unless emergency)
      if (riskAnalysis.severity.level < 4) {
        setTimeout(() => {
          setFormData({
            systolicBP: "",
            diastolicBP: "",
            heartRate: "",
            spo2: "",
            bloodSugar: "",
            loading: false,
          });
          setValidationErrors({});
          setFitbitFetched(false);
          setDeviceFetched(false);
        }, 3000);
      }
    } catch (err) {
      console.error('Error submitting vitals:', err);
      setFormData(prev => ({ ...prev, loading: false }));
      toast.error("❌ Failed to submit vitals. Please try again.");
    }
  };

  return (
    <>
      <Header />
      <Breadcrumbs />
      <div className="add-vitals-container">
      <div className="top-actions">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          icon="←"
        >
          Back
        </Button>
        <h1 className="page-title">Add Vitals</h1>
      </div>

      {/* Fitbit Connection Status */}
      <FitbitConnect onAuthChange={handleFitbitAuthChange} />
      
      {/* Auto-Fetch Status Banner */}
      <div className="auto-fetch-banner">
        <div className="banner-content">
          <div className="banner-icon">🔄</div>
          <div className="banner-text">
            <strong>Auto-Fetch Active</strong>
            <p>
              Fetching {fitbitStatus.authenticated ? 'HR & SpO2 (Fitbit), ' : ''}BP & Blood Sugar (Devices) every {autoFetchInterval / 60000} minutes
              {lastFetchTime && ` • Last: ${lastFetchTime.toLocaleTimeString()}`}
            </p>
          </div>
          <button 
            className={`toggle-auto-fetch ${!autoFetchEnabled ? 'disabled' : ''}`}
            onClick={() => setAutoFetchEnabled(!autoFetchEnabled)}
          >
            {autoFetchEnabled ? '⏸️ Pause' : '▶️ Resume'}
          </button>
        </div>
      </div>

      <form className="vitals-form" onSubmit={handleSubmit}>
        <div className={`form-group ${deviceFetched && formData.systolicBP ? 'device-field' : ''}`}>
          <label>
            Systolic BP (mmHg)
            {deviceFetched && formData.systolicBP && (
              <span className="device-badge">🩺 BP Monitor {editMode && "(Editable)"}</span>
            )}
          </label>
          <input
            type="number"
            name="systolicBP"
            value={formData.systolicBP}
            onChange={handleChange}
            placeholder="e.g. 120"
            required
            min="40"
            max="250"
            readOnly={deviceFetched && !editMode}
            className={deviceFetched && !editMode ? 'readonly-field' : ''}
          />
          {validationErrors.systolic && (
            <span className="validation-error">{validationErrors.systolic}</span>
          )}
        </div>

        <div className={`form-group ${deviceFetched && formData.diastolicBP ? 'device-field' : ''}`}>
          <label>
            Diastolic BP (mmHg)
            {deviceFetched && formData.diastolicBP && (
              <span className="device-badge">🩺 BP Monitor {editMode && "(Editable)"}</span>
            )}
          </label>
          <input
            type="number"
            name="diastolicBP"
            value={formData.diastolicBP}
            onChange={handleChange}
            placeholder="e.g. 80"
            required
            min="30"
            max="150"
            readOnly={deviceFetched && !editMode}
            className={deviceFetched && !editMode ? 'readonly-field' : ''}
          />
          {validationErrors.diastolic && (
            <span className="validation-error">{validationErrors.diastolic}</span>
          )}
        </div>

        <div className={`form-group ${fitbitFetched && formData.heartRate ? 'fitbit-field' : ''}`}>
          <label>
            Heart Rate (bpm)
            {fitbitFetched && formData.heartRate && (
              <span className="fitbit-badge">⌚ Fitbit {editMode && "(Editable)"}</span>
            )}
          </label>
          <input
            type="number"
            name="heartRate"
            value={formData.heartRate}
            onChange={handleChange}
            placeholder="e.g. 72"
            required
            min="30"
            max="220"
            readOnly={fitbitFetched && !editMode}
            className={fitbitFetched && !editMode ? 'readonly-field' : ''}
          />
          {validationErrors.heartRate && (
            <span className="validation-error">{validationErrors.heartRate}</span>
          )}
        </div>

        <div className={`form-group ${fitbitFetched && formData.spo2 ? 'fitbit-field' : ''}`}>
          <label>
            SpO₂ (Oxygen Saturation %)
            {fitbitFetched && formData.spo2 && (
              <span className="fitbit-badge">⌚ Fitbit {editMode && "(Editable)"}</span>
            )}
          </label>
          <input
            type="number"
            name="spo2"
            value={formData.spo2}
            onChange={handleChange}
            placeholder="e.g. 98"
            required
            min="70"
            max="100"
            readOnly={fitbitFetched && !editMode}
            className={fitbitFetched && !editMode ? 'readonly-field' : ''}
          />
          {validationErrors.spo2 && (
            <span className="validation-error">{validationErrors.spo2}</span>
          )}
        </div>

        <div className={`form-group ${deviceFetched && formData.bloodSugar ? 'device-field' : ''}`}>
          <label>
            Blood Sugar (mg/dL)
            {deviceFetched && formData.bloodSugar && (
              <span className="device-badge">🩸 Glucose Meter {editMode && "(Editable)"}</span>
            )}
          </label>
          <input
            type="number"
            name="bloodSugar"
            value={formData.bloodSugar}
            onChange={handleChange}
            placeholder="e.g. 110"
            required
            min="40"
            max="500"
            readOnly={deviceFetched && !editMode}
            className={deviceFetched && !editMode ? 'readonly-field' : ''}
          />
          {validationErrors.bloodSugar && (
            <span className="validation-error">{validationErrors.bloodSugar}</span>
          )}
        </div>

        {/* Demo Mode Section - For Judges */}
        <div className="demo-mode-section">
          <h3 className="demo-title">🎯 Demo Mode (For Presentation)</h3>
          <div className="demo-controls">
            <Button
              type="button"
              onClick={() => setEditMode(!editMode)}
              variant={editMode ? "primary" : "secondary"}
              icon={editMode ? "🔓" : "✏️"}
            >
              {editMode ? "🔒 Lock Values" : "✏️ Enable Edit Mode"}
            </Button>
            <p className="demo-hint">
              {editMode 
                ? "Edit mode enabled - Modify any values to demonstrate different scenarios" 
                : "Enable edit mode to manually adjust values for demonstration"}
            </p>
          </div>
        </div>

        {/* Manual Fetch Controls - Bottom */}
        <div className="manual-fetch-section">
          <h3 className="manual-title">🔄 Manual Fetch (Optional)</h3>
          <div className="manual-controls">
            {fitbitStatus.authenticated && (
              <Button
                type="button"
                onClick={handleFetchFitbit}
                disabled={formData.loading}
                variant="secondary"
                icon="⌚"
              >
                Fetch from Fitbit
              </Button>
            )}
            <Button
              type="button"
              onClick={handleFetchDevices}
              disabled={formData.loading}
              variant="secondary"
              icon="🩺"
            >
              Fetch from Devices
            </Button>
            <div className="fetch-interval-control">
              <label>Auto-fetch interval:</label>
              <select 
                value={autoFetchInterval} 
                onChange={(e) => setAutoFetchInterval(Number(e.target.value))}
                className="interval-select"
              >
                <option value={60000}>1 minute</option>
                <option value={300000}>5 minutes</option>
                <option value={600000}>10 minutes</option>
                <option value={900000}>15 minutes</option>
                <option value={1800000}>30 minutes</option>
              </select>
            </div>
          </div>
        </div>

        <Button 
          type="submit" 
          variant="primary" 
          size="large"
          fullWidth
          loading={formData.loading}
        >
          {formData.loading ? "Analyzing..." : "Submit Vitals"}
        </Button>
      </form>

      {/* Display Risk Analysis */}
      {riskAnalysis && (
        <div className="risk-analysis-section">
          <h2>Risk Analysis</h2>
          <div className="risk-score-card" style={{ 
            borderColor: riskAnalysis.severity.color,
            background: `linear-gradient(135deg, ${riskAnalysis.severity.color}15, white)`
          }}>
            <div className="risk-score-header">
              <h3 style={{ color: riskAnalysis.severity.color }}>
                {riskAnalysis.severity.label}
              </h3>
              <div className="risk-score-value" style={{ color: riskAnalysis.severity.color }}>
                {riskAnalysis.overallScore}%
              </div>
            </div>
            
            {riskAnalysis.alerts.length > 0 && (
              <div className="risk-alerts">
                {riskAnalysis.alerts.map((alert, index) => (
                  <div key={index} className="risk-alert-item">
                    ⚠️ {alert.message}
                  </div>
                ))}
              </div>
            )}

            {riskAnalysis.criticalVitals.length > 0 && (
              <div className="critical-vitals-list">
                <h4>Critical Vitals:</h4>
                {riskAnalysis.criticalVitals.map((vital, index) => (
                  <div key={index} className="critical-vital">
                    <strong>{vital.type}:</strong> {vital.message}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Display Alert Details */}
      {alertGenerated && (
        <div className="alert-details-section">
          <h2>Alert Generated</h2>
          <AlertItem 
            alert={alertGenerated} 
            showActions={false}
          />
        </div>
      )}
      </div>
    </>
  );
};

export default AddVitals;
