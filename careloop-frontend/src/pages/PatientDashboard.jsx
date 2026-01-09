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
    isAuthenticated 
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

  return (
    <>
      <Header />
      <Breadcrumbs />
      <div className="patient-dashboard">
        <div className="dashboard-header">
        <h1 className="dashboard-title">Patient Dashboard</h1>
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
