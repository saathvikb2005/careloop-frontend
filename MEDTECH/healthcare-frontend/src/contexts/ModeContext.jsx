// ModeContext.jsx - Updated version
import React, { createContext, useContext, useState, useEffect } from 'react';
import "./ModeContext.css";

const ModeContext = createContext();

export const useMode = () => {
  const context = useContext(ModeContext);
  if (!context) {
    throw new Error('useMode must be used within a ModeProvider');
  }
  return context;
};

export const ModeProvider = ({ children }) => {
  const [mode, setMode] = useState(() => {
    // Initialize from localStorage on mount
    const savedMode = localStorage.getItem('appMode');
    const userStr = localStorage.getItem('user');
    
    if (savedMode) return savedMode;
    
    // Default to doctor mode for doctors
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user.role === 'doctor') return 'doctor';
      } catch (error) {
        console.error('Error parsing user:', error);
      }
    }
    
    return 'advanced';
  });
  
  const [detectedMode, setDetectedMode] = useState('advanced');
  const [userRole, setUserRole] = useState(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr).role || 'user';
      } catch {
        return 'user';
      }
    }
    return 'user';
  });

  useEffect(() => {
    // Load user role
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setUserRole(user.role || 'user');
      } catch (error) {
        console.error('Error parsing user:', error);
        setUserRole('user');
      }
    }

    // Listen for mode changes from localStorage
    const handleStorageChange = (e) => {
      if (e.key === 'appMode' && e.newValue) {
        setMode(e.newValue);
      }
      if (e.key === 'user' && e.newValue) {
        try {
          const user = JSON.parse(e.newValue);
          setUserRole(user.role || 'user');
        } catch {}
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const detectMode = () => {
    const userAgent = navigator.userAgent.toLowerCase();
    const isMobile = /mobile|tablet|android|iphone|ipad/.test(userAgent);
    const detected = isMobile ? 'default' : 'advanced';
    setDetectedMode(detected);
    return detected;
  };

  const toggleMode = () => {
    const newMode = mode === 'default' ? 'advanced' : 'default';
    setMode(newMode);
    localStorage.setItem('appMode', newMode);
    // Force re-render
    window.dispatchEvent(new CustomEvent('modechange', { detail: newMode }));
  };

  const switchToMode = (newMode) => {
    setMode(newMode);
    localStorage.setItem('appMode', newMode);
    window.dispatchEvent(new CustomEvent('modechange', { detail: newMode }));
  };

  const enableAutoMode = () => {
    const detected = detectMode();
    setMode(detected);
    localStorage.setItem('appMode', 'auto');
    window.dispatchEvent(new CustomEvent('modechange', { detail: detected }));
  };

  const switchToDoctorMode = () => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user.role === 'doctor') {
          setMode('doctor');
          localStorage.setItem('appMode', 'doctor');
          window.dispatchEvent(new CustomEvent('modechange', { detail: 'doctor' }));
          window.dispatchEvent(new Event('storage'));
        }
      } catch (error) {
        console.error('Error switching to doctor mode:', error);
      }
    }
  };

  const switchToPatientMode = () => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user.role === 'doctor') {
          setMode('advanced');
          localStorage.setItem('appMode', 'advanced');
          window.dispatchEvent(new CustomEvent('modechange', { detail: 'advanced' }));
          window.dispatchEvent(new Event('storage'));
        }
      } catch (error) {
        console.error('Error switching to patient mode:', error);
      }
    }
  };

  // Expose setRole so components (e.g. Login.jsx) can update role safely
  const setRole = (newRole) => {
    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : {};
      const updated = { ...user, role: newRole };
      localStorage.setItem('user', JSON.stringify(updated));
      setUserRole(newRole);
      // Keep appMode in sync for doctors
      if (newRole === 'doctor') {
        // default to doctor mode when role becomes doctor
        setMode('doctor');
        localStorage.setItem('appMode', 'doctor');
        window.dispatchEvent(new CustomEvent('modechange', { detail: 'doctor' }));
      } else {
        // fallback
        if (mode === 'doctor') {
          setMode('advanced');
          localStorage.setItem('appMode', 'advanced');
          window.dispatchEvent(new CustomEvent('modechange', { detail: 'advanced' }));
        }
      }
      window.dispatchEvent(new Event('storage'));
    } catch (err) {
      console.error('setRole error', err);
    }
  };

  // Add debug logging
  useEffect(() => {
    console.log('ModeContext - State updated:', {
      mode,
      isDoctorMode: mode === 'doctor',
      userRole
    });
  }, [mode, userRole]);

  const value = {
    mode,
    rawMode: mode,
    detectedMode,
    isDefaultMode: mode === 'default',
    isAdvancedMode: mode === 'advanced',
    isDoctorMode: mode === 'doctor',
    isPatientModeForDoctor: mode === 'advanced' && userRole === 'doctor',
    isAutoMode: mode === 'auto',
    userRole,
    toggleMode,
    switchToMode,
    enableAutoMode,
    switchToDoctorMode,
    switchToPatientMode,
    setRole, // <= added
  };

  return (
    <ModeContext.Provider value={value}>
      <div className="mode-context-provider">
        {children}
      </div>
    </ModeContext.Provider>
  );
};

export default ModeContext;