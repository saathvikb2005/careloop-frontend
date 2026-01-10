import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { enhancedAuthService } from "../utils/enhancedAuthService";
import { Mail, Eye, EyeOff, AlertCircle, Shield, Lock, User, Stethoscope, Settings } from "lucide-react";
import "./Auth.css";
import { useMode } from '../contexts/ModeContext';

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [isFocused, setIsFocused] = useState({ email: false, password: false });
  const containerRef = useRef(null);

  const { setRole } = useMode();
  const navigate = useNavigate();

  // Create particle background
  useEffect(() => {
    const createParticles = () => {
      if (!containerRef.current) return;
      
      // Remove existing particles
      const existingParticles = document.querySelectorAll('.particle');
      existingParticles.forEach(p => p.remove());
      
      // Create new particles
      for (let i = 0; i < 5; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
          width: ${Math.random() * 40 + 20}px;
          height: ${Math.random() * 40 + 20}px;
          top: ${Math.random() * 100}%;
          left: ${Math.random() * 100}%;
          animation-delay: ${Math.random() * 5}s;
        `;
        containerRef.current.appendChild(particle);
      }
    };

    createParticles();
    
    // Recreate particles on resize
    const handleResize = () => createParticles();
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Check for existing auth on component mount
  useEffect(() => {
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
      const user = response.user;
      
      const routes = {
        user: "/user-dashboard",
        doctor: "/doctor-dashboard",
        admin: "/admin-dashboard"
      };
      
      setRole(user.role);
      navigate(routes[user.role]);
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || "An error occurred during login");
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

  const handleQuickLogin = (role, email, password) => {
    setEmail(email);
    setPassword(password);
    setRole(role);
    
    // Auto-submit after a short delay for better UX
    setTimeout(() => {
      const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
      const form = document.querySelector('form');
      form.dispatchEvent(submitEvent);
    }, 300);
  };

  return (
    <div className="auth-container" ref={containerRef}>
      <div className="auth-box">
        <div className="auth-header">
          <h2>Welcome Back</h2>
          <p>Sign in to access your healthcare account</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <div className="input-with-icon">
              <label>
              <Mail size={18} className="input-icon" />
              Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={handleEmailChange}
                onFocus={() => setIsFocused(prev => ({ ...prev, email: true }))}
                onBlur={() => setIsFocused(prev => ({ ...prev, email: false }))}
                required
                placeholder="Enter your email"
                autoComplete="username"
                className={emailError ? 'error' : ''}
              />
            </div>
            {emailError && (
              <div className="field-error">
                <AlertCircle size={16} />
                {emailError}
              </div>
            )}
          </div>

          <div className="form-group">
            <div className="input-with-icon">
              <label>
              <Lock size={18} className="label-icon" />
              Password
            </label>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setIsFocused(prev => ({ ...prev, password: true }))}
                onBlur={() => setIsFocused(prev => ({ ...prev, password: false }))}
                required
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={20} className="password-toggle-icon" /> : <Eye size={20} className="password-toggle-icon" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="error-message">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="loading-spinner"></span>
                Logging in...
              </>
            ) : (
              <span>
                <User size={20} style={{ marginRight: '8px' }} />
                Login
              </span>
            )}
          </button>
          <br />
          <div className="test-accounts-info">
            <h4>🧪 Test Accounts (Click to Login)</h4>
            <div className="test-account-grid">
              <div 
                className="test-account role-user"
                onClick={() => handleQuickLogin('user', 'patient@test.com', 'patient123')}
              >
                <strong>Patient</strong>
                <span>patient@test.com</span>
                <small>
                  <Lock size={12} />
                  patient123
                </small>
              </div>
              <div 
                className="test-account role-doctor"
                onClick={() => handleQuickLogin('doctor', 'doctor@test.com', 'doctor123')}
              >
                <strong>Doctor</strong>
                <span>doctor@test.com</span>
                <small>
                  <Lock size={12} />
                  doctor123
                </small>
              </div>
              <div 
                className="test-account role-admin"
                onClick={() => handleQuickLogin('admin', 'admin@test.com', 'admin123')}
              >
                <strong>Admin</strong>
                <span>admin@test.com</span>
                <small>
                  <Lock size={12} />
                  admin123
                </small>
              </div>
            </div>
          </div>

          <div className="form-footer">
            <div className="footer-links">
              <Link to="/forgot-password" className="forgot-link">
                <Lock size={16} style={{ marginRight: '6px' }} />
                Forgot Password?
              </Link>
              <br />
              <span>
                Not signed up?{" "}
                <Link to="/signup">
                  Register here
                </Link>
              </span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;