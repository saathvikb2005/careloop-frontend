import React from 'react';
import './LoadingSpinner.css';

/**
 * LoadingSpinner Component
 * 
 * A reusable loading spinner with multiple size variants
 * Used throughout the app to indicate async operations
 */
const LoadingSpinner = ({ 
  size = 'medium', 
  message = '', 
  fullPage = false,
  overlay = false 
}) => {
  const sizeClass = `spinner-${size}`;
  
  const spinner = (
    <div className={`loading-spinner ${sizeClass}`}>
      <div className="spinner"></div>
      {message && <p className="loading-message">{message}</p>}
    </div>
  );

  if (fullPage) {
    return (
      <div className="loading-fullpage">
        {spinner}
      </div>
    );
  }

  if (overlay) {
    return (
      <div className="loading-overlay">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default LoadingSpinner;
