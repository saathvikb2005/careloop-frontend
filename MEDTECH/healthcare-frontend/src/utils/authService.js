// Authentication service for frontend-only development
import { mockUsers } from './mockData.js';

class AuthService {
  constructor() {
    this.TOKEN_KEY = 'access_token';
    this.USER_KEY = 'user';
  }

  // Simulate login with mock data
  async login(email, password, role) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Find user in mock data
        const user = mockUsers.find(u => 
          u.email === email && 
          u.password === password && 
          u.role === role
        );

        if (user) {
          // Generate mock JWT token
          const token = this.generateMockToken(user);
          
          // Store in localStorage
          localStorage.setItem(this.TOKEN_KEY, token);
          localStorage.setItem(this.USER_KEY, JSON.stringify({
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role
          }));

          resolve({
            access_token: token,
            user: {
              id: user.id,
              email: user.email,
              name: user.name,
              role: user.role
            }
          });
        } else {
          reject(new Error('Invalid credentials'));
        }
      }, 800); // Simulate network delay
    });
  }

  // Simulate user registration
  async register(userData) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Check if user already exists
        const existingUser = mockUsers.find(u => u.email === userData.email);
        if (existingUser) {
          reject(new Error('User already exists'));
          return;
        }

        // Create new user
        const newUser = {
          id: mockUsers.length + 1,
          ...userData,
          created_at: new Date().toISOString()
        };

        // Add to mock data (in real app, this would be sent to backend)
        mockUsers.push(newUser);

        // Generate token and login
        const token = this.generateMockToken(newUser);
        localStorage.setItem(this.TOKEN_KEY, token);
        localStorage.setItem(this.USER_KEY, JSON.stringify({
          id: newUser.id,
          email: newUser.email,
          name: newUser.name,
          role: newUser.role
        }));

        resolve({
          access_token: token,
          user: {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
            role: newUser.role
          }
        });
      }, 1000);
    });
  }

  // Generate mock JWT token
  generateMockToken(user) {
    const header = btoa(JSON.stringify({ typ: 'JWT', alg: 'HS256' }));
    const payload = btoa(JSON.stringify({
      sub: user.id,
      email: user.email,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
    }));
    const signature = btoa('mock_signature');
    return `${header}.${payload}.${signature}`;
  }

  // Get current user
  getCurrentUser() {
    try {
      const userStr = localStorage.getItem(this.USER_KEY);
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error('Error parsing user data:', error);
      return null;
    }
  }

  // Get current token
  getToken() {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  // Check if user is authenticated
  isAuthenticated() {
    const token = this.getToken();
    const user = this.getCurrentUser();
    return !!(token && user);
  }

  // Check if token is expired (mock implementation)
  isTokenExpired() {
    const token = this.getToken();
    if (!token) return true;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return Date.now() >= (payload.exp * 1000);
    } catch (error) {
      return true;
    }
  }

  // Logout user
  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  // Refresh token (mock implementation)
  async refreshToken() {
    const user = this.getCurrentUser();
    if (!user) {
      throw new Error('No user found');
    }

    const newToken = this.generateMockToken(user);
    localStorage.setItem(this.TOKEN_KEY, newToken);
    return newToken;
  }

  // Get authorization header for API calls
  getAuthHeader() {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;