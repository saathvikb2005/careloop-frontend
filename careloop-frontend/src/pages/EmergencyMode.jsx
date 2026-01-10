import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./EmergencyMode.css";
import { 
  callAmbulance, 
  sendNotification, 
  getEmergencyContacts,
  mockTriggerEmergency,
  mockSendNotification,
  dispatchAmbulance,
  transmitToER,
  activateEmergencyWithDelay,
  activateEmergency,
  sendTestEmergencyNotification,
  USE_MOCK_API 
} from "../services/api";
import { formatVitals, formatTimestamp } from "../utils/helpers";
import { validateEmergencyData, validateUserId } from "../utils/dataValidator";
import { getCurrentLocation, reverseGeocode, findNearestHospitals, formatCoordinates, generateMapsLink } from "../services/LocationService";
import Button from "../components/Button";
import Card from "../components/Card";
import Header from "../components/Header";
import Breadcrumbs from "../components/Breadcrumbs";
import AmbulanceHelp from "../components/AmbulanceHelp";
import { useHealthData } from "../context/HealthDataContext";

const EmergencyMode = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentVitals, riskAnalysis, alerts, patientInfo, medicalHistory, user } = useHealthData();
  
  // Get vitals and alert data from navigation state (if coming from AddVitals) or context
  const stateData = location.state || {};
  const [vitals, setVitals] = useState(stateData.vitals || currentVitals || null);
  const [alert, setAlert] = useState(stateData.alert || alerts[0] || null);
  const [ambulanceDispatched, setAmbulanceDispatched] = useState(stateData.ambulanceDispatched || false);
  
  // Geolocation state
  const [patientLocation, setPatientLocation] = useState(null);
  const [locationAddress, setLocationAddress] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [nearestHospitals, setNearestHospitals] = useState([]);
  const [loadingLocation, setLoadingLocation] = useState(true);
  
  const [emergencyStatus, setEmergencyStatus] = useState({
    caregiverNotified: false,
    doctorNotified: false,
    ambulanceCalled: ambulanceDispatched,
    hospitalAlerted: false
  });
  
  const [countdown, setCountdown] = useState(10);
  const [autoDispatchEnabled, setAutoDispatchEnabled] = useState(true);

  // Get patient location immediately when emergency mode is activated
  useEffect(() => {
    const getLocation = async () => {
      try {
        console.log('📍 Getting patient location for emergency...');
        const locationData = await getCurrentLocation({ enableHighAccuracy: true, timeout: 5000 });
        
        setPatientLocation(locationData);
        console.log('✅ Location acquired:', formatCoordinates(locationData.latitude, locationData.longitude));
        
        // Reverse geocode to get address
        const address = await reverseGeocode(locationData.latitude, locationData.longitude);
        setLocationAddress(address);
        console.log('✅ Address:', address.formattedAddress);
        
        // Find nearest hospitals
        const specialty = alert?.specialty?.specialty || 'emergency';
        const hospitals = await findNearestHospitals(
          { latitude: locationData.latitude, longitude: locationData.longitude },
          specialty,
          10 // 10km radius
        );
        setNearestHospitals(hospitals.slice(0, 3)); // Top 3 nearest
        console.log(`✅ Found ${hospitals.length} nearby hospitals`);
        
        setLoadingLocation(false);
      } catch (error) {
        console.error('❌ Failed to get location:', error);
        setLocationError(error.message);
        setLoadingLocation(false);
      }
    };

    getLocation();
  }, [alert]);

  // Auto-dispatch ambulance countdown (only if not already dispatched)
  useEffect(() => {
    if (!ambulanceDispatched && autoDispatchEnabled && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (!ambulanceDispatched && autoDispatchEnabled && countdown === 0) {
      handleCallAmbulance(true); // Auto-dispatch
    }
  }, [countdown, ambulanceDispatched, autoDispatchEnabled]);

  const handleCallAmbulance = async (isAuto = false) => {
    if (emergencyStatus.ambulanceCalled) return;
    
    try {
      console.log('� Activating emergency mode with notifications...');
      
      // Validate user ID before proceeding
      const userId = validateUserId({ user_id: user?.id, patientId: patientInfo?.id }, 'EmergencyMode.handleCallAmbulance');
      if (!userId) {
        throw new Error('Cannot activate emergency: No valid user ID available. Please log in again.');
      }
      
      // Prepare emergency data for backend activation
      const emergencyData = {
        emergency_type: alert?.specialty?.specialty || 'medical_emergency',
        severity: 'critical',
        location: patientLocation ? {
          latitude: patientLocation.latitude,
          longitude: patientLocation.longitude,
          address: locationAddress?.formattedAddress || 'Location unavailable',
          accuracy: patientLocation.accuracy
        } : {
          latitude: 12.9716,
          longitude: 77.5946,
          address: 'Location unavailable - using default coordinates'
        },
        vitals: vitals ? Object.entries(vitals).map(([type, data]) => ({
          type: type.replace(/([A-Z])/g, ' $1').toLowerCase().replace(/^\w/, c => c.toUpperCase()),
          value: data.value,
          unit: data.unit,
          status: data.status || 'normal',
          timestamp: new Date().toISOString()
        })) : [],
        description: isAuto 
          ? `🚨 AUTOMATIC EMERGENCY: 10-second countdown completed. Patient needs immediate assistance.`
          : `🚨 MANUAL EMERGENCY: Emergency button activated. Patient needs immediate help.`,
        patient_vitals: vitals || {},
        urgency: 'critical',
        dispatchType: isAuto ? 'automatic' : 'manual',
        timestamp: new Date().toISOString()
      };

      console.log('📤 Sending emergency activation request to backend...', emergencyData);
      
      // Call backend to activate emergency and send EMAIL + SMS notifications
      const response = await activateEmergency(emergencyData);
      
      console.log('✅ Emergency activated successfully:', response);
      console.log('📧 Email and SMS notifications are being sent by backend...');
      
      // Transmit data to nearest ER
      if (nearestHospitals.length > 0) {
        try {
          await transmitToER({
            hospitalId: nearestHospitals[0].id,
            patientId: userId,
            vitals: vitals || {},
            medicalHistory: {
              conditions: medicalHistory.conditions || [],
              medications: medicalHistory.medications || [],
              allergies: medicalHistory.allergies || []
            },
            location: patientLocation,
            estimatedArrival: nearestHospitals[0].eta + ' minutes'
          });
          
          setEmergencyStatus(prev => ({ ...prev, hospitalAlerted: true }));
        } catch (erError) {
          console.error('Failed to transmit to ER:', erError);
          // Continue even if ER transmission fails
        }
      }
      
      setEmergencyStatus(prev => ({ ...prev, ambulanceCalled: true, caregiverNotified: true, doctorNotified: true }));
      setAmbulanceDispatched(true);
      
      const notificationMessage = isAuto 
        ? `🚨 EMERGENCY ACTIVATED!\n\n✅ Ambulance dispatched to ${locationAddress?.formattedAddress || 'your location'}\n📧 Email notifications sent to emergency contacts\n📱 SMS messages sent to caregivers\n🏥 Hospital alerted\n\nHelp is on the way!`
        : `🚑 EMERGENCY SERVICES CALLED!\n\n✅ Location: ${locationAddress?.formattedAddress || 'your location'}\n📧 Email notifications sent immediately\n📱 SMS messages sent to all contacts\n🏥 Hospital has been notified\n\nStay calm, help is coming!`;
      
      alert(notificationMessage);
    } catch (error) {
      console.error('Error activating emergency:', error);
      alert('Failed to activate emergency. Please call emergency services directly: 112 (India)');
    }
  };

  const handleCallCaregiver = async () => {
    if (emergencyStatus.caregiverNotified) return;
    
    try {
      const sendNotificationFn = USE_MOCK_API ? mockSendNotification : sendNotification;
      
      await sendNotificationFn({
        recipients: ['caregiver'],
        type: 'emergency_call',
        message: 'EMERGENCY: Patient needs immediate assistance',
        vitals: vitals || {},
        priority: 'urgent'
      });
      
      setEmergencyStatus(prev => ({ ...prev, caregiverNotified: true }));
      alert('📞 Caregiver has been notified and will be called shortly.');
    } catch (error) {
      console.error('Error notifying caregiver:', error);
      alert('Failed to notify caregiver. Please call manually.');
    }
  };

  const handleCallDoctor = async () => {
    if (emergencyStatus.doctorNotified) return;
    
    try {
      const sendNotificationFn = USE_MOCK_API ? mockSendNotification : sendNotification;
      
      await sendNotificationFn({
        recipients: ['doctor'],
        type: 'emergency_call',
        message: 'EMERGENCY: Patient in critical condition',
        vitals: vitals || {},
        alert: alert,
        priority: 'critical'
      });
      
      setEmergencyStatus(prev => ({ ...prev, doctorNotified: true }));
      alert('📞 Doctor has been notified and will call you shortly.');
    } catch (error) {
      console.error('Error notifying doctor:', error);
      alert('Failed to notify doctor. Please call manually.');
    }
  };

  const handleCancelAutoDispatch = () => {
    setAutoDispatchEnabled(false);
    alert('Auto-dispatch cancelled. You can still manually call ambulance if needed.');
  };

  return (
    <>
      <Header showNav={false} />
      <Breadcrumbs />
      <div className="emergency-container">
        <div className="emergency-header">
          <h1 className="emergency-title">🚨 EMERGENCY ACTIVATED</h1>
          <p className="emergency-subtitle">Help is on the way</p>
        </div>

        {/* Auto-Dispatch Countdown */}
        {!ambulanceDispatched && autoDispatchEnabled && (
          <Card className="countdown-card" variant="elevated">
            <div className="countdown-display">
              <div className="countdown-number">{countdown}</div>
              <p className="countdown-text">
                Ambulance will be automatically dispatched in {countdown} seconds
              </p>
              <Button 
                variant="warning"
                onClick={handleCancelAutoDispatch}
                size="small"
              >
                Cancel Auto-Dispatch
              </Button>
            </div>
          </Card>
        )}

        {/* Ambulance Status */}
        {ambulanceDispatched && (
          <Card className="ambulance-status-card" variant="elevated">
            <div className="status-success">
              <span className="status-icon">✅</span>
              <div>
                <h3>Ambulance Dispatched</h3>
                <p>ETA: 8-12 minutes</p>
                <p className="status-detail">
                  Emergency responders have your location, vital signs, and medical history
                </p>
                {emergencyStatus.hospitalAlerted && (
                  <p className="status-detail">
                    ✅ Nearest ER has been notified and is preparing for your arrival
                  </p>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* Patient Location */}
        {loadingLocation && (
          <Card className="location-card" variant="bordered">
            <h3>📍 Getting Your Location...</h3>
            <p>Please allow location access for faster emergency response</p>
          </Card>
        )}

        {patientLocation && locationAddress && (
          <Card className="location-card" variant="bordered">
            <h3>📍 Your Location</h3>
            <p className="location-address">{locationAddress.formattedAddress}</p>
            <p className="location-coords">
              {formatCoordinates(patientLocation.latitude, patientLocation.longitude)}
              <span className="accuracy-badge">±{Math.round(patientLocation.accuracy)}m</span>
            </p>
            <a 
              href={generateMapsLink(patientLocation.latitude, patientLocation.longitude)} 
              target="_blank" 
              rel="noopener noreferrer"
              className="maps-link"
            >
              Open in Google Maps →
            </a>
          </Card>
        )}

        {locationError && (
          <Card className="location-error-card" variant="bordered">
            <h3>⚠️ Location Unavailable</h3>
            <p>{locationError}</p>
            <p className="error-instruction">
              Please enable location services and refresh, or provide your address manually to emergency services.
            </p>
          </Card>
        )}

        {/* Nearest Hospitals */}
        {nearestHospitals.length > 0 && (
          <Card className="hospitals-card" variant="bordered">
            <h3>🏥 Nearest Hospitals ({alert?.specialty?.specialty || 'Emergency'})</h3>
            <div className="hospitals-list">
              {nearestHospitals.map((hospital, index) => (
                <div key={hospital.id} className={`hospital-item ${index === 0 ? 'primary' : ''}`}>
                  <div className="hospital-info">
                    <h4>
                      {hospital.name}
                      {index === 0 && <span className="primary-badge">PRIMARY</span>}
                    </h4>
                    <p className="hospital-address">{hospital.address}</p>
                    <div className="hospital-details">
                      <span className="hospital-distance">📍 {hospital.distanceText}</span>
                      <span className="hospital-eta">🕐 {hospital.etaText}</span>
                      {hospital.hasBeds && <span className="beds-available">✅ Beds Available</span>}
                    </div>
                    <a href={`tel:${hospital.phone}`} className="hospital-phone">
                      📞 {hospital.phone}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Critical Medical Information for First Responders */}
        <Card className="medical-info-card" variant="elevated">
          <h3>🏥 Critical Medical Information (For First Responders)</h3>
          
          {/* Allergies */}
          {medicalHistory.allergies && medicalHistory.allergies.length > 0 ? (
            <div className="info-section allergies-section">
              <h4>⚠️ ALLERGIES</h4>
              <ul className="info-list critical">
                {medicalHistory.allergies.map((allergy, idx) => (
                  <li key={idx} className="allergy-item">
                    <strong>{allergy.allergen}</strong>
                    {allergy.severity && <span className="severity-badge">{allergy.severity}</span>}
                    {allergy.reaction && <span className="reaction-text"> - {allergy.reaction}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="info-section">
              <h4>✅ No Known Allergies</h4>
            </div>
          )}

          {/* Current Medications */}
          {medicalHistory.medications && medicalHistory.medications.length > 0 && (
            <div className="info-section medications-section">
              <h4>💊 Current Medications</h4>
              <ul className="info-list">
                {medicalHistory.medications.map((med, idx) => (
                  <li key={idx} className="medication-item">
                    <strong>{med.name}</strong> - {med.dosage}
                    {med.frequency && <span> ({med.frequency})</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Medical Conditions */}
          {medicalHistory.conditions && medicalHistory.conditions.length > 0 && (
            <div className="info-section conditions-section">
              <h4>🩺 Medical Conditions</h4>
              <ul className="info-list">
                {medicalHistory.conditions.map((condition, idx) => (
                  <li key={idx}>{condition.name || condition}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Patient Demographics */}
          <div className="info-section demographics-section">
            <h4>👤 Patient Information</h4>
            <div className="demographics-grid">
              {patientInfo.age && <p><strong>Age:</strong> {patientInfo.age}</p>}
              {patientInfo.gender && <p><strong>Gender:</strong> {patientInfo.gender}</p>}
              {patientInfo.bloodType && <p><strong>Blood Type:</strong> {patientInfo.bloodType}</p>}
            </div>
          </div>
        </Card>

        {/* Last Known Vitals */}
        {vitals && (
          <Card className="vitals-box" title="Last Known Vitals" variant="bordered">
            <div className="vitals-grid-emergency">
              <div className="vital-item">
                <span className="vital-label">Blood Pressure</span>
                <span className="vital-value-emergency">
                  {vitals.systolic}/{vitals.diastolic} mmHg
                </span>
              </div>
              <div className="vital-item">
                <span className="vital-label">Heart Rate</span>
                <span className="vital-value-emergency">{vitals.heartRate} bpm</span>
              </div>
              <div className="vital-item">
                <span className="vital-label">SpO₂</span>
                <span className="vital-value-emergency">{vitals.spo2}%</span>
              </div>
              <div className="vital-item">
                <span className="vital-label">Blood Sugar</span>
                <span className="vital-value-emergency">{vitals.bloodSugar} mg/dL</span>
              </div>
            </div>
          </Card>
        )}

        {/* Alert Information */}
        {alert && alert.specialty && (
          <Card className="specialty-info-card">
            <h3>Medical Specialty Required</h3>
            <div className="specialty-details">
              <p><strong>Department:</strong> {alert.specialty.specialty}</p>
              <p><strong>Urgency:</strong> {alert.specialty.urgencyLevel}</p>
              <p><strong>Reason:</strong> {alert.specialty.reason}</p>
            </div>
          </Card>
        )}

        {/* Emergency Actions */}
        <div className="emergency-actions">
          <Button
            variant="danger"
            size="large"
            fullWidth
            onClick={() => handleCallAmbulance(false)}
            disabled={emergencyStatus.ambulanceCalled}
          >
            {emergencyStatus.ambulanceCalled ? '✓ Ambulance Called' : '🚑 Call Ambulance Now'}
          </Button>

          <Button
            variant="warning"
            size="large"
            fullWidth
            onClick={handleCallCaregiver}
            disabled={emergencyStatus.caregiverNotified}
          >
            {emergencyStatus.caregiverNotified ? '✓ Caregiver Notified' : '📞 Call Caregiver'}
          </Button>

          <Button
            variant="primary"
            size="large"
            fullWidth
            onClick={handleCallDoctor}
            disabled={emergencyStatus.doctorNotified}
          >
            {emergencyStatus.doctorNotified ? '✓ Doctor Notified' : '👨‍⚕️ Call Doctor'}
          </Button>
        </div>

        {/* Emergency Instructions */}
        <Card className="instructions-card">
          <h3>Emergency Instructions</h3>
          <ol className="instruction-list">
            <li>Stay calm and sit down in a safe location</li>
            <li>Keep your phone nearby and charged</li>
            <li>Unlock your front door if possible</li>
            <li>Do not eat or drink anything</li>
            <li>Write down any symptoms you're experiencing</li>
            <li>Have your medication list ready</li>
          </ol>
        </Card>

        {/* Manual Emergency Numbers */}
        <Card className="emergency-contacts-card" variant="bordered">
          <h3>Emergency Contacts</h3>
          <div className="contact-list">
            <a href="tel:911" className="emergency-link">
              <span className="contact-icon">🚑</span>
              <span>Call 911 (Emergency Services)</span>
            </a>
            <a href="tel:+1234567890" className="emergency-link">
              <span className="contact-icon">👨‍👩‍👦</span>
              <span>Call Family Member</span>
            </a>
          </div>
        </Card>

        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="back-to-dashboard"
        >
          ← Back to Dashboard
        </Button>
      </div>
      
      {/* Ambulance Help Component */}
      <AmbulanceHelp />
    </>
  );
};

export default EmergencyMode;
