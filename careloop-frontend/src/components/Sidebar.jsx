import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useHealthData } from '../context/HealthDataContext';
import Button from './Button';
import './Sidebar.css';

const Sidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { alerts, userRole, isAuthenticated, user, logout } = useHealthData();

  const isActive = (path) => location.pathname === path;

  const getUnreadAlertsCount = () => {
    return alerts.filter(alert => alert.status === 'pending').length;
  };

  const patientMenuItems = [
    {
      section: 'Main',
      items: [
        { path: '/', icon: '🏠', label: 'Home', color: '#3b82f6' },
        { path: '/add-vitals', icon: '📝', label: 'Add Vitals', color: '#10b981' },
      ]
    },
    {
      section: 'View',
      items: [
        { 
          path: '/alert-history', 
          icon: '🔔', 
          label: 'My Alerts', 
          color: '#f59e0b',
          badge: getUnreadAlertsCount()
        },
        { path: '/vitals-history', icon: '📊', label: 'Vitals History', color: '#8b5cf6' },
      ]
    },
    {
      section: 'Ask Caregiver',
      items: [
        { path: '/medical-history', icon: '📋', label: 'Medical Records', color: '#ec4899', managed: true },
        { path: '/emergency-profile', icon: '🆘', label: 'Emergency Info', color: '#ef4444', managed: true },
      ]
    },
    {
      section: 'Emergency',
      items: [
        { path: '/emergency', icon: '🚨', label: 'Emergency Help', color: '#dc2626' },
      ]
    },
    {
      section: 'Development',
      items: [
        { path: '/data-viz-demo', icon: '🔬', label: 'Data Viz Demo', color: '#6366f1' },
      ]
    }
  ];

  const caregiverMenuItems = [
    {
      section: 'Dashboard',
      items: [
        { path: '/caregiver', icon: '👨‍⚕️', label: 'Caregiver Dashboard', color: '#3b82f6' },
        { path: '/', icon: '👤', label: 'Patient View', color: '#6b7280' },
      ]
    },
    {
      section: 'Manage Patient Data',
      items: [
        { path: '/medical-history', icon: '📋', label: 'Medical History', color: '#ec4899' },
        { path: '/emergency-profile', icon: '🆘', label: 'Emergency Profile', color: '#ef4444' },
        { path: '/add-vitals', icon: '📝', label: 'Add Vitals', color: '#10b981' },
      ]
    },
    {
      section: 'Monitor',
      items: [
        { 
          path: '/alert-history', 
          icon: '🔔', 
          label: 'Alerts', 
          color: '#f59e0b',
          badge: getUnreadAlertsCount()
        },
        { path: '/vitals-history', icon: '📈', label: 'Vitals Analytics', color: '#8b5cf6' },
      ]
    },
    {
      section: 'Emergency',
      items: [
        { path: '/emergency', icon: '🚨', label: 'Emergency Mode', color: '#dc2626' },
      ]
    },
    {
      section: 'Development',
      items: [
        { path: '/data-viz-demo', icon: '🔬', label: 'Data Viz Demo', color: '#6366f1' },
      ]
    }
  ];

  const menuItems = userRole === 'caregiver' ? caregiverMenuItems : patientMenuItems;

  const handleNavigation = (path) => {
    navigate(path);
    if (onClose) onClose();
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
      if (onClose) onClose();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Don't render sidebar for unauthenticated users
  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>HealthEase</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((section, idx) => (
            <div key={idx} className="nav-section">
              <h3 className="section-title">{section.section}</h3>
              {section.items.map((item) => (
                <button
                  key={item.path}
                  className={`nav-item ${isActive(item.path) ? 'active' : ''} ${item.managed ? 'managed-item' : ''}`}
                  onClick={() => handleNavigation(item.path)}
                  style={{ '--item-color': item.color }}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                  {item.managed && (
                    <span className="managed-indicator">👨‍⚕️</span>
                  )}
                  {item.badge > 0 && (
                    <span className="nav-badge">{item.badge}</span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        {/* User info and logout */}
        <div className="sidebar-footer">
          {user && (
            <div className="sidebar-user-info">
              <div className="user-avatar">{user.name.charAt(0).toUpperCase()}</div>
              <div className="user-details">
                <div className="user-name">{user.name}</div>
                <div className="user-role">{user.role}</div>
              </div>
            </div>
          )}
          <Button 
            variant="ghost" 
            size="small" 
            onClick={handleLogout}
            fullWidth
            className="sidebar-logout-btn"
          >
            🚪 Logout
          </Button>
        </div>

        <div className="sidebar-footer">
          <button className="settings-btn">
            ⚙️ Settings
          </button>
          <button className="logout-btn">
            🚪 Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
