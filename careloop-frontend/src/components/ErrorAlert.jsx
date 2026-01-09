import React from 'react';
import './ErrorAlert.css';

/**
 * ErrorAlert Component
 * 
 * Displays error messages with different severity levels
 * Supports dismissible alerts and retry actions
 */
const ErrorAlert = ({ 
  message, 
  type = 'error', 
  onDismiss = null,
  onRetry = null,
  title = null
}) => {
  const getIcon = () => {
    switch (type) {
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      default:
        return '❌';
    }
  };

  const getTitle = () => {
    if (title) return title;
    
    switch (type) {
      case 'error':
        return 'Error';
      case 'warning':
        return 'Warning';
      case 'info':
        return 'Information';
      default:
        return 'Error';
    }
  };

  return (
    <div className={`error-alert alert-${type}`} role="alert">
      <div className="alert-header">
        <span className="alert-icon">{getIcon()}</span>
        <h3 className="alert-title">{getTitle()}</h3>
        {onDismiss && (
          <button 
            className="alert-dismiss" 
            onClick={onDismiss}
            aria-label="Dismiss alert"
          >
            ✕
          </button>
        )}
      </div>
      <div className="alert-body">
        <p className="alert-message">{message}</p>
        {onRetry && (
          <button 
            className="alert-retry-btn"
            onClick={onRetry}
          >
            🔄 Try Again
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorAlert;
