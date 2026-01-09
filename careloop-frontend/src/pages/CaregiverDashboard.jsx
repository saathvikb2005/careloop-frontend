import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from 'react-toastify';
import "./CaregiverDashboard.css";
import Header from "../components/Header";
import Breadcrumbs from "../components/Breadcrumbs";
import Card from "../components/Card";
import Button from "../components/Button";
import { useHealthData } from "../context/HealthDataContext";
import { getSeverityLabel, formatTimestamp } from "../utils/helpers";

const CaregiverDashboard = () => {
  const navigate = useNavigate();
  const { currentVitals, alerts, riskAnalysis, patientInfo, user } = useHealthData();
  const [acknowledgedAlerts, setAcknowledgedAlerts] = useState(new Set());
  
  // New state for multi-patient management
  const [currentView, setCurrentView] = useState('overview'); // 'overview' | 'patient-detail'
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [inviteForm, setInviteForm] = useState({ email: '', name: '', relationship: '' });
  const [patientVitals, setPatientVitals] = useState({});
  const [patientAlerts, setPatientAlerts] = useState({});

  // Mock data for development - replace with actual API calls
  const mockPatients = [
    {
      id: 'p001',
      name: 'John Doe',
      age: 72,
      status: 'critical',
      riskLevel: 'high',
      lastActivity: '2024-01-08T10:30:00Z',
      phone: '+1-555-0123',
      email: 'john.doe@email.com',
      relationship: 'Father',
      conditions: ['Hypertension', 'Type 2 Diabetes'],
      alertCount: 3,
      isOnline: false,
      avatar: '👨‍🦳'
    },
    {
      id: 'p002', 
      name: 'Mary Johnson',
      age: 68,
      status: 'stable',
      riskLevel: 'medium',
      lastActivity: '2024-01-08T11:45:00Z',
      phone: '+1-555-0124',
      email: 'mary.johnson@email.com',
      relationship: 'Mother-in-law',
      conditions: ['Arthritis', 'High Cholesterol'],
      alertCount: 1,
      isOnline: true,
      avatar: '👩‍🦳'
    },
    {
      id: 'p003',
      name: 'Robert Smith', 
      age: 75,
      status: 'monitoring',
      riskLevel: 'low',
      lastActivity: '2024-01-08T09:15:00Z',
      phone: '+1-555-0125',
      email: 'robert.smith@email.com', 
      relationship: 'Uncle',
      conditions: ['Mild Cognitive Impairment'],
      alertCount: 0,
      isOnline: true,
      avatar: '👴'
    }
  ];

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    setLoading(true);
    try {
      // Using mock data for now - replace with actual API call
      setPatients(mockPatients);
      
      // Load vitals and alerts for each patient
      for (const patient of mockPatients) {
        await loadPatientData(patient.id);
      }
    } catch (error) {
      console.error('Error loading patients:', error);
      toast.error('Failed to load patients');
    } finally {
      setLoading(false);
    }
  };

  const loadPatientData = async (patientId) => {
    try {
      // Mock vitals data
      const mockVitals = {
        systolic: Math.floor(Math.random() * 40) + 120,
        diastolic: Math.floor(Math.random() * 20) + 70,
        heartRate: Math.floor(Math.random() * 30) + 60,
        spo2: Math.floor(Math.random() * 5) + 95,
        bloodSugar: Math.floor(Math.random() * 50) + 80,
        timestamp: new Date().toISOString()
      };

      const mockAlertsData = patientId === 'p001' ? [
        {
          id: 'alert_001',
          severity: 3,
          message: 'High blood pressure detected: 180/95 mmHg',
          timestamp: new Date().toISOString(),
          criticalVitals: [{ name: 'Blood Pressure', value: '180/95', risk: 85 }]
        },
        {
          id: 'alert_002', 
          severity: 2,
          message: 'Blood sugar elevated: 250 mg/dL',
          timestamp: new Date().toISOString(),
          criticalVitals: [{ name: 'Blood Sugar', value: '250', risk: 75 }]
        }
      ] : patientId === 'p002' ? [
        {
          id: 'alert_003',
          severity: 1,
          message: 'Missed medication reminder',
          timestamp: new Date().toISOString()
        }
      ] : [];

      setPatientVitals(prev => ({ ...prev, [patientId]: mockVitals }));
      setPatientAlerts(prev => ({ ...prev, [patientId]: mockAlertsData }));
    } catch (error) {
      console.error(`Error loading data for patient ${patientId}:`, error);
    }
  };

  const handleInvitePatient = async () => {
    try {
      if (!inviteForm.email || !inviteForm.name) {
        toast.error('Please fill in all required fields');
        return;
      }

      // Mock invite - replace with actual API call
      const newPatient = {
        id: `p${Date.now()}`,
        name: inviteForm.name,
        email: inviteForm.email,
        relationship: inviteForm.relationship,
        status: 'pending',
        riskLevel: 'unknown',
        alertCount: 0,
        isOnline: false,
        avatar: '👤',
        age: null,
        lastActivity: null,
        conditions: []
      };

      setPatients(prev => [...prev, newPatient]);
      setShowInviteDialog(false);
      setInviteForm({ email: '', name: '', relationship: '' });
      
      toast.success(`✅ Invitation sent to ${newPatient.name}`);
    } catch (error) {
      console.error('Error inviting patient:', error);
      toast.error('Failed to send invitation. Please try again.');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical': return '#dc2626';
      case 'warning': return '#f59e0b';  
      case 'stable': return '#16a34a';
      case 'monitoring': return '#0ea5e9';
      case 'pending': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'high': return '#dc2626';
      case 'medium': return '#f59e0b';
      case 'low': return '#16a34a'; 
      case 'unknown': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const formatLastActivity = (timestamp) => {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffHours = diffMs / (1000 * 60 * 60);
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${Math.floor(diffHours)}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  const handleSelectPatient = (patient) => {
    setSelectedPatient(patient);
    setCurrentView('patient-detail');
  };

  const handleBackToOverview = () => {
    setSelectedPatient(null);
    setCurrentView('overview');
  };

  const handleAcknowledge = (alertId) => {
    setAcknowledgedAlerts((prev) => new Set([...prev, alertId]));
    toast.success('Alert acknowledged');
  };

  const handleCallPatient = (patient) => {
    const phone = patient?.phone || patientInfo?.phone || "+919876543210";
    window.location.href = `tel:${phone}`;
  };

  const getSeverityClass = (severity) => {
    if (severity === 0) return "severity-normal";
    if (severity === 1) return "severity-mild";
    if (severity === 2) return "severity-moderate";
    if (severity === 3) return "severity-high";
    return "severity-emergency";
  };

  // Patient Overview View
  if (currentView === 'overview') {
    return (
      <>
        <Header showNav={true} role="caregiver" />
        <Breadcrumbs />
        <div className="caregiver-dashboard">
          <div className="dashboard-header">
            <div>
              <h1 className="page-title">👨‍⚕️ Patient Management Dashboard</h1>
              <p className="subtitle">Managing {patients.length} patients under your care</p>
            </div>
            <div className="header-actions">
              <Button variant="secondary" onClick={() => setShowInviteDialog(true)}>
                + Invite Patient
              </Button>
            </div>
          </div>

          {/* Patient Stats Overview */}
          <div className="stats-overview">
            <Card>
              <div className="summary-grid">
                <div className="summary-item">
                  <div className="summary-value">{patients.length}</div>
                  <div className="summary-label">Total Patients</div>
                </div>
                <div className="summary-item">
                  <div className="summary-value critical">
                    {patients.filter(p => p.status === 'critical').length}
                  </div>
                  <div className="summary-label">Critical</div>
                </div>
                <div className="summary-item">
                  <div className="summary-value warning">
                    {patients.reduce((sum, p) => sum + p.alertCount, 0)}
                  </div>
                  <div className="summary-label">Active Alerts</div>
                </div>
                <div className="summary-item">
                  <div className="summary-value success">
                    {patients.filter(p => p.isOnline).length}
                  </div>
                  <div className="summary-label">Online Now</div>
                </div>
              </div>
            </Card>
          </div>

          {/* Patients Grid */}
          <div className="patients-section">
            <h2 className="section-title">👥 Your Patients</h2>
            {loading ? (
              <div className="loading-state">
                <Card>
                  <div className="loading-content">
                    <div className="spinner"></div>
                    <p>Loading patients...</p>
                  </div>
                </Card>
              </div>
            ) : (
              <div className="patients-grid">
                {patients.map((patient) => (
                  <Card key={patient.id} variant="bordered" className="patient-card">
                    <div className="patient-header">
                      <div className="patient-info">
                        <div className="patient-avatar">{patient.avatar}</div>
                        <div>
                          <h3 className="patient-name">{patient.name}</h3>
                          <p className="patient-meta">
                            {patient.age && `${patient.age} years`} • {patient.relationship}
                          </p>
                        </div>
                      </div>
                      <div className="patient-status">
                        <div 
                          className="status-indicator"
                          style={{ backgroundColor: getStatusColor(patient.status) }}
                        ></div>
                        <span className={`online-status ${patient.isOnline ? 'online' : 'offline'}`}>
                          {patient.isOnline ? '🟢 Online' : '⚫ Offline'}
                        </span>
                      </div>
                    </div>

                    <div className="patient-metrics">
                      <div className="metric-item">
                        <span className="metric-label">Risk Level</span>
                        <span 
                          className="risk-badge"
                          style={{ backgroundColor: getRiskColor(patient.riskLevel), color: 'white' }}
                        >
                          {patient.riskLevel}
                        </span>
                      </div>
                      <div className="metric-item">
                        <span className="metric-label">Alerts</span>
                        <span className={`alert-count ${patient.alertCount > 0 ? 'has-alerts' : ''}`}>
                          {patient.alertCount}
                        </span>
                      </div>
                      <div className="metric-item">
                        <span className="metric-label">Last Activity</span>
                        <span className="last-activity">
                          {formatLastActivity(patient.lastActivity)}
                        </span>
                      </div>
                    </div>

                    {patient.conditions && patient.conditions.length > 0 && (
                      <div className="patient-conditions">
                        <span className="conditions-label">Conditions:</span>
                        <div className="conditions-list">
                          {patient.conditions.slice(0, 2).map((condition, idx) => (
                            <span key={idx} className="condition-tag">{condition}</span>
                          ))}
                          {patient.conditions.length > 2 && (
                            <span className="condition-more">+{patient.conditions.length - 2} more</span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="patient-actions">
                      <Button 
                        variant="primary" 
                        size="small"
                        onClick={() => handleSelectPatient(patient)}
                      >
                        View Dashboard
                      </Button>
                      <Button 
                        variant="secondary" 
                        size="small"
                        onClick={() => handleCallPatient(patient)}
                      >
                        📞 Call
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Invite Patient Dialog */}
          {showInviteDialog && (
            <div className="modal-overlay" onClick={() => setShowInviteDialog(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h2>Invite New Patient</h2>
                  <Button 
                    variant="ghost" 
                    size="small" 
                    onClick={() => setShowInviteDialog(false)}
                  >
                    ×
                  </Button>
                </div>
                <div className="invite-form">
                  <div className="form-group">
                    <label>Patient Name *</label>
                    <input
                      type="text"
                      value={inviteForm.name}
                      onChange={(e) => setInviteForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter patient's full name"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      value={inviteForm.email}
                      onChange={(e) => setInviteForm(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="patient@email.com"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Relationship</label>
                    <select
                      value={inviteForm.relationship}
                      onChange={(e) => setInviteForm(prev => ({ ...prev, relationship: e.target.value }))}
                    >
                      <option value="">Select relationship</option>
                      <option value="Parent">Parent</option>
                      <option value="Spouse">Spouse</option>
                      <option value="Child">Child</option>
                      <option value="Sibling">Sibling</option>
                      <option value="Relative">Relative</option>
                      <option value="Friend">Friend</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <p className="invite-note">
                    An invitation will be sent to the patient's email with instructions to set up their HealthEase account.
                  </p>
                  <div className="modal-actions">
                    <Button variant="secondary" onClick={() => setShowInviteDialog(false)}>
                      Cancel
                    </Button>
                    <Button variant="primary" onClick={handleInvitePatient}>
                      Send Invitation
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </>
    );
  }

  // Individual Patient Dashboard View
  if (currentView === 'patient-detail' && selectedPatient) {
    const patientVitalsData = patientVitals[selectedPatient.id];
    const patientAlertsData = patientAlerts[selectedPatient.id] || [];
    const unacknowledgedPatientAlerts = patientAlertsData.filter(
      (alert) => !acknowledgedAlerts.has(alert.id)
    );

    return (
      <>
        <Header showNav={true} role="caregiver" />
        <Breadcrumbs />
        <div className="caregiver-dashboard patient-detail-view">
          <div className="dashboard-header">
            <div>
              <div className="back-navigation">
                <Button variant="secondary" size="small" onClick={handleBackToOverview}>
                  ← Back to All Patients
                </Button>
              </div>
              <h1 className="page-title">
                {selectedPatient.avatar} {selectedPatient.name}'s Dashboard
              </h1>
              <p className="subtitle">
                {selectedPatient.relationship} • Last seen {formatLastActivity(selectedPatient.lastActivity)}
              </p>
            </div>
            <div className="header-actions">
              <Button variant="secondary" onClick={() => navigate("/")}>
                View Patient Dashboard
              </Button>
              <Button variant="primary" onClick={() => handleCallPatient(selectedPatient)}>
                📞 Call Patient
              </Button>
            </div>
          </div>

          {/* Patient Status Card */}
          <div className="patient-status-card">
            <Card>
              <div className="status-grid">
                <div className="status-item">
                  <div 
                    className="status-indicator-large"
                    style={{ backgroundColor: getStatusColor(selectedPatient.status) }}
                  ></div>
                  <div>
                    <div className="status-label">Current Status</div>
                    <div className="status-value">{selectedPatient.status}</div>
                  </div>
                </div>
                <div className="status-item">
                  <div className="online-indicator">
                    {selectedPatient.isOnline ? '🟢' : '⚫'}
                  </div>
                  <div>
                    <div className="status-label">Connection</div>
                    <div className="status-value">{selectedPatient.isOnline ? 'Online' : 'Offline'}</div>
                  </div>
                </div>
                <div className="status-item">
                  <div 
                    className="risk-indicator"
                    style={{ backgroundColor: getRiskColor(selectedPatient.riskLevel) }}
                  >
                    ⚠️
                  </div>
                  <div>
                    <div className="status-label">Risk Level</div>
                    <div className="status-value">{selectedPatient.riskLevel}</div>
                  </div>
                </div>
                <div className="status-item">
                  <div className="alert-indicator">🔔</div>
                  <div>
                    <div className="status-label">Active Alerts</div>
                    <div className="status-value">{selectedPatient.alertCount}</div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Patient Vitals */}
          {patientVitalsData && (
            <div className="vitals-overview">
              <h2 className="section-title">Latest Vitals</h2>
              <Card>
                <div className="vitals-grid">
                  <div className="vital-item">
                    <span className="vital-label">Blood Pressure</span>
                    <span className="vital-value">
                      {patientVitalsData.systolic}/{patientVitalsData.diastolic} mmHg
                    </span>
                  </div>
                  <div className="vital-item">
                    <span className="vital-label">Heart Rate</span>
                    <span className="vital-value">{patientVitalsData.heartRate} bpm</span>
                  </div>
                  <div className="vital-item">
                    <span className="vital-label">SpO₂</span>
                    <span className="vital-value">{patientVitalsData.spo2}%</span>
                  </div>
                  <div className="vital-item">
                    <span className="vital-label">Blood Sugar</span>
                    <span className="vital-value">{patientVitalsData.bloodSugar} mg/dL</span>
                  </div>
                </div>
                <div className="vitals-timestamp">
                  Last updated: {formatTimestamp(patientVitalsData.timestamp)}
                </div>
              </Card>
            </div>
          )}

          {/* Patient Alerts */}
          <div className="alerts-section">
            <h2 className="section-title">
              🔔 Active Alerts ({unacknowledgedPatientAlerts.length})
            </h2>

            {unacknowledgedPatientAlerts.length === 0 ? (
              <Card>
                <div className="empty-state">
                  <p>✅ All alerts acknowledged! Patient vitals are being monitored.</p>
                </div>
              </Card>
            ) : (
              <div className="alerts-list">
                {unacknowledgedPatientAlerts.map((alert) => (
                  <Card key={alert.id} variant="bordered">
                    <div className="alert-card">
                      <div className="alert-header">
                        <span className={`severity-badge ${getSeverityClass(alert.severity)}`}>
                          {getSeverityLabel(alert.severity)}
                        </span>
                        <span className="alert-time">
                          {formatTimestamp(alert.timestamp)}
                        </span>
                      </div>

                      <div className="alert-message">{alert.message}</div>

                      {alert.criticalVitals && alert.criticalVitals.length > 0 && (
                        <div className="critical-vitals">
                          <strong>Critical Vitals:</strong>
                          <ul>
                            {alert.criticalVitals.map((vital, idx) => (
                              <li key={idx}>
                                {vital.name}: {vital.value} (Risk: {vital.risk}%)
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="alert-actions">
                        <Button
                          variant="primary"
                          size="small"
                          onClick={() => handleAcknowledge(alert.id)}
                        >
                          ✓ Acknowledge
                        </Button>
                        {alert.severity >= 3 && (
                          <Button
                            variant="danger"
                            size="small"
                            onClick={() => handleCallPatient(selectedPatient)}
                          >
                            📞 Call Patient
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Patient Management Tools */}
          <div className="management-section">
            <h2 className="section-title">🔧 Manage Patient Data</h2>
            <div className="management-grid">
              <Card variant="bordered" className="management-card">
                <div className="card-icon primary">📋</div>
                <h3>Medical History</h3>
                <p>View and manage medical conditions, medications, and records</p>
                <Button
                  variant="primary"
                  onClick={() => navigate("/medical-history")}
                >
                  View Records
                </Button>
              </Card>

              <Card variant="bordered" className="management-card">
                <div className="card-icon primary">🆘</div>
                <h3>Emergency Profile</h3>
                <p>Review emergency contacts and medical information</p>
                <Button
                  variant="primary"
                  onClick={() => navigate("/emergency-profile")}
                >
                  View Profile
                </Button>
              </Card>

              <Card variant="bordered" className="management-card">
                <div className="card-icon primary">📊</div>
                <h3>Vitals History</h3>
                <p>View detailed charts and analyze health trends</p>
                <Button
                  variant="primary"
                  onClick={() => navigate("/vitals-history")}
                >
                  View Analytics
                </Button>
              </Card>

              <Card variant="bordered" className="management-card">
                <div className="card-icon primary">📝</div>
                <h3>Add Vitals</h3>
                <p>Record patient vitals or verify entries</p>
                <Button
                  variant="primary"
                  onClick={() => navigate("/add-vitals")}
                >
                  Add Vitals
                </Button>
              </Card>
            </div>
          </div>
        </div>
      </>
    );
  }

  return null;
};

export default CaregiverDashboard;
