import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { enhancedAuthService } from "../utils/enhancedAuthService";
import { Mail, Eye, EyeOff, AlertCircle, Shield } from "lucide-react";
import "./Auth.css";
import { useMode } from '../contexts/ModeContext';

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");

  const { setRole } = useMode(); // get setRole from ModeContext
  const navigate = useNavigate();

  // Check for existing auth on component mount
  useEffect(() => {
    // Add cache-busting meta tags
    const existingCacheControl = document.querySelector('meta[http-equiv="Cache-Control"]');
    if (!existingCacheControl) {
      const metaCache = document.createElement('meta');
      metaCache.setAttribute('http-equiv', 'Cache-Control');
      metaCache.setAttribute('content', 'no-cache, no-store, must-revalidate');
      document.head.appendChild(metaCache);

      const metaPragma = document.createElement('meta');
      metaPragma.setAttribute('http-equiv', 'Pragma');
      metaPragma.setAttribute('content', 'no-cache');
      document.head.appendChild(metaPragma);

      const metaExpires = document.createElement('meta');
      metaExpires.setAttribute('http-equiv', 'Expires');
      metaExpires.setAttribute('content', '0');
      document.head.appendChild(metaExpires);
    }

    const authStatus = enhancedAuthService.getAuthStatus();
    if (authStatus.isAuthenticated) {
      // Redirect based on active role
      const routes = {
        user: "/user-dashboard",
        doctor: "/doctor-dashboard",
        admin: "/admin-dashboard"
      };
      navigate(routes[authStatus.user.role]);
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setEmailError("");

    try {
      const response = await enhancedAuthService.login(email, password);
      
      // Skip email verification for test accounts (simplified for demo)
      const user = response.user;
      
      // Navigate based on active role
      const routes = {
        user: "/user-dashboard",
        doctor: "/doctor-dashboard",
        admin: "/admin-dashboard"
      };
      
      // example usage after successful login:
      // setRole('doctor') or setRole('user')
      setRole(user.role);

      navigate(routes[user.role]);
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailChange = (e) => {
    const newEmail = e.target.value;
    setEmail(newEmail);
    setEmailError("");
    setError("");
  };

  return (
    <div className="auth-container" style={{ all: 'initial', minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="auth-box" style={{ all: 'unset', background: 'white', padding: '3rem 2.5rem', borderRadius: '12px', maxWidth: '450px', width: '100%' }}>
        <h2>Welcome Back</h2>
        <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: '2rem' }}>
          Sign in to access your healthcare account
        </p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input
                type="email"
                value={email}
                onChange={handleEmailChange}
                required
                placeholder="Enter your email"
                autoComplete="username"
                className={emailError ? 'error' : ''}
              />
            </div>
            {emailError && (
              <div className="field-error">
                <AlertCircle size={14} />
                {emailError}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-with-icon">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>



          {error && (
            <div className="error-message">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading ? "Logging in..." : "Login"}
          </button>

          <div className="test-accounts-info">
            <h4>🧪 Test Accounts (Click to use)</h4>
            <div className="test-account-grid">
              <div className="test-account" onClick={() => {setEmail('patient@test.com'); setPassword('patient123'); setRole('user');}}>
                <strong>Patient</strong>
                <span>patient@test.com</span>
                <small>patient123</small>
              </div>
              <div className="test-account" onClick={() => {setEmail('doctor@test.com'); setPassword('doctor123'); setRole('doctor');}}>
                <strong>Doctor</strong>
                <span>doctor@test.com</span>
                <small>doctor123</small>
              </div>
              <div className="test-account" onClick={() => {setEmail('admin@test.com'); setPassword('admin123'); setRole('admin');}}>
                <strong>Admin</strong>
                <span>admin@test.com</span>
                <small>admin123</small>
              </div>
            </div>
          </div>

          <div className="form-footer">
            <div className="footer-links">
              <Link to="/forgot-password" className="forgot-link">Forgot Password?</Link>
              <span>
                Not signed up? <Link to="/signup">Register here</Link>
              </span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
