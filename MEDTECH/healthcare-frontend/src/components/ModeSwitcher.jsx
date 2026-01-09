import React, { useState, useEffect } from 'react';
import { useMode } from '../contexts/ModeContext';
import { Sparkles, LayoutGrid, Zap, Settings, Stethoscope, User } from 'lucide-react';
import './ModeSwitcher.css';

const ModeSwitcher = () => {
  const { 
    mode, rawMode, detectedMode, isDefaultMode, isAutoMode, userRole, 
    isDoctorMode, isPatientModeForDoctor,
    toggleMode, switchToMode, enableAutoMode, switchToDoctorMode, switchToPatientMode 
  } = useMode();
  const [showMenu, setShowMenu] = useState(false);
  const [currentUserRole, setCurrentUserRole] = useState('user');

  // Load actual user role from localStorage
  useEffect(() => {
    const loadRole = () => {
      const userStr = localStorage.getItem('user');
      
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          setCurrentUserRole(user.role || 'user');
        } catch (error) {
          console.error('Error parsing user:', error);
          setCurrentUserRole('user');
        }
      } else {
        setCurrentUserRole('user');
      }
    };

    loadRole();
    
    // Listen for storage changes
    const handleStorageChange = () => {
      loadRole();
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Add debug logging
  useEffect(() => {
    console.log('ModeSwitcher - Current state:', {
      mode,
      isDoctorMode,
      currentUserRole
    });
  }, [mode, isDoctorMode, currentUserRole]);

  // Don't show mode switcher for admin only
  if (currentUserRole === 'admin') {
    return null;
  }

  // Doctor mode switcher (Doctor Mode ↔ Advanced Patient Mode)
  if (currentUserRole === 'doctor') {
    return (
      <div className="mode-switcher doctor-switcher">
        <button 
          className={`mode-btn ${isDoctorMode ? 'doctor-active' : 'patient-active'}`}
          onClick={() => {
            console.log('Switching mode from:', isDoctorMode ? 'doctor' : 'patient');
            if (isDoctorMode) {
              switchToPatientMode();
            } else {
              switchToDoctorMode();
            }
          }}
          title={isDoctorMode ? "Switch to Patient Mode (Advanced)" : "Switch to Doctor Mode"}
        >
          {isDoctorMode ? (
            <>
              <Stethoscope size={18} />
              <span>Doctor Mode</span>
            </>
          ) : (
            <>
              <Sparkles size={18} />
              <span>Advanced Mode</span>
            </>
          )}
        </button>

        <div className="mode-indicator">
          <span className={`indicator-dot ${isDoctorMode ? 'doctor' : 'advanced'}`} />
          <span className="mode-label">
            {isDoctorMode ? 'Professional Dashboard' : 'Advanced Patient Features'}
          </span>
        </div>
      </div>
    );
  }

  // Patient mode switcher (Senior Mode ↔ Advanced Mode)
  return (
    <div className="mode-switcher">
      <button 
        className={`mode-btn ${isDefaultMode ? 'default-active' : 'advanced-active'}`}
        onClick={() => {
          if (isDefaultMode) {
            // Currently in Senior Mode, switch to Advanced Mode
            toggleMode();
          } else {
            // Currently in Advanced Mode, redirect to Senior Mode in careloop-frontend
            window.location.href = 'http://localhost:5173/patient/dashboard';
          }
        }}
        title={isDefaultMode ? "Switch to Advanced Mode" : "Switch to Senior Mode"}
      >
        {isDefaultMode ? (
          <>
            <LayoutGrid size={18} />
            <span>Senior Mode</span>
          </>
        ) : (
          <>
            <Sparkles size={18} />
            <span>Advanced Mode</span>
          </>
        )}
      </button>

      <div className="mode-indicator">
        {isAutoMode && (
          <span className="auto-badge">
            <Zap size={12} />
            Auto
          </span>
        )}
        <span className={`indicator-dot ${isDefaultMode ? 'default' : 'advanced'}`} />
        <span className="mode-label">
          {isAutoMode ? `Auto: ${detectedMode === 'default' ? 'Senior' : 'Advanced'}` : 
           isDefaultMode ? 'Simplified Interface' : 'Full Features'}
        </span>
      </div>

      <button 
        className="settings-btn"
        onClick={() => setShowMenu(!showMenu)}
        title="Mode settings"
      >
        <Settings size={18} />
      </button>

      {showMenu && (
        <>
          <div className="mode-menu-overlay" onClick={() => setShowMenu(false)} />
          <div className="mode-menu">
            <h4>Mode Settings</h4>
            <button 
              className={`menu-option ${rawMode === 'auto' ? 'active' : ''}`}
              onClick={() => {
                enableAutoMode();
                setShowMenu(false);
              }}
            >
              <Zap size={16} />
              <div>
                <span className="menu-title">Auto Mode</span>
                <span className="menu-desc">Automatically detects best mode</span>
              </div>
            </button>
            <button 
              className={`menu-option ${rawMode === 'default' ? 'active' : ''}`}
              onClick={() => {
                // Redirect to Senior Mode in careloop-frontend
                window.location.href = 'http://localhost:5173/patient/dashboard';
              }}
            >
              <LayoutGrid size={16} />
              <div>
                <span className="menu-title">Senior Mode</span>
                <span className="menu-desc">Simple, large text interface</span>
              </div>
            </button>
            <button 
              className={`menu-option ${rawMode === 'advanced' ? 'active' : ''}`}
              onClick={() => {
                switchToMode('advanced');
                setShowMenu(false);
              }}
            >
              <Sparkles size={16} />
              <div>
                <span className="menu-title">Advanced Mode</span>
                <span className="menu-desc">All features enabled</span>
              </div>
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default ModeSwitcher;
