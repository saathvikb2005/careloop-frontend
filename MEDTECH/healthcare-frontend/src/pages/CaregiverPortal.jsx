import React, { useState, useEffect } from 'react';
import { Users, Activity, AlertTriangle, Phone, MessageCircle, Bell, TrendingUp, Heart, Calendar, Clock } from 'lucide-react';
import MessageBox from '../components/MessageBox';
import './CaregiverPortal.css';

const CaregiverPortal = () => {
  const [seniors, setSeniors] = useState([]);
  const [selectedSenior, setSelectedSenior] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [messageBox, setMessageBox] = useState({
    isOpen: false,
    type: 'info',
    title: '',
    message: '',
    showCancel: false,
    onConfirm: null,
    onCancel: null
  });

  useEffect(() => {
    // Simulated data - replace with API call
    const mockSeniors = [
      {
        id: 1,
        name: 'John Doe',
        age: 72,
        relationship: 'Father',
        lastCheckIn: new Date(),
        healthStatus: 'warning',
        vitals: {
          bloodPressure: { systolic: 145, diastolic: 92 },
          glucose: 125,
          heartRate: 78,
          oxygen: 96
        },
        medications: ['Metformin', 'Lisinopril'],
        upcomingAppointments: 2
      }
    ];

    const mockAlerts = [
      {
        id: 1,
        seniorId: 1,
        type: 'health',
        severity: 'high',
        message: 'High blood pressure detected',
        timestamp: new Date()
      }
    ];

    setSeniors(mockSeniors);
    setAlerts(mockAlerts);
    if (mockSeniors.length > 0) {
      setSelectedSenior(mockSeniors[0]);
    }
  }, []);

  const getStatusColor = (status) => {
    switch(status) {
      case 'good': return '#27ae60';
      case 'warning': return '#f39c12';
      case 'danger': return '#e74c3c';
      default: return '#95a5a6';
    }
  };

  const showMessageBox = (config) => {
    setMessageBox({
      isOpen: true,
      type: 'info',
      showCancel: false,
      ...config
    });
  };

  const closeMessageBox = () => {
    setMessageBox(prev => ({ ...prev, isOpen: false }));
  };

  const callSenior = () => {
    showMessageBox({
      type: 'info',
      title: 'Calling Senior',
      message: `📞 Initiating call to ${selectedSenior?.name}...\n\n📱 Connecting via mobile device\n🔊 Please wait for the call to connect`,
      confirmText: 'End Call'
    });
  };

  const sendMessage = () => {
    showMessageBox({
      type: 'success',
      title: 'Message Sent',
      message: `💬 Opening message thread with ${selectedSenior?.name}\n\n📝 Message compose window will open\n✅ Recent messages will be displayed`,
      confirmText: 'Open Messages'
    });
  };

  const handleEmergency = () => {
    if (!selectedSenior) return;
    
    showMessageBox({
      type: 'error',
      title: '🚨 Emergency Alert',
      message: `Emergency Alert for ${selectedSenior.name}\n\nThis will:\n🚑 Call emergency services (911)\n👨‍👩‍👧‍👦 Notify other family members\n📍 Send location to first responders\n⏰ Log emergency event`,
      showCancel: true,
      confirmText: 'Call 911',
      cancelText: 'Cancel',
      onConfirm: () => {
        const emergencyAlert = {
          id: Date.now(),
          seniorId: selectedSenior.id,
          type: 'emergency',
          severity: 'high',
          message: `Emergency alert triggered for ${selectedSenior.name}`,
          timestamp: new Date()
        };
        
        setAlerts(prev => [emergencyAlert, ...prev]);
        
        showMessageBox({
          type: 'success',
          title: '🚨 Emergency Services Notified',
          message: '✅ Emergency services have been contacted\n📞 911 has been called\n📱 Family members are being notified\n📍 Location data has been sent',
          confirmText: 'OK'
        });
      }
    });
  };

  const handleAlertReview = (alertId) => {
    const alertToReview = alerts.find(a => a.id === alertId);
    if (!alertToReview) return;
    
    showMessageBox({
      type: 'warning',
      title: '📋 Review Alert',
      message: `Alert: ${alertToReview.message}\nTime: ${alertToReview.timestamp.toLocaleString()}\nSeverity: ${alertToReview.severity.toUpperCase()}\n\n❓ Mark this alert as reviewed and remove from list?`,
      showCancel: true,
      confirmText: 'Mark Reviewed',
      cancelText: 'Keep Alert',
      onConfirm: () => {
        setAlerts(prev => prev.filter(a => a.id !== alertId));
        showMessageBox({
          type: 'success',
          title: '✅ Alert Reviewed',
          message: 'Alert has been marked as reviewed and removed from the active alerts list.',
          confirmText: 'OK'
        });
      }
    });
  };

  const viewCalendar = () => {
    if (!selectedSenior) return;
    
    showMessageBox({
      type: 'info',
      title: `📅 ${selectedSenior.name}'s Calendar`,
      message: `Upcoming Appointments:\n\n📅 Next: Cardiology\n🕐 Jan 5, 2026 at 10:00 AM\n🏥 St. Mary's Medical Center\n\n📅 Upcoming: Annual Physical\n🕐 Jan 12, 2026 at 2:30 PM\n🏥 Family Health Clinic`,
      confirmText: 'Open Full Calendar'
    });
  };

  const sendCheckInReminder = () => {
    if (!selectedSenior) return;
    
    showMessageBox({
      type: 'confirm',
      title: '🔔 Send Check-In Reminder',
      message: `Send reminder to ${selectedSenior.name}?\n\nThis will send:\n📱 SMS text message\n📧 Email notification\n🔔 Mobile app notification\n⏰ Automated voice call option`,
      showCancel: true,
      confirmText: 'Send Reminder',
      cancelText: 'Cancel',
      onConfirm: () => {
        setSeniors(prev => prev.map(senior => 
          senior.id === selectedSenior.id 
            ? { ...senior, lastReminderSent: new Date() }
            : senior
        ));
        
        showMessageBox({
          type: 'success',
          title: '✅ Reminder Sent Successfully',
          message: `${selectedSenior.name} will receive check-in reminders:\n\n📱 SMS sent to mobile device\n📧 Email sent to registered address\n🔔 Push notification delivered\n⏱️ Follow-up scheduled in 2 hours`,
          confirmText: 'OK'
        });
      }
    });
  };

  return (
    <div className="caregiver-portal">
      <div className="portal-header">
        <h1>Caregiver Portal</h1>
        <p>Monitor and support your loved ones</p>
      </div>

      <div className="portal-layout">
        {/* Seniors List Sidebar */}
        <div className="seniors-sidebar">
          <h2>Your Seniors</h2>
          {seniors.map((senior) => (
            <div
              key={senior.id}
              className={`senior-card ${selectedSenior?.id === senior.id ? 'active' : ''}`}
              onClick={() => setSelectedSenior(senior)}
            >
              <div className="senior-avatar">
                <Users size={32} />
              </div>
              <div className="senior-info">
                <h3>{senior.name}</h3>
                <p>{senior.relationship} • {senior.age} yrs</p>
                <div className="senior-status" style={{ background: getStatusColor(senior.healthStatus) }}>
                  {senior.healthStatus}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className="portal-main">
          {selectedSenior && (
            <>
              {/* Quick Actions */}
              <div className="quick-actions-bar">
                <button className="action-btn call" onClick={callSenior}>
                  <Phone size={20} />
                  Call {selectedSenior.name.split(' ')[0]}
                </button>
                <button className="action-btn message" onClick={sendMessage}>
                  <MessageCircle size={20} />
                  Send Message
                </button>
                <button className="action-btn emergency" onClick={handleEmergency}>
                  <AlertTriangle size={20} />
                  Emergency
                </button>
              </div>

              {/* Alerts Section */}
              {alerts.length > 0 && (
                <div className="alerts-section">
                  <h2>
                    <Bell size={24} />
                    Active Alerts
                  </h2>
                  {alerts.filter(a => a.seniorId === selectedSenior.id).map((alert) => (
                    <div key={alert.id} className={`alert-card severity-${alert.severity}`}>
                      <AlertTriangle size={24} />
                      <div className="alert-content">
                        <strong>{alert.message}</strong>
                        <p>{alert.timestamp.toLocaleString()}</p>
                      </div>
                      <button className="alert-action-btn" onClick={() => handleAlertReview(alert.id)}>Review</button>
                    </div>
                  ))}
                </div>
              )}

              {/* Vitals Overview */}
              <div className="vitals-overview">
                <h2>
                  <Activity size={24} />
                  Current Vital Signs
                </h2>
                <div className="vitals-grid">
                  <div className="vital-mini-card">
                    <Activity className="vital-icon" />
                    <div className="vital-value">
                      {selectedSenior.vitals.bloodPressure.systolic}/{selectedSenior.vitals.bloodPressure.diastolic}
                    </div>
                    <div className="vital-label">Blood Pressure</div>
                  </div>
                  <div className="vital-mini-card">
                    <Heart className="vital-icon" />
                    <div className="vital-value">{selectedSenior.vitals.heartRate}</div>
                    <div className="vital-label">Heart Rate</div>
                  </div>
                  <div className="vital-mini-card">
                    <TrendingUp className="vital-icon" />
                    <div className="vital-value">{selectedSenior.vitals.glucose}</div>
                    <div className="vital-label">Glucose</div>
                  </div>
                  <div className="vital-mini-card">
                    <Activity className="vital-icon" />
                    <div className="vital-value">{selectedSenior.vitals.oxygen}%</div>
                    <div className="vital-label">Oxygen</div>
                  </div>
                </div>
              </div>

              {/* Medications & Appointments */}
              <div className="info-grid">
                <div className="info-card">
                  <h3>
                    <Calendar size={20} />
                    Medications
                  </h3>
                  <ul className="med-list">
                    {selectedSenior.medications.map((med, idx) => (
                      <li key={idx}>{med}</li>
                    ))}
                  </ul>
                </div>
                <div className="info-card">
                  <h3>
                    <Clock size={20} />
                    Upcoming Appointments
                  </h3>
                  <p className="appointment-count">{selectedSenior.upcomingAppointments} scheduled</p>
                  <button className="view-btn" onClick={viewCalendar}>View Calendar</button>
                </div>
              </div>

              {/* Check-in Status */}
              <div className="checkin-status">
                <h3>Last Daily Check-In</h3>
                <p>Completed {selectedSenior.lastCheckIn.toLocaleString()}</p>
                <button className="reminder-btn" onClick={sendCheckInReminder}>Send Check-In Reminder</button>
              </div>
            </>
          )}
        </div>
      </div>
      
      <MessageBox
        isOpen={messageBox.isOpen}
        type={messageBox.type}
        title={messageBox.title}
        message={messageBox.message}
        showCancel={messageBox.showCancel}
        confirmText={messageBox.confirmText}
        cancelText={messageBox.cancelText}
        onConfirm={messageBox.onConfirm}
        onCancel={messageBox.onCancel}
        onClose={closeMessageBox}
      />
    </div>
  );
};

export default CaregiverPortal;
