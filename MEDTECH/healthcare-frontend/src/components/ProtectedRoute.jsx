import React from "react";
import { Navigate } from "react-router-dom";
import { enhancedAuthService } from "../utils/enhancedAuthService";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const authStatus = enhancedAuthService.getAuthStatus();
  
  // Check if user is authenticated
  if (!authStatus.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const user = authStatus.user;

  // Check if user has any of the allowed roles
  // This allows doctors (who also have 'user' role) to access patient features
  const hasAccess = allowedRoles.some(allowedRole => {
    // Check current active role
    if (user.role === allowedRole) return true;
    // Also check if user has the role in their roles array
    if (user.roles && user.roles.includes(allowedRole)) return true;
    return false;
  });

  if (!hasAccess) {
    // Redirect to their appropriate dashboard
    const dashboardRoutes = {
      admin: '/admin-dashboard',
      doctor: '/doctor-dashboard',
      user: '/user-dashboard'
    };
    return <Navigate to={dashboardRoutes[user.role] || '/'} replace />;
  }

  return children;
};

export default ProtectedRoute;
