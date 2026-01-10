import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { enhancedAuthService } from "../utils/enhancedAuthService";
import PasswordStrength from "../components/PasswordStrength";
import { Mail, User, Eye, EyeOff, AlertCircle, CheckCircle, Shield, Phone } from "lucide-react";
import "./Auth.css";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [chronicConditions, setChronicConditions] = useState([]);
  const [preferSimpleUI, setPreferSimpleUI] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, feedback: [] });
  const [acceptTerms, setAcceptTerms] = useState(false);
  const navigate = useNavigate();

  // Check for existing auth
  useEffect(() => {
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

  // Validate fields on change
  useEffect(() => {
    validateFields();
  }, [name, email, password, confirmPassword, phone, age, dateOfBirth, chronicConditions, preferSimpleUI]);

  const validateFields = () => {
    const errors = {};

    // Email validation
    const emailValidation = enhancedAuthService.validateEmail(email);
    if (email && !emailValidation.isValid) {
      errors.email = emailValidation.error;
    }

    // Password validation
    if (password) {
      const passwordValidation = enhancedAuthService.validatePassword(password);
      setPasswordStrength(passwordValidation);
      if (passwordValidation.score < 60) {
        errors.password = "Password is too weak";
      }
    }

    // Confirm password validation
    if (confirmPassword && password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    // Phone validation
    if (phone && !/^[+]?[1-9][\d\s\-\(\)]{7,15}$/.test(phone)) {
      errors.phone = "Please enter a valid phone number";
    }

    // Name validation
    if (name && name.length < 2) {
      errors.name = "Name must be at least 2 characters";
    }

    // Age validation
    if (age === "" || isNaN(age) || age < 1 || age > 120) {
      errors.age = "Please enter a valid age";
    }

    // Date of Birth validation
    if (dateOfBirth) {
      const dob = new Date(dateOfBirth);
      const now = new Date();
      if (dob >= now) {
        errors.dateOfBirth = "Date of birth must be in the past";
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Validate all fields
    if (!validateFields()) {
      setError("Please fix the errors above");
      setIsLoading(false);
      return;
    }

    // Check password strength
    if (passwordStrength.score < 60) {
      setError("Password is too weak. Please choose a stronger password.");
      setIsLoading(false);
      return;
    }

    // Check terms acceptance
    if (!acceptTerms) {
      setError("Please accept the terms and conditions");
      setIsLoading(false);
      return;
    }

    try {
      const userData = {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password,
        phone: phone.trim(),
        age: age.trim(),
        dateOfBirth: dateOfBirth.trim(),
        chronicConditions,
        preferSimpleUI
        // No role needed - everyone starts as 'user'
      };

      const response = await enhancedAuthService.register(userData);
      
      // Navigate directly to user dashboard (auto-verified)
      navigate('/user-dashboard');
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldChange = (field, value) => {
    switch (field) {
      case 'name':
        setName(value);
        break;
      case 'email':
        setEmail(value);
        break;
      case 'password':
        setPassword(value);
        break;
      case 'confirmPassword':
        setConfirmPassword(value);
        break;
      case 'phone':
        setPhone(value);
        break;
      case 'age':
        setAge(value);
        break;
      case 'dateOfBirth':
        setDateOfBirth(value);
        break;
      case 'chronicConditions':
        setChronicConditions(value);
        break;
      case 'preferSimpleUI':
        setPreferSimpleUI(value);
        break;
    }
    
    // Clear error for this field
    if (fieldErrors[field]) {
      setFieldErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Create Account</h2>
        <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: '2rem' }}>
          Join us to manage your healthcare easily
        </p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <div className="input-with-icon">
            <label>
              <User size={18} className="input-icon" />
              Full Name</label>
              
              <input
                type="text"
                value={name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                required
                placeholder="Enter your full name"
                autoComplete="name"
                className={fieldErrors.name ? 'error' : ''}
              />
            </div>
            {fieldErrors.name && (
              <div className="field-error">
                <AlertCircle size={14} />
                {fieldErrors.name}
              </div>
            )}
          </div>

          <div className="form-group">
            
            <div className="input-with-icon">
            <label>
              <Mail size={18} className="input-icon" />
              Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                required
                placeholder="Enter your email"
                autoComplete="username"
                className={fieldErrors.email ? 'error' : ''}
              />
            </div>
            {fieldErrors.email && (
              <div className="field-error">
                <AlertCircle size={14} />
                {fieldErrors.email}
              </div>
            )}
          </div>

          <div className="form-group">
            <div className="input-with-icon">
            <label>
              <Phone size={18} className="input-icon" />
            Phone Number</label>
              
              <input
                type="tel"
                value={phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                required
                placeholder="Enter your phone number"
                autoComplete="tel"
                className={fieldErrors.phone ? 'error' : ''}
              />
            </div>
            {fieldErrors.phone && (
              <div className="field-error">
                <AlertCircle size={14} />
                {fieldErrors.phone}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Age</label>
            <div className="input-with-icon">
              <input
                type="number"
                value={age}
                onChange={(e) => handleFieldChange('age', e.target.value)}
                required
                placeholder="Enter your age"
                min="1"
                max="120"
                className={fieldErrors.age ? 'error' : ''}
              />
            </div>
            {fieldErrors.age && (
              <div className="field-error">
                <AlertCircle size={14} />
                {fieldErrors.age}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Date of Birth</label>
            <div className="input-with-icon">
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => handleFieldChange('dateOfBirth', e.target.value)}
                required
                className={fieldErrors.dateOfBirth ? 'error' : ''}
              />
            </div>
            {fieldErrors.dateOfBirth && (
              <div className="field-error">
                <AlertCircle size={14} />
                {fieldErrors.dateOfBirth}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Do you have any chronic conditions?</label>
            <div className="checkbox-group">
              {['diabetes', 'hypertension', 'heart_disease', 'none'].map(condition => (
                <label key={condition} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={chronicConditions.includes(condition)}
                    onChange={(e) => {
                      const newConditions = e.target.checked
                        ? [...chronicConditions, condition]
                        : chronicConditions.filter(c => c !== condition);
                      setChronicConditions(newConditions);
                    }}
                  />
                  {condition.replace('_', ' ').toUpperCase()}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={preferSimpleUI}
                onChange={(e) => setPreferSimpleUI(e.target.checked)}
              />
              I prefer a simple, easy-to-read interface
            </label>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-with-icon">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => handleFieldChange('password', e.target.value)}
                required
                placeholder="Create a strong password"
                autoComplete="new-password"
                className={fieldErrors.password ? 'error' : ''}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {password && (
              <PasswordStrength password={password} className="mt-2" />
            )}
            {fieldErrors.password && (
              <div className="field-error">
                <AlertCircle size={14} />
                {fieldErrors.password}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <div className="input-with-icon">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => handleFieldChange('confirmPassword', e.target.value)}
                required
                placeholder="Confirm your password"
                autoComplete="new-password"
                className={fieldErrors.confirmPassword ? 'error' : ''}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {confirmPassword && password === confirmPassword && (
              <div className="field-success">
                <CheckCircle size={14} />
                Passwords match
              </div>
            )}
            {fieldErrors.confirmPassword && (
              <div className="field-error">
                <AlertCircle size={14} />
                {fieldErrors.confirmPassword}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                required
              />
              <span className="checkmark"></span>
              I accept the <Link to="/terms" target="_blank">Terms and Conditions</Link> and <Link to="/privacy" target="_blank">Privacy Policy</Link>
            </label>
          </div>

          {error && (
            <div className="error-message">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <div className="form-footer">
          <div className="security-notice">
            <Shield size={16} />
            <span>Your account will be secured with email verification</span>
          </div>
          <span>
            Already have an account? <Link to="/login">Login here</Link>
          </span>
        </div>
      </div>
    </div>
  );
}

export default Signup;