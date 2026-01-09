import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useHealthData } from '../context/HealthDataContext';
import './Breadcrumbs.css';

const Breadcrumbs = ({ customBreadcrumbs = null }) => {
  const location = useLocation();
  const { userRole } = useHealthData();
  
  // Define route mappings for breadcrumbs
  const routeMappings = {
    '/': { label: 'Dashboard', icon: '🏠' },
    '/patient/dashboard': { label: 'Patient Dashboard', icon: '🏠' },
    '/caregiver/dashboard': { label: 'Caregiver Dashboard', icon: '👨‍⚕️' },
    '/doctor/dashboard': { label: 'Doctor Dashboard', icon: '🩺' },
    '/add-vitals': { label: 'Add Vitals', icon: '📝', parent: getRoleDashboard(userRole) },
    '/alert-history': { label: 'Alert History', icon: '🔔', parent: getRoleDashboard(userRole) },
    '/vitals-history': { label: 'Vitals History', icon: '📊', parent: getRoleDashboard(userRole) },
    '/medical-history': { label: 'Medical History', icon: '📋', parent: getRoleDashboard(userRole) },
    '/emergency-profile': { label: 'Emergency Profile', icon: '🆘', parent: getRoleDashboard(userRole) },
    '/emergency': { label: 'Emergency Mode', icon: '🚨', parent: getRoleDashboard(userRole) },
    '/settings': { label: 'Settings', icon: '⚙️', parent: getRoleDashboard(userRole) },
  };

  function getRoleDashboard(role) {
    switch (role) {
      case 'caregiver': return '/caregiver/dashboard';
      case 'doctor': return '/doctor/dashboard';
      default: return '/patient/dashboard';
    }
  }

  // If custom breadcrumbs are provided, use them
  if (customBreadcrumbs) {
    return (
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol className="breadcrumb-list">
          {customBreadcrumbs.map((crumb, index) => (
            <li key={index} className="breadcrumb-item">
              {index < customBreadcrumbs.length - 1 ? (
                <Link to={crumb.path} className="breadcrumb-link">
                  <span className="breadcrumb-icon">{crumb.icon}</span>
                  {crumb.label}
                </Link>
              ) : (
                <span className="breadcrumb-current">
                  <span className="breadcrumb-icon">{crumb.icon}</span>
                  {crumb.label}
                </span>
              )}
              {index < customBreadcrumbs.length - 1 && (
                <span className="breadcrumb-separator">›</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    );
  }

  // Auto-generate breadcrumbs based on current route
  const currentRoute = routeMappings[location.pathname];
  
  if (!currentRoute) {
    return null; // Don't show breadcrumbs for unknown routes
  }

  const breadcrumbs = [];

  // Add parent breadcrumb if exists
  if (currentRoute.parent) {
    const parentRoute = routeMappings[currentRoute.parent];
    if (parentRoute) {
      breadcrumbs.push({
        path: currentRoute.parent,
        label: parentRoute.label,
        icon: parentRoute.icon
      });
    }
  }

  // Add current page
  breadcrumbs.push({
    path: location.pathname,
    label: currentRoute.label,
    icon: currentRoute.icon,
    current: true
  });

  // Don't show breadcrumbs if only one item (dashboard)
  if (breadcrumbs.length <= 1 && !breadcrumbs[0]?.current) {
    return null;
  }

  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol className="breadcrumb-list">
        {breadcrumbs.map((crumb, index) => (
          <li key={index} className="breadcrumb-item">
            {!crumb.current ? (
              <Link to={crumb.path} className="breadcrumb-link">
                <span className="breadcrumb-icon">{crumb.icon}</span>
                {crumb.label}
              </Link>
            ) : (
              <span className="breadcrumb-current">
                <span className="breadcrumb-icon">{crumb.icon}</span>
                {crumb.label}
              </span>
            )}
            {index < breadcrumbs.length - 1 && (
              <span className="breadcrumb-separator">›</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;