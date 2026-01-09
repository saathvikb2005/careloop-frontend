import React, { useState, useEffect } from 'react';
import { Activity, Heart, Droplet, Wind, TrendingUp, TrendingDown, AlertTriangle, Phone, Bell, Wifi, WifiOff, Bluetooth, Smartphone, CheckCircle } from 'lucide-react';
import './VitalSignsMonitoring.css';

const VitalSignsMonitoring = () => {
  const [vitalSigns, setVitalSigns] = useState({
    bloodPressure: { systolic: 0, diastolic: 0, timestamp: new Date() },
    glucose: { value: 0, timestamp: new Date() },
    heartRate: { value: 0, timestamp: new Date() },
    oxygenSaturation: { value: 0, timestamp: new Date() }
  });

  const [alerts, setAlerts] = useState([]);
  const [trends, setTrends] = useState({});
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [showDeviceConnect, setShowDeviceConnect] = useState(false);
  const [isDeviceConnected, setIsDeviceConnected] = useState(false);
  const [connectedDeviceName, setConnectedDeviceName] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true);
  const [syncInterval, setSyncInterval] = useState(30000); // 30 seconds
  const [notificationSettings, setNotificationSettings] = useState({
    highBP: true,
    lowBP: true,
    highGlucose: true,
    lowOxygen: true,
    irregularHeartRate: true
  });
  const [autoNotifyCaregiver, setAutoNotifyCaregiver] = useState(true);
  const [trendAnalysis, setTrendAnalysis] = useState({});

  // Define all functions BEFORE they're used in JSX
  const callCaregiver = () => {
    alert('Calling primary caregiver...');
  };

  const callDoctor = () => {
    alert('Calling doctor...');
  };

  const getStatusColor = (vital, value) => {
    switch(vital) {
      case 'bp':
        if (value.systolic > 140 || value.diastolic > 90) return 'danger';
        if (value.systolic > 130 || value.diastolic > 85) return 'warning';
        return 'normal';
      case 'glucose':
        if (value > 140) return 'danger';
        if (value > 120) return 'warning';
        return 'normal';
      case 'heartRate':
        if (value > 100 || value < 60) return 'warning';
        return 'normal';
      case 'oxygen':
        if (value < 95) return 'danger';
        if (value < 97) return 'warning';
        return 'normal';
      default:
        return 'normal';
    }
  };

  const getCurrentLocation = async () => {
    return new Promise((resolve) => {
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          }),
          () => resolve(null)
        );
      } else {
        resolve(null);
      }
    });
  };

  const sendPushNotification = async (alert) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Health Alert', {
        body: `${alert.message}: ${alert.value}`,
        icon: '/health-icon.png',
        badge: '/badge.png',
        vibrate: [200, 100, 200]
      });
    }
  };

  const notifyCaregiver = async (alert) => {
    try {
      await fetch('/api/notify-caregiver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: localStorage.getItem('userId'),
          alert: alert,
          timestamp: new Date().toISOString()
        })
      });
    } catch (error) {
      console.error('Failed to notify caregiver:', error);
    }
  };

  const notifyEmergencyContact = async (alert) => {
    try {
      await fetch('/api/emergency-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: localStorage.getItem('userId'),
          alert: alert,
          location: await getCurrentLocation(),
          timestamp: new Date().toISOString()
        })
      });
    } catch (error) {
      console.error('Failed to notify emergency contact:', error);
    }
  };

  const checkForAnomalies = async (data) => {
    const newAlerts = [];

    // Blood Pressure checks with auto-notification
    if (data.bloodPressure.systolic > 140 || data.bloodPressure.diastolic > 90) {
      const alert = {
        type: 'warning',
        message: 'High Blood Pressure Detected',
        vital: 'Blood Pressure',
        severity: 'high',
        value: `${data.bloodPressure.systolic}/${data.bloodPressure.diastolic}`
      };
      newAlerts.push(alert);
      
      if (notificationSettings.highBP) {
        await sendPushNotification(alert);
      }
      
      if (autoNotifyCaregiver && data.bloodPressure.systolic > 160) {
        await notifyCaregiver(alert);
      }
    }

    // Glucose checks with auto-notification
    if (data.glucose.value > 140) {
      const alert = {
        type: 'warning',
        message: 'Elevated Blood Sugar',
        vital: 'Glucose',
        severity: data.glucose.value > 180 ? 'critical' : 'medium',
        value: data.glucose.value
      };
      newAlerts.push(alert);
      
      if (notificationSettings.highGlucose) {
        await sendPushNotification(alert);
      }
      
      if (autoNotifyCaregiver && data.glucose.value > 180) {
        await notifyCaregiver(alert);
      }
    }

    // Critical oxygen level - immediate caregiver notification
    if (data.oxygenSaturation.value < 90) {
      const alert = {
        type: 'danger',
        message: 'CRITICAL: Low Oxygen Levels',
        vital: 'Oxygen',
        severity: 'critical',
        value: data.oxygenSaturation.value
      };
      newAlerts.push(alert);
      await sendPushNotification(alert);
      await notifyCaregiver(alert);
      await notifyEmergencyContact(alert);
    }

    setAlerts(newAlerts);
  };

  const fetchVitalSigns = async () => {
    // Simulated data - replace with actual API call
    const mockData = {
      bloodPressure: { 
        systolic: 120 + Math.floor(Math.random() * 20), 
        diastolic: 80 + Math.floor(Math.random() * 15),
        timestamp: new Date()
      },
      glucose: { 
        value: 95 + Math.floor(Math.random() * 30),
        timestamp: new Date()
      },
      heartRate: { 
        value: 70 + Math.floor(Math.random() * 20),
        timestamp: new Date()
      },
      oxygenSaturation: { 
        value: 95 + Math.floor(Math.random() * 5),
        timestamp: new Date()
      }
    };

    setVitalSigns(mockData);
    checkForAnomalies(mockData);
  };

  const calculateTrend = (vitalType) => {
    // Mock trend calculation - replace with actual historical data
    const recentReadings = []; // Fetch from backend
    if (recentReadings.length < 2) return 'stable';
    
    const average = recentReadings.reduce((a, b) => a + b, 0) / recentReadings.length;
    const lastReading = recentReadings[recentReadings.length - 1];
    
    if (lastReading > average * 1.1) return 'increasing';
    if (lastReading < average * 0.9) return 'decreasing';
    return 'stable';
  };

  const analyzeTrends = () => {
    // Analyze patterns over time
    const trends = {
      bp: calculateTrend('bloodPressure'),
      glucose: calculateTrend('glucose'),
      heartRate: calculateTrend('heartRate')
    };
    setTrendAnalysis(trends);
  };

  const handleDeviceData = (data) => {
    const updatedVitals = { ...vitalSigns };
    
    if (data.bloodPressure) {
      updatedVitals.bloodPressure = { 
        systolic: data.bloodPressure.systolic, 
        diastolic: data.bloodPressure.diastolic,
        timestamp: new Date() 
      };
    }
    if (data.heartRate) {
      updatedVitals.heartRate = { 
        value: data.heartRate,
        timestamp: new Date() 
      };
    }
    if (data.glucose) {
      updatedVitals.glucose = { 
        value: data.glucose,
        timestamp: new Date() 
      };
    }
    if (data.oxygen) {
      updatedVitals.oxygenSaturation = { 
        value: data.oxygen,
        timestamp: new Date() 
      };
    }
    
    setVitalSigns(updatedVitals);
    checkForAnomalies(updatedVitals);
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  };

  const connectBluetoothDevice = async () => {
    setIsConnecting(true);
    
    try {
      // Simulate Bluetooth connection
      setTimeout(() => {
        setIsDeviceConnected(true);
        setConnectedDeviceName('Health Watch Pro');
        setAutoSyncEnabled(true);
        setIsConnecting(false);
        
        // Start auto-syncing data from device
        startDeviceSync();
        
        alert('Device connected successfully! Your vitals will be synced automatically.');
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
    setAutoSyncEnabled(false);
    alert('Device disconnected');
  };

  const startDeviceSync = () => {
    // Simulate receiving data from connected device
    const syncInterval = setInterval(() => {
      if (!isDeviceConnected) {
        clearInterval(syncInterval);
        return;
      }

      // Simulate device data
      const deviceData = {
        bloodPressure: { 
          systolic: 118 + Math.floor(Math.random() * 15), 
          diastolic: 78 + Math.floor(Math.random() * 12),
          timestamp: new Date()
        },
        glucose: { 
          value: 92 + Math.floor(Math.random() * 25),
          timestamp: new Date()
        },
        heartRate: { 
          value: 68 + Math.floor(Math.random() * 18),
          timestamp: new Date()
        },
        oxygenSaturation: { 
          value: 96 + Math.floor(Math.random() * 4),
          timestamp: new Date()
        }
      };

      setVitalSigns(deviceData);
      checkForAnomalies(deviceData);
    }, 30000); // Sync every 30 seconds
  };

  // Effects
  useEffect(() => {
    requestNotificationPermission();
    fetchVitalSigns();
  }, []);

  useEffect(() => {
    if (autoSyncEnabled) {
      const interval = setInterval(() => {
        fetchVitalSigns();
        analyzeTrends();
      }, syncInterval);
      
      return () => clearInterval(interval);
    }
  }, [autoSyncEnabled, syncInterval]);

  return (
    <div className="vital-signs-monitoring">
      <div className="monitoring-header">
        <h1>Health Monitoring</h1>
        <div className="sync-status">
          {autoSyncEnabled ? (
            <span className="sync-active">
              <Wifi size={20} />
              Auto-Sync Active
            </span>
          ) : (
            <span className="sync-inactive">
              <WifiOff size={20} />
              Manual Mode
            </span>
          )}
        </div>
        <div className="quick-actions">
          <button className="call-btn caregiver" onClick={callCaregiver}>
            <Phone size={24} />
            Call Caregiver
          </button>
          <button className="call-btn doctor" onClick={callDoctor}>
            <Phone size={24} />
            Call Doctor
          </button>
        </div>
      </div>

      {/* Smart Settings Panel */}
      <div className="smart-settings-panel">
        <h3>Automation Settings</h3>
        <div className="settings-grid">
          <label className="setting-toggle">
            <input
              type="checkbox"
              checked={autoSyncEnabled}
              onChange={(e) => setAutoSyncEnabled(e.target.checked)}
              disabled={isDeviceConnected}
            />
            <span>Auto-sync vital signs</span>
          </label>
          
          <label className="setting-toggle">
            <input
              type="checkbox"
              checked={autoNotifyCaregiver}
              onChange={(e) => setAutoNotifyCaregiver(e.target.checked)}
            />
            <span>Auto-notify caregiver on critical readings</span>
          </label>

          <div className="sync-interval-control">
            <label>Sync Frequency:</label>
            <select 
              value={syncInterval} 
              onChange={(e) => setSyncInterval(Number(e.target.value))}
              disabled={isDeviceConnected}
            >
              <option value={15000}>Every 15 seconds</option>
              <option value={30000}>Every 30 seconds</option>
              <option value={60000}>Every minute</option>
              <option value={300000}>Every 5 minutes</option>
            </select>
          </div>
        </div>
      </div>

      {/* Trend Analysis Section */}
      {Object.keys(trendAnalysis).length > 0 && (
        <div className="trend-analysis-section">
          <h3>Health Trends</h3>
          <div className="trends-grid">
            <div className="trend-card">
              <Activity size={24} />
              <span>Blood Pressure: </span>
              <span className={`trend ${trendAnalysis.bp}`}>
                {trendAnalysis.bp === 'increasing' ? <TrendingUp /> : 
                 trendAnalysis.bp === 'decreasing' ? <TrendingDown /> : '→'}
                {trendAnalysis.bp}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Alerts Section */}
      {alerts.length > 0 && (
        <div className="alerts-section">
          {alerts.map((alert, index) => (
            <div key={index} className={`alert alert-${alert.severity}`}>
              <AlertTriangle size={24} />
              <div className="alert-content">
                <strong>{alert.message}</strong>
                <p>{alert.vital} - Immediate attention recommended</p>
              </div>
              <button className="alert-action">
                <Bell size={20} /> Notify
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Vital Signs Cards */}
      <div className="vitals-grid">
        <div className={`vital-card ${getStatusColor('bp', vitalSigns.bloodPressure)}`}>
          <div className="vital-header">
            <Activity size={32} className="vital-icon" />
            <h3>Blood Pressure</h3>
          </div>
          <div className="vital-reading">
            <span className="reading-large">
              {vitalSigns.bloodPressure.systolic}/{vitalSigns.bloodPressure.diastolic}
            </span>
            <span className="reading-unit">mmHg</span>
          </div>
          <div className="vital-trend">
            <TrendingUp size={16} />
            <span>Normal Range: 120/80</span>
          </div>
          <div className="vital-time">
            Last updated: {vitalSigns.bloodPressure.timestamp.toLocaleTimeString()}
          </div>
        </div>

        <div className={`vital-card ${getStatusColor('glucose', vitalSigns.glucose.value)}`}>
          <div className="vital-header">
            <Droplet size={32} className="vital-icon" />
            <h3>Blood Glucose</h3>
          </div>
          <div className="vital-reading">
            <span className="reading-large">{vitalSigns.glucose.value}</span>
            <span className="reading-unit">mg/dL</span>
          </div>
          <div className="vital-trend">
            <TrendingUp size={16} />
            <span>Target: 80-120</span>
          </div>
          <div className="vital-time">
            Last updated: {vitalSigns.glucose.timestamp.toLocaleTimeString()}
          </div>
        </div>

        <div className={`vital-card ${getStatusColor('heartRate', vitalSigns.heartRate.value)}`}>
          <div className="vital-header">
            <Heart size={32} className="vital-icon" />
            <h3>Heart Rate</h3>
          </div>
          <div className="vital-reading">
            <span className="reading-large">{vitalSigns.heartRate.value}</span>
            <span className="reading-unit">BPM</span>
          </div>
          <div className="vital-trend">
            <TrendingUp size={16} />
            <span>Normal: 60-100</span>
          </div>
          <div className="vital-time">
            Last updated: {vitalSigns.heartRate.timestamp.toLocaleTimeString()}
          </div>
        </div>

        <div className={`vital-card ${getStatusColor('oxygen', vitalSigns.oxygenSaturation.value)}`}>
          <div className="vital-header">
            <Wind size={32} className="vital-icon" />
            <h3>Oxygen Level</h3>
          </div>
          <div className="vital-reading">
            <span className="reading-large">{vitalSigns.oxygenSaturation.value}</span>
            <span className="reading-unit">%</span>
          </div>
          <div className="vital-trend">
            <TrendingUp size={16} />
            <span>Normal: 95-100%</span>
          </div>
          <div className="vital-time">
            Last updated: {vitalSigns.oxygenSaturation.timestamp.toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Manual Input Section - Simplified */}
      <div className="manual-input-section">
        <h2>Record Your Readings</h2>
        
        <div className="input-options">
          {/* Single Device Connection Card */}
          <div className="option-card">
            <Bluetooth size={48} color="#3498db" />
            <h3>Smart Device Connection</h3>
            <p>Connect your smartwatch or health monitor for automatic syncing</p>
            
            {!isDeviceConnected ? (
              <button 
                className="large-input-btn device"
                onClick={connectBluetoothDevice}
                disabled={isConnecting}
              >
                {isConnecting ? (
                  <>
                    <Bluetooth className="spinning" size={24} />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Bluetooth size={24} />
                    Connect Bluetooth Device
                  </>
                )}
              </button>
            ) : (
              <div className="connected-device-info">
                <div className="connected-badge">
                  <CheckCircle size={24} color="#27ae60" />
                  <div>
                    <strong>Connected</strong>
                    <p>{connectedDeviceName}</p>
                  </div>
                </div>
                <button 
                  className="disconnect-btn"
                  onClick={disconnectDevice}
                >
                  Disconnect
                </button>
              </div>
            )}
            
            {isDeviceConnected && (
              <div className="sync-info">
                <Bell size={16} />
                <span>Auto-syncing all vitals every 30 seconds</span>
              </div>
            )}
          </div>

          {/* Manual Entry Card */}
          <div className="option-card">
            <Smartphone size={48} color="#27ae60" />
            <h3>Manual Entry</h3>
            <p>Enter readings manually from your device</p>
            <button 
              className="large-input-btn manual"
              onClick={() => setShowManualEntry(!showManualEntry)}
            >
              <Activity size={24} />
              Enter Manually
            </button>
          </div>
        </div>

        {/* Manual Entry Form */}
        {showManualEntry && (
          <div className="manual-entry-form">
            <h3>Enter Your Readings</h3>
            <div className="entry-grid">
              <div className="entry-field">
                <label>Blood Pressure</label>
                <div className="bp-inputs">
                  <input type="number" placeholder="Systolic" />
                  <span>/</span>
                  <input type="number" placeholder="Diastolic" />
                </div>
              </div>
              
              <div className="entry-field">
                <label>Blood Glucose (mg/dL)</label>
                <input type="number" placeholder="Enter value" />
              </div>
              
              <div className="entry-field">
                <label>Heart Rate (BPM)</label>
                <input type="number" placeholder="Enter value" />
              </div>
              
              <div className="entry-field">
                <label>Oxygen Level (%)</label>
                <input type="number" placeholder="Enter value" />
              </div>
            </div>
            
            <button className="save-readings-btn">
              <CheckCircle size={20} />
              Save Readings
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default VitalSignsMonitoring;
