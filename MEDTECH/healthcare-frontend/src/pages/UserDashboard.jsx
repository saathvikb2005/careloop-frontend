import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMode } from '../contexts/ModeContext';
import { 
  Activity, Calendar, FileText, Users, Heart, TrendingUp, 
  AlertCircle, CheckCircle, Clock, Zap, Sparkles, Bluetooth, 
  Edit, Brain, Search, Video, Stethoscope, Pill, UserPlus, Building
} from 'lucide-react';
import './UserDashboard.css';

const UserDashboard = () => {
  const { isAutoMode, detectedMode, isDefaultMode } = useMode();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isApprovedDoctor, setIsApprovedDoctor] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    upcomingAppointments: [],
    recentRecords: [],
    healthMetrics: {},
    reminders: []
  });
  const [isDeviceConnected, setIsDeviceConnected] = useState(false);
  const [connectedDeviceName, setConnectedDeviceName] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [showEditMetrics, setShowEditMetrics] = useState(false);
  const [manualMetrics, setManualMetrics] = useState({
    heartRate: '',
    systolic: '',
    diastolic: '',
    glucose: '',
    weight: ''
  });

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const currentUser = JSON.parse(userStr);
        setUser(currentUser);
        
        // Check if user is an approved doctor
        const doctorApplications = JSON.parse(localStorage.getItem('doctorApplications') || '[]');
        const approvedDoctor = doctorApplications.find(
          app => app.email === currentUser.email && app.status === 'approved'
        );
        setIsApprovedDoctor(!!approvedDoctor);
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }

    // Fetch dashboard data
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    // Mock data - replace with actual API calls
    setDashboardData({
      upcomingAppointments: [
        { id: 1, doctor: 'Dr. Smith', date: '2024-01-15', time: '10:00 AM', type: 'Cardiology' }
      ],
      recentRecords: [
        { id: 1, type: 'Blood Test', date: '2024-01-10', status: 'Complete' }
      ],
      healthMetrics: {
        heartRate: 72,
        bloodPressure: '120/80',
        glucose: 95,
        weight: 70,
        lastUpdated: new Date()
      },
      reminders: [
        { id: 1, text: 'Take morning medication', time: '9:00 AM' }
      ]
    });
  };

  const connectBluetoothDevice = async () => {
    setIsConnecting(true);
    
    try {
      // Simulate Bluetooth connection
      setTimeout(() => {
        setIsDeviceConnected(true);
        setConnectedDeviceName('Health Watch Pro');
        setIsConnecting(false);
        
        // Auto-sync health metrics
        syncHealthMetrics();
        
        alert('Device connected! Your health metrics will be synced automatically.');
      }, 2000);
    } catch (error) {
      console.error('Failed to connect device:', error);
      alert('Failed to connect device. Please try again.');
      setIsConnecting(false);
    }
  };

  const disconnectDevice = () => {
    setIsDeviceConnected(false);
    setConnectedDeviceName('');
    alert('Device disconnected');
  };

  const syncHealthMetrics = () => {
    // Simulate syncing metrics from device
    const updatedMetrics = {
      heartRate: 70 + Math.floor(Math.random() * 15),
      bloodPressure: `${118 + Math.floor(Math.random() * 10)}/${78 + Math.floor(Math.random() * 8)}`,
      glucose: 92 + Math.floor(Math.random() * 20),
      weight: 70,
      lastUpdated: new Date()
    };

    setDashboardData(prev => ({
      ...prev,
      healthMetrics: updatedMetrics
    }));
  };

  const handleManualMetricsChange = (field, value) => {
    setManualMetrics(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const saveManualMetrics = () => {
    const updatedMetrics = {
      heartRate: parseInt(manualMetrics.heartRate) || dashboardData.healthMetrics.heartRate,
      bloodPressure: `${manualMetrics.systolic || '120'}/${manualMetrics.diastolic || '80'}`,
      glucose: parseInt(manualMetrics.glucose) || dashboardData.healthMetrics.glucose,
      weight: parseInt(manualMetrics.weight) || dashboardData.healthMetrics.weight,
      lastUpdated: new Date()
    };

    setDashboardData(prev => ({
      ...prev,
      healthMetrics: updatedMetrics
    }));

    setShowEditMetrics(false);
    setManualMetrics({ heartRate: '', systolic: '', diastolic: '', glucose: '', weight: '' });
    alert('Metrics updated successfully!');
  };

  return (
    <div className="user-dashboard">
      {isAutoMode && !isDefaultMode && (
        <div className="auto-mode-banner">
          <Sparkles size={24} />
          <div>
            <strong>Advanced Mode Active</strong>
            <p>Full feature access enabled. All advanced tools are available.</p>
          </div>
        </div>
      )}

      <div className="dashboard-header">
        <div>
          <h1>Welcome back, {user?.name || 'User'}!</h1>
          <p>Here's your health overview</p>
        </div>
        <div className="quick-stats">
          <div className="stat-card">
            <Activity size={24} color="#1E88E5" />
            <div>
              <span className="stat-value">8/10</span>
              <span className="stat-label">Health Score</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <button className="action-card" onClick={() => navigate('/ai-health')}>
            <Brain size={32} color="#9b59b6" />
            <h3>AI Health Assistant</h3>
            <p>Get personalized insights</p>
          </button>
          
          <button className="action-card" onClick={() => navigate('/family-connections')}>
            <Users size={32} color="#1E88E5" />
            <h3>Family Connections</h3>
            <p>Monitor your loved ones</p>
          </button>
          
          <button className="action-card" onClick={() => navigate('/doctors/search')}>
            <Search size={32} color="#D32F2F" />
            <h3>Find Doctors</h3>
            <p>Search specialists</p>
          </button>
          
          <button className="action-card" onClick={() => navigate('/telemedicine')}>
            <Video size={32} color="#2E7D32" />
            <h3>Telemedicine</h3>
            <p>Virtual consultations</p>
          </button>
          
          <button className="action-card" onClick={() => navigate('/appointments')}>
            <Calendar size={32} color="#f39c12" />
            <h3>Appointments</h3>
            <p>Manage your schedule</p>
          </button>
          
          <button className="action-card" onClick={() => navigate('/medical-records')}>
            <FileText size={32} color="#16a085" />
            <h3>Medical Records</h3>
            <p>View your health records</p>
          </button>
          
          <button className="action-card" onClick={() => navigate('/medications')}>
            <Pill size={32} color="#8e44ad" />
            <h3>Medications</h3>
            <p>Track your medicines</p>
          </button>
          
          <button className="action-card join-doctor" onClick={() => navigate('/doctor-register')}>
            <UserPlus size={32} color="#e67e22" />
            <h3>Join as Doctor</h3>
            <p>Become a healthcare provider</p>
          </button>
          
          {isApprovedDoctor && (
            <button className="action-card join-hospital" onClick={() => navigate('/hospital-register')}>
              <Building size={32} color="#16a085" />
              <h3>Register Hospital</h3>
              <p>Register your hospital</p>
            </button>
          )}
        </div>
      </div>

      {/* Health Metrics with Bluetooth */}
      <div className="health-metrics">
        <div className="metrics-header">
          <h2>Health Metrics</h2>
          <div className="metrics-actions">
            {!isDeviceConnected ? (
              <button 
                className="connect-device-btn" 
                onClick={connectBluetoothDevice}
                disabled={isConnecting}
              >
                {isConnecting ? (
                  <>
                    <Bluetooth className="spinning" size={20} />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Bluetooth size={20} />
                    Connect Device
                  </>
                )}
              </button>
            ) : (
              <div className="device-connected-badge">
                <CheckCircle size={20} />
                <span>{connectedDeviceName}</span>
                <button className="disconnect-mini-btn" onClick={disconnectDevice}>
                  ×
                </button>
              </div>
            )}
            <button 
              className="edit-metrics-btn"
              onClick={() => setShowEditMetrics(!showEditMetrics)}
            >
              <Edit size={20} />
              {showEditMetrics ? 'Close' : 'Manual Entry'}
            </button>
          </div>
        </div>

        {/* Manual Entry Form */}
        {showEditMetrics && (
          <div className="manual-metrics-entry">
            <h3>Update Your Metrics</h3>
            <div className="metrics-form">
              <div className="form-field">
                <label>Heart Rate (BPM)</label>
                <input 
                  type="number" 
                  placeholder="72"
                  value={manualMetrics.heartRate}
                  onChange={(e) => handleManualMetricsChange('heartRate', e.target.value)}
                />
              </div>
              <div className="form-field">
                <label>Blood Pressure</label>
                <div className="bp-input">
                  <input 
                    type="number" 
                    placeholder="120"
                    value={manualMetrics.systolic}
                    onChange={(e) => handleManualMetricsChange('systolic', e.target.value)}
                  />
                  <span>/</span>
                  <input 
                    type="number" 
                    placeholder="80"
                    value={manualMetrics.diastolic}
                    onChange={(e) => handleManualMetricsChange('diastolic', e.target.value)}
                  />
                </div>
              </div>
              <div className="form-field">
                <label>Glucose (mg/dL)</label>
                <input 
                  type="number" 
                  placeholder="95"
                  value={manualMetrics.glucose}
                  onChange={(e) => handleManualMetricsChange('glucose', e.target.value)}
                />
              </div>
              <div className="form-field">
                <label>Weight (kg)</label>
                <input 
                  type="number" 
                  placeholder="70"
                  value={manualMetrics.weight}
                  onChange={(e) => handleManualMetricsChange('weight', e.target.value)}
                />
              </div>
            </div>
            <button className="save-metrics-btn" onClick={saveManualMetrics}>
              <CheckCircle size={20} />
              Save Metrics
            </button>
          </div>
        )}

        <div className="metrics-grid">
          <div className="metric-card">
            <Heart size={24} color="#D32F2F" />
            <div className="metric-info">
              <span className="metric-value">{dashboardData.healthMetrics.heartRate} BPM</span>
              <span className="metric-label">Heart Rate</span>
            </div>
            <TrendingUp size={20} color="#2E7D32" />
          </div>
          <div className="metric-card">
            <Activity size={24} color="#1E88E5" />
            <div className="metric-info">
              <span className="metric-value">{dashboardData.healthMetrics.bloodPressure}</span>
              <span className="metric-label">Blood Pressure</span>
            </div>
            <CheckCircle size={20} color="#2E7D32" />
          </div>
          <div className="metric-card">
            <Activity size={24} color="#f39c12" />
            <div className="metric-info">
              <span className="metric-value">{dashboardData.healthMetrics.glucose} mg/dL</span>
              <span className="metric-label">Blood Glucose</span>
            </div>
            <CheckCircle size={20} color="#2E7D32" />
          </div>
          <div className="metric-card">
            <Activity size={24} color="#9b59b6" />
            <div className="metric-info">
              <span className="metric-value">{dashboardData.healthMetrics.weight} kg</span>
              <span className="metric-label">Weight</span>
            </div>
            <TrendingUp size={20} color="#2E7D32" />
          </div>
        </div>

        {dashboardData.healthMetrics.lastUpdated && (
          <p className="last-updated">
            <Clock size={16} />
            Last updated: {dashboardData.healthMetrics.lastUpdated.toLocaleString()}
          </p>
        )}
      </div>

      {/* Appointments & Records */}
      <div className="dashboard-content">
        <div className="content-section">
          <h2>Upcoming Appointments</h2>
          {dashboardData.upcomingAppointments.length > 0 ? (
            dashboardData.upcomingAppointments.map(apt => (
              <div key={apt.id} className="appointment-item">
                <Calendar size={20} />
                <div>
                  <strong>{apt.doctor}</strong>
                  <p>{apt.date} at {apt.time}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="no-data">No upcoming appointments</p>
          )}
        </div>

        <div className="content-section">
          <h2>Recent Records</h2>
          {dashboardData.recentRecords.length > 0 ? (
            dashboardData.recentRecords.map(record => (
              <div key={record.id} className="record-item">
                <FileText size={20} />
                <div>
                  <strong>{record.type}</strong>
                  <p>{record.date}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="no-data">No recent records</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
