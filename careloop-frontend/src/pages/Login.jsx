import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useHealthData } from '../context/HealthDataContext';
import Button from '../components/Button';
import ErrorAlert from '../components/ErrorAlert';
import LoadingSpinner from '../components/LoadingSpinner';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useHealthData();
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  const validateForm = () => {
    const newErrors = {};

    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await login(formData.email, formData.password);
      
      if (response.success) {
        // Redirect based on user role
        const role = response.user?.role || 'patient';
        switch (role) {
          case 'doctor':
            navigate('/doctor/dashboard');
            break;
          case 'caregiver':
            navigate('/caregiver/dashboard');
            break;
          default:
            navigate('/patient/dashboard');
        }
      } else {
        setApiError(response.message || 'Login failed. Please check your credentials.');
      }
    } catch (error) {
      console.error('Login error:', error);
      setApiError('An error occurred during login. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>HealthEase</h1>
          <p>Health Monitoring System</p>
        </div>

        {apiError && (
          <ErrorAlert 
            message={apiError} 
            onClose={() => setApiError(null)} 
          />
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={errors.email ? 'error' : ''}
              placeholder="Enter your email"
              autoComplete="email"
              disabled={isLoading}
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={errors.password ? 'error' : ''}
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={isLoading}
            />
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>

          <div className="form-options">
            <label className="remember-me">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" className="forgot-password">
              Forgot password?
            </Link>
          </div>

          <Button 
            type="submit" 
            variant="primary" 
            fullWidth
            disabled={isLoading}
          >
            {isLoading ? <LoadingSpinner size="small" /> : 'Sign In'}
          </Button>
        </form>

        <div className="login-footer">
          <p>
            Don't have an account? <Link to="/register">Sign up</Link>
          </p>
        </div>

        <div className="demo-credentials">
          <p className="demo-title">Demo Accounts:</p>
          <div className="demo-accounts">
            <div className="demo-account">
              <strong>Patient:</strong> patient@demo.com / demo123
            </div>
            <div className="demo-account">
              <strong>Caregiver:</strong> caregiver@demo.com / demo123
            </div>
            <div className="demo-account">
              <strong>Doctor:</strong> doctor@demo.com / demo123
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
