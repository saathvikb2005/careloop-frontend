// Enhanced authentication service with security features
import { mockUsers } from './mockData.js';

class EnhancedAuthService {
  constructor() {
    this.TOKEN_KEY = 'access_token';
    this.USER_KEY = 'user';
    this.LOGIN_ATTEMPTS_KEY = 'login_attempts';
    this.MAX_LOGIN_ATTEMPTS = 10;
    this.LOCKOUT_DURATION = 5 * 60 * 1000; // 5 minutes
  }

  // Simple password validation - just check minimum length
  validatePassword(password) {
    const errors = [];
    
    if (password.length < 3) {
      errors.push('Password must be at least 3 characters long');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      strength: 100 // Always show as strong for simplicity
    };
  }

  // Simplified password strength calculation
  calculatePasswordStrength(password) {
    let score = 0;
    
    // Length bonus
    if (password.length >= 6) score += 30;
    if (password.length >= 8) score += 20;
    if (password.length >= 10) score += 20;
    
    // Character variety bonus
    if (/[a-z]/.test(password)) score += 10;
    if (/[A-Z]/.test(password)) score += 10;
    if (/[0-9]/.test(password)) score += 10;
    
    return Math.max(0, Math.min(100, score));
  }

  // Simple email validation
  validateEmail(email) {
    const isValid = email.includes('@') && email.includes('.');
    
    return {
      isValid,
      error: isValid ? null : 'Please enter a valid email address'
    };
  }

  // Disable account lockout for simplicity
  isAccountLocked(email) {
    return false; // Never lock accounts
  }

  // Get login attempts for email
  getLoginAttempts(email) {
    const key = `${this.LOGIN_ATTEMPTS_KEY}_${email}`;
    const stored = localStorage.getItem(key);
    if (!stored) {
      return { count: 0, lastAttempt: 0 };
    }
    return JSON.parse(stored);
  }

  // Record failed login attempt
  recordFailedAttempt(email) {
    const key = `${this.LOGIN_ATTEMPTS_KEY}_${email}`;
    const attempts = this.getLoginAttempts(email);
    
    const newAttempts = {
      count: attempts.count + 1,
      lastAttempt: Date.now()
    };
    
    localStorage.setItem(key, JSON.stringify(newAttempts));
    return newAttempts;
  }

  // Clear login attempts (on successful login)
  clearLoginAttempts(email) {
    const key = `${this.LOGIN_ATTEMPTS_KEY}_${email}`;
    localStorage.removeItem(key);
  }

  // Enhanced login with security features (unified authentication)
  async login(email, password) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simple validation - just check if email and password are provided
        if (!email || !password) {
          reject(new Error('Please enter both email and password'));
          return;
        }

        // Find user in mock data (no role check - unified login)
        const user = mockUsers.find(u => 
          u.email.toLowerCase() === email.toLowerCase() && 
          u.password === password
        );

