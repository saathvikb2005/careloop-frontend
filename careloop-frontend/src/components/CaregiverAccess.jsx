import React from 'react';
import './CaregiverAccess.css';

const CaregiverAccess = ({ permissions, isPatient = false, onUpdate }) => {
  const permissionConfig = {
    viewVitals: {
      icon: '📊',
      label: 'View Vitals',
      description: 'See patient vital signs and health metrics',
      level: 'basic'
    },
    editVitals: {
      icon: '✏️',
      label: 'Edit Vitals',
      description: 'Enter or modify vital sign readings',
      level: 'advanced'
    },
    viewAlerts: {
      icon: '🔔',
      label: 'View Alerts',
      description: 'See all health alerts and notifications',
      level: 'basic'
    },
    acknowledgeAlerts: {
      icon: '✅',
      label: 'Acknowledge Alerts',
      description: 'Mark alerts as seen and acknowledged',
      level: 'basic'
    },
    viewHistory: {
      icon: '📈',
      label: 'View History',
      description: 'Access medical history and trends',
      level: 'basic'
    },
    emergencyControl: {
      icon: '🚨',
      label: 'Emergency Control',
      description: 'Call ambulance and trigger emergency protocols',
      level: 'emergency',
      warning: 'This permission allows calling emergency services'
    },
    receiveNotifications: {
      icon: '📱',
      label: 'Receive Notifications',
      description: 'Get SMS/Email alerts for health events',
      level: 'basic'
    }
  };

  const getLevelBadgeClass = (level) => {
    switch (level) {
      case 'basic': return 'level-basic';
      case 'advanced': return 'level-advanced';
      case 'emergency': return 'level-emergency';
      default: return 'level-basic';
    }
  };

  const getLevelLabel = (level) => {
    switch (level) {
      case 'basic': return 'Basic';
      case 'advanced': return 'Advanced';
      case 'emergency': return 'Emergency';
      default: return 'Basic';
    }
  };

  const handleToggle = (permissionKey) => {
    if (isPatient && onUpdate) {
      onUpdate({
        ...permissions,
        [permissionKey]: !permissions[permissionKey]
      });
    }
  };

  return (
    <div className="caregiver-access">
      <div className="access-header">
        <h3>🔐 Access Permissions</h3>
        <p className="access-subtitle">
          {isPatient 
            ? 'Control what your caregiver can see and do' 
            : 'Your current access level'}
        </p>
      </div>

      <div className="permissions-container">
        {Object.entries(permissionConfig).map(([key, config]) => {
          const isEnabled = permissions?.[key] || false;
          
          return (
            <div 
              key={key} 
              className={`permission-card ${isEnabled ? 'enabled' : 'disabled'} ${config.level}`}
              onClick={() => isPatient && handleToggle(key)}
              style={{ cursor: isPatient ? 'pointer' : 'default' }}
            >
              <div className="permission-header">
                <div className="permission-icon">{config.icon}</div>
                <div className="permission-info">
                  <h4>{config.label}</h4>
                  <span className={`level-badge ${getLevelBadgeClass(config.level)}`}>
                    {getLevelLabel(config.level)}
                  </span>
                </div>
                <div className="permission-toggle">
                  {isEnabled ? (
                    <span className="toggle-on">✓ Enabled</span>
                  ) : (
                    <span className="toggle-off">✗ Disabled</span>
                  )}
                </div>
              </div>
              
              <p className="permission-description">{config.description}</p>
              
              {config.warning && isEnabled && (
                <div className="permission-warning">
                  ⚠️ {config.warning}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!isPatient && (
        <div className="access-note">
          <p>
            ℹ️ To modify your permissions, please contact {permissions?.patientName || 'the patient'}.
          </p>
        </div>
      )}

      <div className="preset-templates">
        <h4>Quick Presets</h4>
        <div className="preset-buttons">
          <button 
            className="preset-btn view-only"
            onClick={() => isPatient && onUpdate({
              viewVitals: true,
              editVitals: false,
              viewAlerts: true,
              acknowledgeAlerts: false,
              viewHistory: true,
              emergencyControl: false,
              receiveNotifications: true
            })}
            disabled={!isPatient}
          >
            👁️ View Only
          </button>
          
          <button 
            className="preset-btn standard"
            onClick={() => isPatient && onUpdate({
              viewVitals: true,
              editVitals: false,
              viewAlerts: true,
              acknowledgeAlerts: true,
              viewHistory: true,
              emergencyControl: false,
              receiveNotifications: true
            })}
            disabled={!isPatient}
          >
            ⭐ Standard Caregiver
          </button>
          
          <button 
            className="preset-btn full-access"
            onClick={() => isPatient && onUpdate({
              viewVitals: true,
              editVitals: true,
              viewAlerts: true,
              acknowledgeAlerts: true,
              viewHistory: true,
              emergencyControl: true,
              receiveNotifications: true
            })}
            disabled={!isPatient}
          >
            🔓 Full Access
          </button>
        </div>
      </div>
    </div>
  );
};

export default CaregiverAccess;
