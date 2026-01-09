import React, { useState, useEffect } from 'react';
import { checkFitbitAuth, loginToFitbit } from '../services/api';
import './FitbitConnect.css';

const FitbitConnect = ({ onAuthChange }) => {
  const [authStatus, setAuthStatus] = useState({
    authenticated: false,
    loading: true,
  });

  useEffect(() => {
    checkAuth();
    
    // Check if we just came back from Fitbit OAuth
    const params = new URLSearchParams(window.location.search);
    if (params.get('fitbit_connected') === 'true') {
      // Re-check auth status immediately
      setTimeout(checkAuth, 500);
    }
  }, []);

  const checkAuth = async () => {
    try {
      const status = await checkFitbitAuth();
      setAuthStatus({
        authenticated: status.authenticated,
        loading: false,
      });
      if (onAuthChange) {
        onAuthChange(status.authenticated);
      }
    } catch (error) {
      console.error('Error checking Fitbit auth:', error);
      setAuthStatus({
        authenticated: false,
        loading: false,
      });
    }
  };

  const handleConnect = () => {
    loginToFitbit();
  };

  if (authStatus.loading) {
    return (
      <div className="fitbit-connect loading">
        <span className="spinner">⏳</span> Checking Fitbit connection...
      </div>
    );
  }

  if (authStatus.authenticated) {
    return (
      <div className="fitbit-connect connected">
        <span className="icon">✅</span>
        <span className="text">Connected to Fitbit</span>
        <button onClick={checkAuth} className="btn-refresh">
          🔄 Refresh
        </button>
      </div>
    );
  }

  return (
    <div className="fitbit-connect disconnected">
      <div className="fitbit-info">
        <span className="icon">⌚</span>
        <div className="content">
          <h3>Connect Your Fitbit</h3>
          <p>
            Get real-time heart rate and SpO2 data from your Fitbit device.
            Blood pressure and blood sugar still need manual entry.
          </p>
        </div>
      </div>
      <button onClick={handleConnect} className="btn-connect">
        🔗 Connect Fitbit
      </button>
    </div>
  );
};

export default FitbitConnect;
