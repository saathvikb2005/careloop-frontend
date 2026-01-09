import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { showToast } from '../utils/toast';
import Button from '../components/Button';
import ErrorAlert from '../components/ErrorAlert';
import LoadingSpinner from '../components/LoadingSpinner';
import './ForgotPassword.css';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [error, setError] = useState(null);

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError('Email address is required');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);

    try {
      // Simulate API call for demo purposes
      // TODO: Replace with actual password reset API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Mock successful response
      setEmailSent(true);
      showToast.success('Password reset email sent! Check your inbox.');
      
      // Auto redirect to login after 5 seconds
      setTimeout(() => {
        navigate('/login');
      }, 5000);

    } catch (err) {
      console.error('Password reset error:', err);
      setError('Failed to send password reset email. Please try again.');
      showToast.error('Failed to send reset email');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="forgot-password-container">
      <div className="forgot-password-card">
        <div className="forgot-password-header">
          <h1>Reset Password</h1>
          <p>Enter your email address and we'll send you a link to reset your password</p>
        </div>

        {error && (
          <ErrorAlert 
            message={error} 
            onClose={() => setError(null)} 
          />
        )}

        {emailSent ? (
          <div className="email-sent-state">
            <div className="success-icon">📧</div>
            <h2>Check your email!</h2>
            <p className="success-message">
              We've sent a password reset link to <strong>{email}</strong>
            </p>
            <p className="instructions">
              Click the link in the email to reset your password. 
              The link will expire in 24 hours.
            </p>
            <div className="email-sent-actions">
              <Button 
                variant="primary" 
                onClick={() => navigate('/login')}
              >
                Back to Login
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => {
                  setEmailSent(false);
                  setEmail('');
                }}
              >
                Try Different Email
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="forgot-password-form">
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                autoComplete="email"
                disabled={isLoading}
                autoFocus
              />
            </div>

            <Button 
              type="submit" 
              variant="primary" 
              fullWidth
              disabled={isLoading || !email.trim()}
            >
              {isLoading ? <LoadingSpinner size="small" /> : 'Send Reset Email'}
            </Button>
          </form>
        )}

        <div className="forgot-password-footer">
          <p>
            Remember your password? <Link to="/login">Sign in</Link>
          </p>
          <p>
            Don't have an account? <Link to="/register">Sign up</Link>
          </p>
        </div>

        {!emailSent && (
          <div className="security-note">
            <p>
              <strong>Security Note:</strong> For your protection, we'll only send reset emails 
              to verified email addresses associated with active accounts.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;