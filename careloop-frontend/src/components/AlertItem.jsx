import React from 'react';
import PropTypes from 'prop-types';
import { formatTimestamp } from '../utils/helpers';
import './AlertItem.css';

const AlertItem = ({ 
  alert,
  onAcknowledge = null,
  onResolve = null,
  showActions = true,
  compact = false,
  ...props 
}) => {
  const { 
    severity, 
    timestamp, 
    alerts = [],
    criticalVitals = [],
    status = 'pending',
    patientName,
    notificationPlan
  } = alert;

  const getSeverityClass = (severityLabel) => {
    const severityMap = {
      'Normal': 'alert-normal',
      'Mild Concern': 'alert-mild',
      'Moderate Risk': 'alert-moderate',
      'High Risk': 'alert-high',
      'Emergency': 'alert-emergency'
    };
    return severityMap[severityLabel] || 'alert-normal';
  };

  const severityClass = getSeverityClass(severity);
  const containerClasses = ['alert-item', severityClass, compact && 'alert-compact', status].filter(Boolean).join(' ');

  return (
    <div className={containerClasses} {...props}>
      <div className="alert-item-header">
        <div className="alert-severity-badge">
          <span className="severity-dot"></span>
          {severity}
        </div>
        <div className="alert-timestamp">
          {formatTimestamp(timestamp)}
        </div>
      </div>

      {patientName && !compact && (
        <div className="alert-patient-name">
          Patient: <strong>{patientName}</strong>
        </div>
      )}

      <div className="alert-item-body">
        {alerts.length > 0 && (
          <div className="alert-messages">
            {alerts.map((alertMsg, index) => (
              <div key={index} className="alert-message">
                <span className="alert-message-icon">⚠️</span>
                <span className="alert-message-text">{alertMsg.message}</span>
              </div>
            ))}
          </div>
        )}

        {criticalVitals.length > 0 && !compact && (
          <div className="critical-vitals">
            <h4>Critical Vitals:</h4>
            <ul>
              {criticalVitals.map((vital, index) => (
                <li key={index}>
                  <strong>{vital.type}:</strong> {vital.message}
                </li>
              ))}
            </ul>
          </div>
        )}

        {notificationPlan && !compact && (
          <div className="notification-plan">
            <h4>Action Plan:</h4>
            <ul>
              {notificationPlan.actions.map((action, index) => (
                <li key={index}>{action}</li>
              ))}
            </ul>
            {notificationPlan.roles.length > 0 && (
              <div className="notified-roles">
                <strong>Notified:</strong> {notificationPlan.roles.join(', ')}
              </div>
            )}
          </div>
        )}
      </div>

      {showActions && status === 'pending' && (
        <div className="alert-item-actions">
          {onAcknowledge && (
            <button 
              className="btn-acknowledge"
              onClick={() => onAcknowledge(alert)}
            >
              Acknowledge
            </button>
          )}
          {onResolve && (
            <button 
              className="btn-resolve"
              onClick={() => onResolve(alert)}
            >
              Resolve
            </button>
          )}
        </div>
      )}

      {status === 'acknowledged' && (
        <div className="alert-status-badge acknowledged">
          ✓ Acknowledged
        </div>
      )}

      {status === 'resolved' && (
        <div className="alert-status-badge resolved">
          ✓ Resolved
        </div>
      )}
    </div>
  );
};

AlertItem.propTypes = {
  alert: PropTypes.shape({
    id: PropTypes.string,
    severity: PropTypes.string.isRequired,
    timestamp: PropTypes.string.isRequired,
    alerts: PropTypes.array,
    criticalVitals: PropTypes.array,
    status: PropTypes.string,
    patientName: PropTypes.string,
    notificationPlan: PropTypes.object,
  }).isRequired,
  onAcknowledge: PropTypes.func,
  onResolve: PropTypes.func,
  showActions: PropTypes.bool,
  compact: PropTypes.bool,
};

export default AlertItem;