        if (user) {
          // Clear failed attempts on successful login
          this.clearLoginAttempts(email);
          
          // Generate mock JWT token
          const token = this.generateMockToken(user);
          
          // Determine active role (use stored activeRole or first role)
          const activeRole = user.activeRole || user.roles[0];
          
          // Store in localStorage
          localStorage.setItem(this.TOKEN_KEY, token);
          localStorage.setItem(this.USER_KEY, JSON.stringify({
            id: user.id,
            email: user.email,
            name: user.name,
            roles: user.roles, // Store all available roles
            role: activeRole, // Current active role
            isVerified: user.isVerified || false,
            mfaEnabled: user.mfaEnabled || false
          }));

          resolve({
            access_token: token,
            user: {
              id: user.id,
              email: user.email,
              name: user.name,
              roles: user.roles,
              role: activeRole,
              isVerified: user.isVerified || false,
              mfaEnabled: user.mfaEnabled || false
            }
          });
        } else {
          // Simple error message
          reject(new Error('Invalid email or password. Please try again.'));
        }
      }, 800); // Simulate network delay
    });
  }

  // Enhanced registration with validation
  async register(userData) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simple validation - just check required fields
        if (!userData.email || !userData.password || !userData.name) {
          reject(new Error('Please fill in all required fields'));
          return;
        }

        // Check if user already exists
        const existingUser = mockUsers.find(u => 
          u.email.toLowerCase() === userData.email.toLowerCase()
        );
        if (existingUser) {
          reject(new Error('An account with this email already exists'));
          return;
        }

        // Create new user (always start as 'user' role)
        const newUser = {
          id: mockUsers.length + 1,
          ...userData,
          roles: ['user'], // Everyone starts as a user
          activeRole: 'user',
          isVerified: true, // Auto-verify for better user experience
          mfaEnabled: false,
          created_at: new Date().toISOString()
        };

        // Remove role property if it exists (we use roles array now)
        delete newUser.role;

        // Add to mock data
        mockUsers.push(newUser);

        // Generate token and login user immediately
        const token = this.generateMockToken(newUser);
        localStorage.setItem(this.TOKEN_KEY, token);
        localStorage.setItem(this.USER_KEY, JSON.stringify({
          id: newUser.id,
          email: newUser.email,
          name: newUser.name,
          roles: newUser.roles,
          role: 'user',
          isVerified: newUser.isVerified,
          mfaEnabled: newUser.mfaEnabled
        }));

        resolve({
          access_token: token,
          user: {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
            roles: newUser.roles,
            role: 'user',
            isVerified: newUser.isVerified,
            mfaEnabled: newUser.mfaEnabled
          },
          message: 'Account created and logged in successfully!'
        });
      }, 1200); // Longer delay for registration
    });
  }

  // Generate email verification token
  generateVerificationToken() {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  // Verify email token (mock implementation)
  async verifyEmail(token) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = mockUsers.find(u => u.emailVerificationToken === token);
        
        if (!user) {
          reject(new Error('Invalid verification token'));
          return;
        }

        if (Date.now() > user.emailVerificationExpiry) {
          reject(new Error('Verification token has expired'));
          return;
        }

        // Mark as verified
        user.isVerified = true;
        user.emailVerificationToken = null;
        user.emailVerificationExpiry = null;

        resolve({
          message: 'Email verified successfully! You can now log in.',
          verified: true
        });
      }, 500);
    });
  }

  // Resend verification email
  async resendVerificationEmail(email) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
        
        if (!user) {
          // Generic message to prevent user enumeration
          resolve({ message: 'If that email is registered, a verification email will be sent.' });
          return;
        }

        if (user.isVerified) {
          reject(new Error('This email is already verified'));
          return;
        }

        // Generate new verification token
        user.emailVerificationToken = this.generateVerificationToken();
        user.emailVerificationExpiry = Date.now() + (24 * 60 * 60 * 1000);

        resolve({
          message: 'Verification email sent! Please check your inbox.',
          token: user.emailVerificationToken // For demo purposes
        });
      }, 800);
    });
  }

  // Generate mock JWT token (enhanced)
  generateMockToken(user) {
    const header = btoa(JSON.stringify({ typ: 'JWT', alg: 'HS256' }));
    const payload = btoa(JSON.stringify({
      sub: user.id,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
    }));
    const signature = btoa('mock_signature_' + user.id);
    return `${header}.${payload}.${signature}`;
  }

  // Get current user (enhanced)
  getCurrentUser() {
    try {
      const userStr = localStorage.getItem(this.USER_KEY);
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error('Error parsing user data:', error);
      this.logout(); // Clear corrupted data
      return null;
    }
  }

  // Check if user needs to verify email
  needsEmailVerification() {
    const user = this.getCurrentUser();
    return user && !user.isVerified;
  }

  // Enhanced token validation
  isTokenExpired() {
    const token = this.getToken();
    if (!token) return true;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const isExpired = Date.now() >= (payload.exp * 1000);
      
      if (isExpired) {
        this.logout(); // Auto-logout on expiry
      }
      
      return isExpired;
    } catch (error) {
      console.error('Error validating token:', error);
      this.logout(); // Clear invalid token
      return true;
    }
  }

  // Get authentication status
  getAuthStatus() {
    const user = this.getCurrentUser();
    const token = this.getToken();
    const isExpired = this.isTokenExpired();
    
    return {
      isAuthenticated: !!(user && token && !isExpired),
      user,
      needsVerification: user && !user.isVerified,
      isExpired
    };
  }

  // Enhanced logout
  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    // Clear any other auth-related data
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith(this.LOGIN_ATTEMPTS_KEY)) {
        localStorage.removeItem(key);
      }
    });
  }

  // Get token
  getToken() {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  // Check authentication
  isAuthenticated() {
    const status = this.getAuthStatus();
    return status.isAuthenticated && !status.needsVerification;
  }

  // Get authorization header
  getAuthHeader() {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // Switch user role (for users with multiple roles)
  switchRole(newRole) {
    const user = this.getCurrentUser();
    if (!user) {
      throw new Error('No user logged in');
    }

    if (!user.roles || !user.roles.includes(newRole)) {
      throw new Error('You do not have access to this role');
    }

    // Update active role
    user.role = newRole;
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));

    // Update activeRole in mockUsers
    const mockUser = mockUsers.find(u => u.id === user.id);
    if (mockUser) {
      mockUser.activeRole = newRole;
    }

    return user;
  }

  // Request to become a doctor (upgrade account)
  async requestDoctorRole(doctorData) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = this.getCurrentUser();
        if (!user) {
          reject(new Error('You must be logged in'));
          return;
        }

        // Find and update user in mockUsers
        const mockUser = mockUsers.find(u => u.id === user.id);
        if (!mockUser) {
          reject(new Error('User not found'));
          return;
        }

        // Check if already a doctor
        if (mockUser.roles && mockUser.roles.includes('doctor')) {
          reject(new Error('You are already registered as a doctor'));
          return;
        }

        // Add doctor role
        if (!mockUser.roles) {
          mockUser.roles = ['user'];
        }
        mockUser.roles.push('doctor');
        
        // Add doctor-specific data
        mockUser.specialization = doctorData.specialization;
        mockUser.experience = doctorData.experience;
        mockUser.license_number = doctorData.license_number;
        mockUser.hospital_affiliation = doctorData.hospital_affiliation;
        mockUser.consultation_fee = doctorData.consultation_fee;
        mockUser.availability = doctorData.availability;
        mockUser.doctorVerified = false; // Needs admin verification

        // Update current user in localStorage
        user.roles = mockUser.roles;
        localStorage.setItem(this.USER_KEY, JSON.stringify(user));

        resolve({
          message: 'Doctor application submitted! Waiting for admin verification.',
          user: user
        });
      }, 1000);
    });
  }
}

// Export singleton instance
export const enhancedAuthService = new EnhancedAuthService();
export default enhancedAuthService;