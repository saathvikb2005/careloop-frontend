import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useHealthData } from '../context/HealthDataContext';
import LoadingSpinner from './LoadingSpinner';

/**
 * ProtectedRoute component - Wraps routes that require authentication
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - The component to render if authenticated
 * @param {string[]} props.allowedRoles - Array of roles allowed to access this route (optional)
 * @param {string} props.redirectTo - Path to redirect if not authenticated (default: /login)
 */
const ProtectedRoute = ({ 
  children, 
  allowedRoles = null,
  redirectTo = '/login' 
}) => {
  const { isAuthenticated, user, authLoading } = useHealthData();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (authLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh'
      }}>
        <LoadingSpinner size="large" />
      </div>
    );
  }

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // If specific roles are required, check user role
  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = user?.role || 'patient';
    
    if (!allowedRoles.includes(userRole)) {
      // Redirect to appropriate dashboard based on role
      const roleDashboards = {
        patient: '/patient/dashboard',
        caregiver: '/caregiver/dashboard',
        doctor: '/doctor/dashboard'
      };
      
      return <Navigate to={roleDashboards[userRole] || '/patient/dashboard'} replace />;
    }
  }

  // User is authenticated and authorized
  return children;
};

export default ProtectedRoute;
