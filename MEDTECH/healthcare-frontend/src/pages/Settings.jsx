import React, { useState, useEffect } from "react";
import { Bell, Moon, Globe, Lock, Shield, Eye, Volume2, Smartphone } from "lucide-react";
import { useMode } from '../contexts/ModeContext';
import "./Settings.css";

const Settings = () => {
  const { rawMode, switchToMode, isAutoMode } = useMode();
  
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: true,
      sms: false,
      appointments: true,
      medications: true,
      healthReminders: true,
      promotions: false
    },
    privacy: {
      shareHealthData: false,
      allowAnalytics: true,
      publicProfile: false
    },
    preferences: {
      language: "en",
      theme: "light",
      timezone: "Asia/Kolkata"
    }
  });

  const [notificationPermission, setNotificationPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem('appSettings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  const handleToggle = (category, setting) => {
    setSettings(prev => {
      const updated = {
        ...prev,
        [category]: {
          ...prev[category],
          [setting]: !prev[category][setting]
        }
      };
      localStorage.setItem('appSettings', JSON.stringify(updated));
      return updated;
    });
  };

  const handleSelectChange = (category, setting, value) => {
    setSettings(prev => {
      const updated = {
        ...prev,
        [category]: {
          ...prev[category],
          [setting]: value
        }
      };
      localStorage.setItem('appSettings', JSON.stringify(updated));
      return updated;
    });
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      
      if (permission === 'granted') {
        new Notification('HealthEase', {
          body: 'Notifications enabled successfully!',
          icon: '/favicon.ico'
        });
        handleToggle('notifications', 'push');
      }
    }
  };

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h1>Settings</h1>
        <p>Manage your app preferences and notifications</p>
      </div>

      <div className="settings-content">
        {/* Notifications Section */}
        <div className="settings-section">
          <div className="section-title">
            <Bell size={24} />
            <h2>Notifications</h2>
          </div>
          
          <div className="settings-group">
            <div className="setting-item">
              <div className="setting-info">
                <h3>Push Notifications</h3>
                <p>Receive real-time notifications on this device</p>
              </div>
              <button 
                className={`toggle-btn ${settings.notifications.push ? 'active' : ''}`}
                onClick={() => {
                  if (!settings.notifications.push && notificationPermission !== 'granted') {
                    requestNotificationPermission();
                  } else {
                    handleToggle('notifications', 'push');
                  }
                }}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <h3>Email Notifications</h3>
                <p>Get updates via email</p>
              </div>
              <button 
                className={`toggle-btn ${settings.notifications.email ? 'active' : ''}`}
                onClick={() => handleToggle('notifications', 'email')}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <h3>SMS Notifications</h3>
                <p>Receive text messages for important updates</p>
              </div>
              <button 
                className={`toggle-btn ${settings.notifications.sms ? 'active' : ''}`}
                onClick={() => handleToggle('notifications', 'sms')}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="settings-subsection">
              <h4>Notification Types</h4>
              
              <div className="setting-item">
                <div className="setting-info">
                  <h3>Appointment Reminders</h3>
                  <p>Get notified about upcoming appointments</p>
                </div>
                <button 
                  className={`toggle-btn ${settings.notifications.appointments ? 'active' : ''}`}
                  onClick={() => handleToggle('notifications', 'appointments')}
                >
                  <span className="toggle-slider"></span>
                </button>
              </div>

              <div className="setting-item">
                <div className="setting-info">
                  <h3>Medication Reminders</h3>
                  <p>Never miss a dose</p>
                </div>
                <button 
                  className={`toggle-btn ${settings.notifications.medications ? 'active' : ''}`}
                  onClick={() => handleToggle('notifications', 'medications')}
                >
                  <span className="toggle-slider"></span>
                </button>
              </div>

              <div className="setting-item">
                <div className="setting-info">
                  <h3>Health Reminders</h3>
                  <p>Get reminders for checkups and health tracking</p>
                </div>
                <button 
                  className={`toggle-btn ${settings.notifications.healthReminders ? 'active' : ''}`}
                  onClick={() => handleToggle('notifications', 'healthReminders')}
                >
                  <span className="toggle-slider"></span>
                </button>
              </div>

              <div className="setting-item">
                <div className="setting-info">
                  <h3>Promotions & News</h3>
                  <p>Health tips and special offers</p>
                </div>
                <button 
                  className={`toggle-btn ${settings.notifications.promotions ? 'active' : ''}`}
                  onClick={() => handleToggle('notifications', 'promotions')}
                >
                  <span className="toggle-slider"></span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Privacy Section */}
        <div className="settings-section">
          <div className="section-title">
            <Shield size={24} />
            <h2>Privacy & Security</h2>
          </div>
          
          <div className="settings-group">
            <div className="setting-item">
              <div className="setting-info">
                <h3>Share Health Data</h3>
                <p>Allow doctors to view your health records</p>
              </div>
              <button 
                className={`toggle-btn ${settings.privacy.shareHealthData ? 'active' : ''}`}
                onClick={() => handleToggle('privacy', 'shareHealthData')}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <h3>Analytics</h3>
                <p>Help improve the app with usage data</p>
              </div>
              <button 
                className={`toggle-btn ${settings.privacy.allowAnalytics ? 'active' : ''}`}
                onClick={() => handleToggle('privacy', 'allowAnalytics')}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <h3>Public Profile</h3>
                <p>Make your profile visible to other users</p>
              </div>
              <button 
                className={`toggle-btn ${settings.privacy.publicProfile ? 'active' : ''}`}
                onClick={() => handleToggle('privacy', 'publicProfile')}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>
          </div>
        </div>

        {/* Preferences Section */}
        <div className="settings-section">
          <div className="section-title">
            <Globe size={24} />
            <h2>Preferences</h2>
          </div>
          
          <div className="settings-group">
            <div className="setting-item">
              <div className="setting-info">
                <h3>Language</h3>
                <p>Choose your preferred language</p>
              </div>
              <select 
                value={settings.preferences.language}
                onChange={(e) => handleSelectChange('preferences', 'language', e.target.value)}
                className="setting-select"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी (Hindi)</option>
                <option value="ta">தமிழ் (Tamil)</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="bn">বাংলা (Bengali)</option>
                <option value="mr">मराठी (Marathi)</option>
              </select>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <h3>Theme</h3>
                <p>Choose light or dark mode</p>
              </div>
              <select 
                value={settings.preferences.theme}
                onChange={(e) => handleSelectChange('preferences', 'theme', e.target.value)}
                className="setting-select"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="auto">Auto</option>
              </select>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <h3>Timezone</h3>
                <p>Set your local timezone</p>
              </div>
              <select 
                value={settings.preferences.timezone}
                onChange={(e) => handleSelectChange('preferences', 'timezone', e.target.value)}
                className="setting-select"
              >
                <option value="Asia/Kolkata">IST - India (Kolkata)</option>
                <option value="Asia/Mumbai">IST - India (Mumbai)</option>
                <option value="Asia/Delhi">IST - India (Delhi)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Display Mode Section */}
        <div className="settings-section">
          <div className="section-title">
            <Eye size={24} />
            <h2>Display Mode</h2>
          </div>
          
          <div className="settings-group">
            <div className="setting-item">
              <div className="setting-info">
                <h3>Interface Mode</h3>
                <p>Select the interface mode that suits you best</p>
              </div>
              <select 
                value={rawMode} 
                onChange={(e) => switchToMode(e.target.value)}
                className="mode-select"
              >
                <option value="auto">Auto (Recommended) - Detects best mode for you</option>
                <option value="default">Senior Mode - Simple, large text interface</option>
                <option value="advanced">Advanced Mode - All features</option>
              </select>
              {isAutoMode && (
                <p className="setting-hint">
                  Auto mode automatically selects the best interface based on your age and health profile.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="settings-footer">
          <button className="save-all-btn">Save All Settings</button>
          <p className="settings-note">Settings are automatically saved</p>
        </div>
      </div>
    </div>
  );
};

export default Settings;
