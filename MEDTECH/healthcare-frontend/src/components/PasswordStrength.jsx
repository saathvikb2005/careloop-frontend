// Password strength indicator component
import React from 'react';
import { Check, X, AlertCircle } from 'lucide-react';

const PasswordStrength = ({ password, validation }) => {
  if (!password) return null;

  const getStrengthColor = (strength) => {
    if (strength < 30) return 'bg-red-500';
    if (strength < 60) return 'bg-yellow-500';
    if (strength < 80) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getStrengthText = (strength) => {
    if (strength < 30) return 'Weak';
    if (strength < 60) return 'Fair';
    if (strength < 80) return 'Good';
    return 'Strong';
  };

  const requirements = [
    { test: password.length >= 8, text: 'At least 8 characters' },
    { test: /[a-z]/.test(password), text: 'One lowercase letter' },
    { test: /[A-Z]/.test(password), text: 'One uppercase letter' },
    { test: /[0-9]/.test(password), text: 'One number' },
    { test: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password), text: 'One special character' }
  ];

  return (
    <div className="password-strength">
      {/* Strength Bar */}
      <div className="strength-bar-container">
        <div className="strength-bar-background">
          <div 
            className={`strength-bar-fill ${getStrengthColor(validation.strength)}`}
            style={{ width: `${validation.strength}%` }}
          />
        </div>
        <span className="strength-text">
          {getStrengthText(validation.strength)}
        </span>
      </div>

      {/* Requirements List */}
      <div className="requirements-list">
        {requirements.map((req, index) => (
          <div key={index} className={`requirement ${req.test ? 'met' : 'unmet'}`}>
            {req.test ? (
              <Check size={14} className="requirement-icon success" />
            ) : (
              <X size={14} className="requirement-icon error" />
            )}
            <span className="requirement-text">{req.text}</span>
          </div>
        ))}
      </div>

      {/* Error Messages */}
      {validation.errors && validation.errors.length > 0 && (
        <div className="validation-errors">
          {validation.errors.map((error, index) => (
            <div key={index} className="validation-error">
              <AlertCircle size={14} />
              <span>{error}</span>
            </div>
          ))}
        </div>
      )}

      <style jsx>{`
        .password-strength {
          margin-top: 0.5rem;
        }

        .strength-bar-container {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
        }

        .strength-bar-background {
          flex: 1;
          height: 4px;
          background-color: #e5e7eb;
          border-radius: 2px;
          overflow: hidden;
        }

        .strength-bar-fill {
          height: 100%;
          transition: width 0.3s ease, background-color 0.3s ease;
        }

        .strength-text {
          font-size: 0.75rem;
          font-weight: 600;
          min-width: 60px;
          text-align: right;
        }

        .requirements-list {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 0.25rem;
        }

        .requirement {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.75rem;
          transition: color 0.2s ease;
        }

        .requirement.met {
          color: #059669;
        }

        .requirement.unmet {
          color: #6b7280;
        }

        .requirement-icon.success {
          color: #059669;
        }

        .requirement-icon.error {
          color: #6b7280;
        }

        .validation-errors {
          margin-top: 0.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .validation-error {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #dc2626;
          font-size: 0.75rem;
        }

        @media (max-width: 640px) {
          .requirements-list {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default PasswordStrength;