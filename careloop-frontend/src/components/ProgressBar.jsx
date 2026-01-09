import React from 'react';
import './ProgressBar.css';

/**
 * ProgressBar Component
 * 
 * Visual progress indicator for operations with known progress
 * Supports different colors and sizes
 */
const ProgressBar = ({ 
  progress = 0, 
  max = 100,
  label = '',
  showPercentage = true,
  color = 'primary',
  size = 'medium',
  striped = false,
  animated = false
}) => {
  const percentage = Math.min(Math.max((progress / max) * 100, 0), 100);
  
  const classes = [
    'progress-bar',
    `progress-${size}`,
    `progress-${color}`,
    striped && 'progress-striped',
    animated && 'progress-animated'
  ].filter(Boolean).join(' ');

  return (
    <div className="progress-container">
      {(label || showPercentage) && (
        <div className="progress-header">
          {label && <span className="progress-label">{label}</span>}
          {showPercentage && (
            <span className="progress-percentage">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}
      <div className={classes}>
        <div 
          className="progress-fill"
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={max}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
