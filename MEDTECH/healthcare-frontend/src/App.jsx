import React from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";

// Pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import EmailVerification from "./pages/EmailVerification";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsConditions from "./pages/TermsConditions";
import ForgotPassword from "./pages/ForgotPassword";

// User Pages
import UserDashboard from "./pages/UserDashboard";
import Profile from "./pages/Profile";
import Reminders from "./pages/Reminders";
import Settings from "./pages/Settings";
import EmergencyServices from "./pages/EmergencyServices";
import MedicationManager from "./pages/MedicationManager";
import TelemedicineHub from "./pages/TelemedicineHub";
import EnhancedHealthRecords from "./pages/EnhancedHealthRecords";
import HospitalManagement from "./pages/HospitalManagement";
import DoctorSearch from "./pages/DoctorSearch";
import DoctorDetails from "./pages/DoctorDetails";
import AppointmentBooking from "./pages/AppointmentBooking";
import Appointments from "./pages/Appointments";

// Doctor Pages
import DoctorDashboard from "./pages/DoctorDashboard";
import DoctorProfile from "./pages/DoctorProfile";
import DoctorAppointments from "./pages/DoctorAppointments";
import DoctorPatients from "./pages/DoctorPatients";
import DoctorMedicalRecords from "./pages/DoctorMedicalRecords";
import DoctorReminders from "./pages/DoctorReminders";
import DoctorHospitalInfo from "./pages/DoctorHospitalInfo";
import DoctorRegister from './pages/DoctorRegister';
import HospitalRegister from './pages/HospitalRegister';
import DoctorSchedule from './pages/DoctorSchedule';
import DoctorPrescriptions from './pages/DoctorPrescriptions';
import DoctorLabReports from './pages/DoctorLabReports';
import DoctorAvailability from './pages/DoctorAvailability';
import DoctorFeedback from './pages/DoctorFeedback';
import DoctorTelemedicine from './pages/DoctorTelemedicine';

// Admin Pages
import AdminDashboard from "./pages/AdminDashboard";

// Error Pages
import NotFound from "./pages/NotFound";

// Components
import ProtectedRoute from "./components/ProtectedRoute";
import AIHealthDashboard from "./components/AIHealthDashboard";
import VideoConsultation from "./components/VideoConsultation";
import NavBar from "./components/NavBar";
import { useMode } from './contexts/ModeContext';
import { ModeProvider } from './contexts/ModeContext';

// Add new pages
import VitalSignsMonitoring from './pages/VitalSignsMonitoring';
import DailyHealthCheckin from './pages/DailyHealthCheckin';
import CaregiverPortal from './pages/CaregiverPortal';
import SeniorDashboard from './pages/SeniorDashboard';
import FamilyConnections from './pages/FamilyConnections';
import AIHealthAssistant from './pages/AIHealthAssistant';

const AppLayout = () => {
  const location = useLocation();
  const { isDefaultMode, userRole, isDoctorMode } = useMode();
  const showNavBar = location.pathname !== '/';
  
  return (
    <div className="app">
      {showNavBar && <NavBar />}
      <main className={`app-content ${showNavBar ? '' : 'no-navbar'}`}>
        <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify-email" element={<EmailVerification />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsConditions />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* User Protected Routes - Dynamic Dashboard based on role and mode */}
        <Route
          path="/user-dashboard"
          element={
            <ProtectedRoute allowedRoles={["user", "doctor"]}>
              {userRole === 'doctor' ? (
                <UserDashboard />
              ) : (
                isDefaultMode ? <SeniorDashboard /> : <UserDashboard />
              )}
            </ProtectedRoute>
          }
        />

        {/* Separate route for explicit senior dashboard access */}
        <Route
          path="/senior-dashboard"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <SeniorDashboard />
            </ProtectedRoute>
          }
        />

        {/* Separate route for explicit advanced dashboard access */}
        <Route
          path="/advanced-dashboard"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <UserDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <Settings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/medical-records"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <EnhancedHealthRecords />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reminders"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <Reminders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai-health"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <AIHealthAssistant />
            </ProtectedRoute>
          }
        />
        <Route
          path="/emergency"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <EmergencyServices />
            </ProtectedRoute>
          }
        />
        <Route
          path="/medications"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <MedicationManager />
            </ProtectedRoute>
          }
        />
        <Route
          path="/telemedicine"
          element={
            <ProtectedRoute allowedRoles={["user", "doctor"]}>
              <TelemedicineHub />
            </ProtectedRoute>
          }
        />
        <Route
          path="/health-records"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <EnhancedHealthRecords />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hospital-management"
          element={
            <ProtectedRoute allowedRoles={["user", "doctor", "admin"]}>
              <HospitalManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/video-consultation"
          element={
            <ProtectedRoute allowedRoles={["user", "doctor"]}>
              <VideoConsultation />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctors/search"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <DoctorSearch />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctors/:doctorId"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <DoctorDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/book-appointment/:doctorId"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <AppointmentBooking />
            </ProtectedRoute>
          }
        />
        <Route
          path="/appointments"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <Appointments />
            </ProtectedRoute>
          }
        />

        {/* User Protected Routes - Default Mode (Senior-Focused) */}
        <Route
          path="/vital-signs"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <VitalSignsMonitoring />
            </ProtectedRoute>
          }
        />
        <Route
          path="/daily-checkin"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <DailyHealthCheckin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/caregiver-portal"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <CaregiverPortal />
            </ProtectedRoute>
          }
        />

        {/* User Protected Routes - Advanced Mode Only */}
        <Route
          path="/family-connections"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <FamilyConnections />
            </ProtectedRoute>
          }
        />

        {/* Doctor Routes - Only accessible when user role is doctor */}
        <Route
          path="/doctor-dashboard"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/schedule"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorSchedule />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/appointments"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorAppointments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/patients"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorPatients />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/profile"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/hospital-info"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorHospitalInfo />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/medical-records"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorMedicalRecords />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/prescriptions"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorPrescriptions />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/lab-reports"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorLabReports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/availability"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorAvailability />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/feedback"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorFeedback />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/telemedicine"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorTelemedicine />
            </ProtectedRoute>
          }
        />

        {/* Public Registration Routes */}
        <Route path="/doctor-register" element={<DoctorRegister />} />
        <Route path="/hospital-register" element={<HospitalRegister />} />

        {/* Admin Routes - Only accessible when user role is admin */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Catch all - 404 Page */}
        <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  return (
    <ModeProvider>
      <Router>
        <AppLayout />
      </Router>
    </ModeProvider>
  );
}

export default App;
