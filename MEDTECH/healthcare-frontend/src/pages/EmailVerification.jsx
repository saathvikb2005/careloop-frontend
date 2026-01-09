// Email verification component
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, CheckCircle, XCircle, RefreshCw, ArrowLeft } from 'lucide-react';
import { enhancedAuthService } from '../utils/enhancedAuthService';
import './Auth.css';

const EmailVerification = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('loading'); // loading, success, error, expired
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState('');

  const token = searchParams.get('token');
  const emailParam = searchParams.get('email');

  useEffect(() => {
    if (token) {
      verifyToken();
    } else {
      setStatus('error');
      setMessage('Invalid verification link');
    }
  }, [token]);

  const verifyToken = async () => {
    try {
      const result = await enhancedAuthService.verifyEmail(token);
      setStatus('success');
      setMessage(result.message);
    } catch (error) {
      setStatus('error');
      setMessage(error.message);
      if (error.message.includes('expired')) {
        setStatus('expired');
        setEmail(emailParam || '');
      }
    }
  };

  const handleResendEmail = async () => {
    if (!email) {
      setResendMessage('Please enter your email address');
      return;
    }

    setIsResending(true);
    setResendMessage('');

    try {
      const result = await enhancedAuthService.resendVerificationEmail(email);
      setResendMessage(result.message);
      
      // For demo purposes, show the new token
      if (result.token) {
        setResendMessage(`${result.message} Demo token: ${result.token}`);
      }
    } catch (error) {
      setResendMessage(error.message);
    } finally {
      setIsResending(false);
    }
  };

  const renderContent = () => {
    switch (status) {
      case 'loading':
        return (
          <div className="verification-content">
            <div className="verification-icon loading">
              <RefreshCw size={48} className="animate-spin" />
            </div>
            <h2>Verifying your email...</h2>
            <p>Please wait while we verify your email address.</p>
          </div>
        );

      case 'success':
        return (
          <div className="verification-content">
            <div className="verification-icon success">
              <CheckCircle size={48} />
            </div>
            <h2>Email Verified Successfully!</h2>
            <p>{message}</p>
            <button 
              className="btn-primary"
              onClick={() => navigate('/login')}
            >
              Continue to Login
            </button>
          </div>
        );

      case 'expired':
        return (
          <div className="verification-content">
            <div className="verification-icon expired">
              <Mail size={48} />
            </div>
            <h2>Verification Link Expired</h2>
            <p>Your verification link has expired. Enter your email below to receive a new one.</p>
            
            <div className="resend-form">
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  disabled={isResending}
                />
              </div>
              
              <button 
                className="btn-primary"
                onClick={handleResendEmail}
                disabled={isResending || !email}
              >
                {isResending ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Mail size={16} />
                    Send New Verification Email
                  </>
                )}
              </button>
              
              {resendMessage && (
                <div className={`resend-message ${resendMessage.includes('sent') ? 'success' : 'error'}`}>
                  {resendMessage}
                </div>
              )}
            </div>
          </div>
        );

      case 'error':
      default:
        return (
          <div className="verification-content">
            <div className="verification-icon error">
              <XCircle size={48} />
            </div>
            <h2>Verification Failed</h2>
            <p>{message}</p>
            <div className="verification-actions">
              <button 
                className="btn-secondary"
                onClick={() => navigate('/login')}
              >
                <ArrowLeft size={16} />
                Back to Login
              </button>
              <button 
                className="btn-primary"
                onClick={() => setStatus('expired')}
              >
                <Mail size={16} />
                Get New Link
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="auth-container verification-container">
      <div className="auth-box verification-box">
        {renderContent()}
      </div>
      
      <style jsx>{`
        .verification-container {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
        }

        .verification-box {
          max-width: 500px;
          text-align: center;
        }

        .verification-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
        }

        .verification-icon {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1rem;
        }

        .verification-icon.loading {
          background-color: #f3f4f6;
          color: #6b7280;
        }

        .verification-icon.success {
          background-color: #d1fae5;
          color: #059669;
        }

        .verification-icon.error {
          background-color: #fecaca;
          color: #dc2626;
        }

        .verification-icon.expired {
          background-color: #fef3c7;
          color: #d97706;
        }

        .verification-content h2 {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 700;
          color: #1f2937;
        }

        .verification-content p {
          margin: 0;
          color: #6b7280;
          line-height: 1.5;
        }

        .verification-actions {
          display: flex;
          gap: 1rem;
          margin-top: 1rem;
        }

        .resend-form {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-top: 1rem;
        }

        .resend-message {
          padding: 0.75rem;
          border-radius: 0.5rem;
          font-size: 0.875rem;
          text-align: center;
        }

        .resend-message.success {
          background-color: #d1fae5;
          color: #059669;
          border: 1px solid #a7f3d0;
        }

        .resend-message.error {
          background-color: #fecaca;
          color: #dc2626;
          border: 1px solid #fca5a5;
        }

        .btn-primary, .btn-secondary {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          border-radius: 0.5rem;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.2s ease;
          cursor: pointer;
          border: none;
          font-size: 0.875rem;
        }

        .btn-primary {
          background-color: #667eea;
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          background-color: #5a6fd8;
          transform: translateY(-1px);
        }

        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .btn-secondary {
          background-color: #f3f4f6;
          color: #374151;
          border: 1px solid #d1d5db;
        }

        .btn-secondary:hover {
          background-color: #e5e7eb;
        }

        .animate-spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 640px) {
          .verification-actions {
            flex-direction: column;
          }

          .verification-box {
            margin: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default EmailVerification;