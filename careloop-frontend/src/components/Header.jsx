import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useHealthData } from '../context/HealthDataContext';
import { showToast } from '../utils/toast';
import Sidebar from './Sidebar';
import Button from './Button';
import './Header.css';

const Header = ({ showNav = true }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    patientInfo, 
    alerts, 
    riskAnalysis, 
    userRole, 
    switchRole, 
    isAuthenticated, 
    user, 
    logout 
  } = useHealthData();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const getUnreadAlertsCount = () => {
    return alerts.filter(alert => alert.status === 'pending').length;
  };

  const handleLogout = async () => {
    try {
      await logout();
      showToast.info('You have been logged out successfully');
      navigate('/login');
    } catch (error) {
      showToast.error('Error during logout');
      console.error('Logout error:', error);
    }
  };

  const getUserDisplayInfo = () => {
    if (user) {
      return {
        name: user.name,
        role: user.role
      };
    }
    // Fallback to legacy patientInfo for backward compatibility
    return {
      name: patientInfo?.name || 'User',
      role: userRole
    };
  };

  const displayUser = getUserDisplayInfo();

  return (
    <>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <header className="app-header">
        <div className="header-content">
          <button 
            className="menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            ☰
          </button>
          
          <div className="header-brand" onClick={() => navigate(isAuthenticated ? '/patient/dashboard' : '/')}>
            <span className="brand-icon">❤️</span>
            <h1 className="brand-name">CareLoop</h1>
          </div>

          {/* Show role switcher only if not authenticated (demo mode) */}
          {!isAuthenticated && (
            <div className="role-switcher">
              <label htmlFor="role-select">Demo as:</label>
              <select 
                id="role-select"
                value={userRole} 
                onChange={(e) => switchRole(e.target.value)}
                className="role-select"
              >
                <option value="patient">👤 Patient</option>
                <option value="caregiver">👨‍⚕️ Caregiver</option>
                <option value="doctor">🩺 Doctor</option>
              </select>
            </div>
          )}

          {/* User info and logout for authenticated users */}
          {isAuthenticated && (
            <div className="user-info">
              <span className="user-name">👋 {displayUser.name}</span>
              <span className="user-role">({displayUser.role})</span>
              {riskAnalysis && (
                <span 
                  className="risk-badge-header"
                  style={{ backgroundColor: riskAnalysis.severity.color }}
                >
                  {riskAnalysis.severity.label}
                </span>
              )}
              {/* Advanced Mode Button */}
              <Button 
                variant="secondary" 
                size="small" 
                onClick={() => window.location.href = 'http://localhost:5174/user-dashboard'}
                className="advanced-mode-btn"
                title="Switch to Advanced Mode with more features"
              >
                ✨ Advanced Mode
              </Button>
              <Button 
                variant="ghost" 
                size="small" 
                onClick={handleLogout}
                className="logout-btn"
              >
                Logout
              </Button>
            </div>
          )}

          {/* Login/Register buttons for non-authenticated users */}
          {!isAuthenticated && !showNav && (
            <div className="auth-buttons">
              <Button 
                variant="ghost" 
                size="small" 
                onClick={() => navigate('/login')}
              >
                Login
              </Button>
              <Button 
                variant="primary" 
                size="small" 
                onClick={() => navigate('/register')}
              >
                Register
              </Button>
            </div>
          )}

        {showNav && isAuthenticated && (
          <nav className="header-nav">
            {userRole === 'patient' && (
              <>
                <button
                  className={`nav-item ${isActive('/') ? 'active' : ''}`}
                  onClick={() => navigate('/')}
                >
                  🏠 Home
                </button>
                <button
                  className={`nav-item ${isActive('/add-vitals') ? 'active' : ''}`}
                  onClick={() => navigate('/add-vitals')}
                >
                  📝 Add Vitals
                </button>
                <button
                  className={`nav-item ${isActive('/alert-history') ? 'active' : ''}`}
                  onClick={() => navigate('/alert-history')}
                >
                  🔔 Alerts
                  {getUnreadAlertsCount() > 0 && (
                    <span className="badge">{getUnreadAlertsCount()}</span>
                  )}
                </button>
                <button
                  className={`nav-item emergency ${isActive('/emergency') ? 'active' : ''}`}
                  onClick={() => navigate('/emergency')}
                >
                  🚨 Emergency
                </button>
              </>
            )}
            
            {userRole === 'caregiver' && (
              <>
                <button
                  className={`nav-item ${isActive('/caregiver') ? 'active' : ''}`}
                  onClick={() => navigate('/caregiver')}
                >
                  👨‍⚕️ Caregiver
                </button>
                <button
                  className={`nav-item ${isActive('/') ? 'active' : ''}`}
                  onClick={() => navigate('/')}
                >
                  👤 Patient View
                </button>
                <button
                  className={`nav-item ${isActive('/alert-history') ? 'active' : ''}`}
                  onClick={() => navigate('/alert-history')}
                >
                  🔔 Alerts
                  {getUnreadAlertsCount() > 0 && (
                    <span className="badge">{getUnreadAlertsCount()}</span>
                  )}
                </button>
              </>
            )}
            
            {userRole === 'doctor' && (
              <>
                <button
                  className={`nav-item ${isActive('/doctor') ? 'active' : ''}`}
                  onClick={() => navigate('/doctor')}
                >
                  🩺 Doctor
                </button>
                <button
                  className={`nav-item ${isActive('/') ? 'active' : ''}`}
                  onClick={() => navigate('/')}
                >
                  👤 Patient View
                </button>
                <button
                  className={`nav-item ${isActive('/caregiver') ? 'active' : ''}`}
                  onClick={() => navigate('/caregiver')}
                >
                  👨‍⚕️ Caregiver View
                </button>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
    </>
  );
};

export default Header;
