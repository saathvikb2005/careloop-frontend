import { createBrowserRouter, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import PatientDashboard from './pages/PatientDashboard';
import CaregiverDashboard from './pages/CaregiverDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import AddVitals from './pages/AddVitals';
import AlertHistory from './pages/AlertHistory';
import EmergencyMode from './pages/EmergencyMode';
import MedicalHistory from './pages/MedicalHistory';
import VitalsHistory from './pages/VitalsHistory';
import EmergencyProfile from './pages/EmergencyProfile';
import PatientSettings from './pages/PatientSettings';
import DataVisualizationDemo from './pages/DataVisualizationDemo';

const router = createBrowserRouter([
  // Public routes
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPassword />,
  },
  
  // Redirect root to patient dashboard (will be protected)
  {
    path: '/',
    element: <Navigate to="/patient/dashboard" replace />,
  },
  
  // Patient routes (protected)
  {
    path: '/patient-dashboard',
    element: <Navigate to="/patient/dashboard" replace />,
  },
  {
    path: '/patient/dashboard',
    element: (
      <ProtectedRoute allowedRoles={['patient']}>
        <PatientDashboard />
      </ProtectedRoute>
    ),
  },
  {
    path: '/add-vitals',
    element: (
      <ProtectedRoute allowedRoles={['patient']}>
        <AddVitals />
      </ProtectedRoute>
    ),
  },
  {
    path: '/alert-history',
    element: (
      <ProtectedRoute allowedRoles={['patient']}>
        <AlertHistory />
      </ProtectedRoute>
    ),
  },
  {
    path: '/emergency',
    element: (
      <ProtectedRoute allowedRoles={['patient']}>
        <EmergencyMode />
      </ProtectedRoute>
    ),
  },
  {
    path: '/medical-history',
    element: (
      <ProtectedRoute allowedRoles={['patient']}>
        <MedicalHistory />
      </ProtectedRoute>
    ),
  },
  {
    path: '/vitals-history',
    element: (
      <ProtectedRoute allowedRoles={['patient']}>
        <VitalsHistory />
      </ProtectedRoute>
    ),
  },
  {
    path: '/emergency-profile',
    element: (
      <ProtectedRoute allowedRoles={['patient']}>
        <EmergencyProfile />
      </ProtectedRoute>
    ),
  },
  {
    path: '/settings',
    element: (
      <ProtectedRoute allowedRoles={['patient']}>
        <PatientSettings />
      </ProtectedRoute>
    ),
  },
  
  // Data Visualization Demo (accessible to all authenticated users)
  {
    path: '/data-viz-demo',
    element: (
      <ProtectedRoute allowedRoles={['patient', 'caregiver', 'doctor']}>
        <DataVisualizationDemo />
      </ProtectedRoute>
    ),
  },
  
  // Caregiver routes (protected)
  {
    path: '/caregiver-dashboard',
    element: <Navigate to="/caregiver/dashboard" replace />,
  },
  {
    path: '/caregiver/dashboard',
    element: (
      <ProtectedRoute allowedRoles={['caregiver']}>
        <CaregiverDashboard />
      </ProtectedRoute>
    ),
  },
  
  // Doctor routes (protected)
  {
    path: '/doctor-dashboard',
    element: <Navigate to="/doctor/dashboard" replace />,
  },
  {
    path: '/doctor/dashboard',
    element: (
      <ProtectedRoute allowedRoles={['doctor']}>
        <DoctorDashboard />
      </ProtectedRoute>
    ),
  },
  
  // Catch all - redirect to login
  {
    path: '*',
    element: <Navigate to="/login" replace />,
  },
]);

export default router;
