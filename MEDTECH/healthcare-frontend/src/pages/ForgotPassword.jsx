import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle, AlertCircle, Loader } from "lucide-react";
import "./Auth.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess(false);

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      setIsLoading(false);
      return;
    }

    try {
      // Simulate API call for password reset
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      // In a real app, send reset link to email via backend
      console.log("Password reset link sent to:", email);
      
      setSuccess(true);
    } catch (err) {
      console.error('Password reset error:', err);
      setError("Failed to send reset link. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-container">
        <div className="auth-box">
          <div className="success-message-large">
            <CheckCircle size={64} color="#10b981" />
            <h2>Check Your Email</h2>
            <p>
              We've sent a password reset link to <strong>{email}</strong>
            </p>
            <p className="help-text">
              Click the link in the email to reset your password. The link will expire in 1 hour.
            </p>
            <p className="help-text">
              Didn't receive the email? Check your spam folder or{" "}
              <button 
                onClick={() => setSuccess(false)} 
                className="link-button"
              >
                try again
              </button>
            </p>
          </div>
          <Link to="/login" className="btn-primary" style={{ textAlign: 'center', marginTop: '1rem' }}>
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-box">
        <Link to="/login" className="back-link">
          <ArrowLeft size={18} />
          Back to Login
        </Link>
        
        <h2>Forgot Password?</h2>
        <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: '2rem' }}>
          No worries! Enter your email and we'll send you a reset link
        </p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your registered email"
                autoComplete="email"
              />
            </div>
          </div>

          {error && (
            <div className="error-message">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader size={18} className="spinner" />
                Sending...
              </>
            ) : (
              "Send Reset Link"
            )}
          </button>
        </form>

        <div className="form-footer">
          <div className="security-notice">
            <AlertCircle size={16} />
            <span>For security, we'll only send the link to registered emails</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
