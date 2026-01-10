import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./PatientDashboard.css";
import "../styles/quick-access.css";
import { calculateOverallRisk, formatVitals, formatTimestamp } from "../utils/helpers";
import { getLatestVitals, USE_MOCK_API } from "../services/api";
import Button from "../components/Button";
import Card from "../components/Card";
import Header from "../components/Header";
import Breadcrumbs from "../components/Breadcrumbs";
import { useHealthData } from "../context/HealthDataContext";

const PatientDashboard = () => {
  const navigate = useNavigate();
  const { 
    currentVitals, 
    riskAnalysis: contextRisk, 
    updateVitals, 
    updateRiskAnalysis, 
    user, 
    isAuthenticated,
    appointments,
    medications
  } = useHealthData();
  
  // State for real-time vitals and risk analysis
  const [vitals, setVitals] = useState(currentVitals);
  const [riskAnalysis, setRiskAnalysis] = useState(contextRisk);
  const [loading, setLoading] = useState(!currentVitals);
  const [lastUpdated, setLastUpdated] = useState(currentVitals?.timestamp || null);

  // Fetch latest vitals on component mount
  useEffect(() => {
    fetchLatestVitals();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchLatestVitals, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchLatestVitals = async () => {
    try {
      setLoading(true);
      
      // For now, use mock data if backend not available
      // TODO: Replace with actual API call when backend is ready
      if (USE_MOCK_API) {
        // Mock data simulating API response
        const mockVitals = {
          systolic: 130,
          diastolic: 85,
          heartRate: 78,
          spo2: 97,
          bloodSugar: 110,
          timestamp: new Date().toISOString()
        };
        
        setVitals(mockVitals);
        setLastUpdated(mockVitals.timestamp);
        updateVitals(mockVitals);
        
        // Calculate risk
        const analysis = calculateOverallRisk(mockVitals);
        setRiskAnalysis(analysis);
        updateRiskAnalysis(analysis);
      } else {
        const patientId = user?.id || user?._id || 'demo_patient'; // Use authenticated user ID
        const data = await getLatestVitals(patientId);
        
        setVitals(data.vitals);
        setLastUpdated(data.timestamp);
        updateVitals(data.vitals);
        
        // Calculate risk
        const analysis = calculateOverallRisk(data.vitals);
        setRiskAnalysis(analysis);
        updateRiskAnalysis(analysis);
      }
    } catch (error) {
      console.error('Error fetching vitals:', error);
      // Keep showing old data if available
    } finally {
      setLoading(false);
    }
  };

  const getRiskClass = (severity) => {
    if (!severity) return "risk-normal";
    const levelMap = {
      0: "risk-normal",
      1: "risk-mild",
      2: "risk-moderate",
      3: "risk-high",
      4: "risk-emergency"
    };
    return levelMap[severity.level] || "risk-normal";
  };

  // Format appointment date
  const formatAppointmentDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const isToday = date.toDateString() === today.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();

    if (isToday) return 'Today';
    if (isTomorrow) return 'Tomorrow';
    
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    const year = date.getFullYear() !== today.getFullYear() ? `, ${date.getFullYear()}` : '';
    return `${month} ${day}${year}`;
  };

  const formatAppointmentTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit', 
      hour12: true 
    });
  };

  // Get upcoming appointments (max 3)
  const upcomingAppointments = appointments
    ?.filter(apt => apt.status === 'upcoming' && new Date(apt.date) >= new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 3) || [];

  // Get today's medications
  const todaysMedications = medications?.filter(med => med.status === 'active') || [];

  // Toggle medication taken status
  const toggleMedicationTaken = (medId) => {
    // This would update the context in a real implementation
    console.log('Toggle medication:', medId);
  };

  return (
    <>
      <Header />
      <Breadcrumbs />
      <div className="patient-dashboard">
        <div className="dashboard-header">
        <h1 className="dashboard-title">
          <span className="gradient-text">Patient Dashboard</span>
        </h1>
        {lastUpdated && (
          <p className="last-updated">
            Last updated: {formatTimestamp(lastUpdated)}
          </p>
        )}
      </div>

      {loading && !vitals ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading vitals...</p>
        </div>
      ) : vitals && riskAnalysis ? (
        <>
          {/* Health Risk Indicator */}
          <div 
            className={`risk-indicator ${getRiskClass(riskAnalysis.severity)}`}
            style={{ 
              backgroundColor: `${riskAnalysis.severity.color}20`,
              borderColor: riskAnalysis.severity.color 
            }}
          >
            <div className="risk-badge" style={{ backgroundColor: riskAnalysis.severity.color }}>
              {riskAnalysis.severity.label}
            </div>
            <div className="risk-score">
              Risk Score: {riskAnalysis.overallScore}%
            </div>
          </div>

          {/* Alert Messages */}
          {riskAnalysis.alerts.length > 0 && (
            <div className="alert-messages">
              {riskAnalysis.alerts.map((alert, index) => (
                <div 
                  key={index} 
                  className="alert-message"
                  style={{ borderLeftColor: riskAnalysis.severity.color }}
                >
                  <span className="alert-icon">⚠️</span>
                  <span>{alert.message}</span>
                </div>
              ))}
            </div>
          )}

          {/* Appointments Section */}
          <div className="appointments-section">
            <div className="appointments-header">
              <h2>📅 My Appointments</h2>
              <a href="#" onClick={(e) => { e.preventDefault(); navigate('/appointments'); }} className="view-all-link">
                View All →
              </a>
            </div>
            {upcomingAppointments.length > 0 ? (
              <div className="appointments-list">
                {upcomingAppointments.map((appointment) => (
                  <div key={appointment.id} className="appointment-card">
                    <div className="appointment-header">
                      <span className="appointment-type">{appointment.type}</span>
                    </div>
                    <h3 className="appointment-title">{appointment.title}</h3>
                    <div className="appointment-doctor">{appointment.doctorName} • {appointment.specialty}</div>
                    <div className="appointment-details">
                      <div className="appointment-detail">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>{formatAppointmentDate(appointment.date)} at {formatAppointmentTime(appointment.date)}</span>
                      </div>
                      <div className="appointment-detail">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span>{appointment.location}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-appointments">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p>No upcoming appointments scheduled</p>
              </div>
            )}
          </div>

          {/* Medications Section */}
          <div className="medications-section">
            <div className="medications-header">
              <h2>💊 Today's Medications</h2>
              <a href="#" onClick={(e) => { e.preventDefault(); navigate('/medical-history'); }} className="view-all-link">
                View All →
              </a>
            </div>
            {todaysMedications.length > 0 ? (
              <div className="medications-list">
                {todaysMedications.map((medication) => (
                  <div key={medication.id} className={`medication-item ${medication.takenToday ? 'taken' : ''}`}>
                    <input 
                      type="checkbox" 
                      className="medication-checkbox"
                      checked={medication.takenToday}
                      onChange={() => toggleMedicationTaken(medication.id)}
                    />
                    <div className="medication-info">
                      <div className="medication-name">{medication.name}</div>
                      <div className="medication-dosage">{medication.dosage} • {medication.frequency}</div>
                    </div>
                    <div className="medication-time">
                      {medication.timeOfDay.split(',')[0]}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-medications">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p>No medications scheduled for today</p>
              </div>
            )}
          </div>

          {/* Vitals Cards */}
          <div className="vitals-grid">
            <Card className="vital-card" hoverable>
              <h3>Blood Pressure</h3>
              <p className="vital-value">
                {vitals.systolic} / {vitals.diastolic}
              </p>
              <span className="vital-unit">mmHg</span>
              {riskAnalysis.individualRisks.bloodPressure.score > 0 && (
                <div className="vital-status warning">
                  Score: {riskAnalysis.individualRisks.bloodPressure.score}
                </div>
              )}
            </Card>

            <Card className="vital-card" hoverable>
              <h3>Heart Rate</h3>
              <p className="vital-value">{vitals.heartRate}</p>
              <span className="vital-unit">bpm</span>
              {riskAnalysis.individualRisks.heartRate.score > 0 && (
                <div className="vital-status warning">
                  Score: {riskAnalysis.individualRisks.heartRate.score}
                </div>
              )}
            </Card>

            <Card className="vital-card" hoverable>
              <h3>SpO₂</h3>
              <p className="vital-value">{vitals.spo2}</p>
              <span className="vital-unit">%</span>
              {riskAnalysis.individualRisks.spo2.score > 0 && (
                <div className="vital-status warning">
                  Score: {riskAnalysis.individualRisks.spo2.score}
                </div>
              )}
            </Card>

            <Card className="vital-card" hoverable>
              <h3>Blood Sugar</h3>
              <p className="vital-value">{vitals.bloodSugar}</p>
              <span className="vital-unit">mg/dL</span>
              {riskAnalysis.individualRisks.bloodSugar.score > 0 && (
                <div className="vital-status warning">
                  Score: {riskAnalysis.individualRisks.bloodSugar.score}
                </div>
              )}
            </Card>
          </div>

          {/* Action Plan (for non-normal risk) */}
          {riskAnalysis.severity.level > 0 && (
            <Card className="action-plan-card" variant="bordered">
              <h3>Recommended Actions</h3>
              <ul className="action-list">
                {riskAnalysis.severity.actions.map((action, index) => (
                  <li key={index}>{action}</li>
                ))}
              </ul>
              {riskAnalysis.severity.notifyRoles.length > 0 && (
                <p className="notified-text">
                  <strong>Notified:</strong> {riskAnalysis.severity.notifyRoles.join(', ')}
                </p>
              )}
            </Card>
          )}
        </>
      ) : (
        <div className="no-data-state">
          <p>No vitals data available. Please add your first reading.</p>
        </div>
      )}

      {/* Primary Actions - Simplified for Elderly */}
      <div className="action-buttons">
        <Button
          variant="primary"
          size="large"
          fullWidth
          onClick={() => navigate("/add-vitals")}
        >
          📝 Add My Vitals
        </Button>

        <Button
          variant="danger"
          size="large"
          fullWidth
          onClick={() => navigate("/emergency")}
          className={riskAnalysis?.severity?.level >= 3 ? 'high-risk' : ''}
        >
          🚨 Emergency Help
        </Button>
      </div>

      {/* Simple Quick Access - View Only */}
      <h2 style={{ marginTop: '2rem', marginBottom: '1rem', color: '#1f2937' }}>View My Information</h2>
      <div className="quick-access-grid">
        <div 
          className="quick-access-card" 
          style={{ '--card-color': '#10b981' }}
          onClick={() => navigate('/alert-history')}
        >
          <span className="quick-access-icon">🔔</span>
          <div className="quick-access-title">My Alerts</div>
          <div className="quick-access-description">See important health notifications</div>
        </div>

        <div 
          className="quick-access-card" 
          style={{ '--card-color': '#3b82f6' }}
          onClick={() => navigate('/vitals-history')}
        >
          <span className="quick-access-icon">📊</span>
          <div className="quick-access-title">Vitals History</div>
          <div className="quick-access-description">View your health measurements over time</div>
        </div>
      </div>

      {/* Caregiver-Managed Features */}
      <h2 style={{ marginTop: '2rem', marginBottom: '0.5rem', color: '#1f2937' }}>Ask Caregiver for Help</h2>
      <p style={{ color: '#6b7280', marginBottom: '1rem', fontSize: '0.95rem' }}>
        💡 Your caregiver can help you with these features
      </p>
      <div className="quick-access-grid">
        <div 
          className="quick-access-card managed-card"
          style={{ '--card-color': '#ec4899' }}
          onClick={() => navigate('/medical-history')}
        >
          <span className="managed-badge">👨‍⚕️ Managed by Caregiver</span>
          <span className="quick-access-icon">📋</span>
          <div className="quick-access-title">Medical History</div>
          <div className="quick-access-description">View medications, conditions, and medical records</div>
        </div>

        <div 
          className="quick-access-card managed-card"
          style={{ '--card-color': '#ef4444' }}
          onClick={() => navigate('/emergency-profile')}
        >
          <span className="managed-badge">👨‍⚕️ Managed by Caregiver</span>
          <span className="quick-access-icon">🆘</span>
          <div className="quick-access-title">Emergency Profile</div>
          <div className="quick-access-description">View emergency contacts and important information</div>
        </div>
      </div>

      {/* Refresh Button */}
      <Button
        variant="ghost"
        size="small"
        onClick={fetchLatestVitals}
        disabled={loading}
        className="refresh-btn"
      >
        {loading ? "Refreshing..." : "🔄 Refresh"}
      </Button>
    </div>
  </>
  );
};

export default PatientDashboard;
