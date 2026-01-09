// src/components/NavBar.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Home, User, Calendar, Settings, LogOut, Menu, X,
  Activity, Bell, FileText, Search, Video, AlertCircle,
  Brain, Users, Pill, CheckCircle, Phone, Heart, Stethoscope, Building,
  ChevronDown, ChevronRight, Shield, Hospital, ClipboardList,
  TrendingUp, LifeBuoy, Microscope, UserPlus, UserCheck, History,
  BarChart, ShieldAlert, Clock, MessageSquare, Video as VideoIcon,
  Award, Target, Zap, Globe, Moon, Sun, Cpu, Database,
  Settings as SettingsIcon, HelpCircle, Mail, Shield as ShieldIcon
} from 'lucide-react';
import { useMode } from '../contexts/ModeContext';
import ModeSwitcher from './ModeSwitcher';
import NotificationCenter from './NotificationCenter';
import './NavBar.css';

const NavBar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [openDropdown, setOpenDropdown] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  // use userRole from ModeContext (single source of truth)
  const { isDefaultMode, isDoctorMode, userRole } = useMode();
  const [forceUpdate, setForceUpdate] = useState(0);
  const dropdownRef = useRef(null);

  // Check if we're on a public page (no navbar needed)
  const publicPaths = ['/', '/login', '/signup', '/forgot-password', '/verify-email', '/privacy', '/terms'];
  const isPublicPage = publicPaths.includes(location.pathname);

  useEffect(() => {
    loadUserData();
    
    // Close dropdown when clicking outside
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [location.pathname]);

  useEffect(() => {
    // Close dropdown and mobile menu on route change
    setOpenDropdown(null);
    setIsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    // Listen for mode changes
    const handleModeChange = () => {
      console.log('NavBar - Mode changed, forcing update');
      setForceUpdate(prev => prev + 1);
      loadUserData();
    };

    window.addEventListener('modechange', handleModeChange);
    return () => window.removeEventListener('modechange', handleModeChange);
  }, []);

  // Add debug logging for navigation changes
  useEffect(() => {
    console.log('NavBar - Current state:', {
      userRole,
      isDoctorMode,
      forceUpdate,
      navigationKey: userRole === 'doctor' ? (isDoctorMode ? 'doctor' : 'patient') : 'other'
    });
  }, [userRole, isDoctorMode, forceUpdate]);

  const loadUserData = () => {
    const userStr = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    if (token && userStr) {
      try {
        const userData = JSON.parse(userStr);
        setUser(userData);
      } catch (error) {
        console.error('Error parsing user data:', error);
        setUser(null);
      }
    } else {
      setUser(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('appMode');
    
    setUser(null);
    setIsMenuOpen(false);
    setOpenDropdown(null);
    
    navigate('/login');
  };

  const toggleDropdown = (dropdownName) => {
    setOpenDropdown(openDropdown === dropdownName ? null : dropdownName);
  };

  // Admin Navigation with Dropdowns
  const adminNavigation = {
    main: [
      { path: "/admin-dashboard", label: "Dashboard", icon: Home, description: "Overview & Analytics" },
      { path: "/admin-dashboard?tab=Users", label: "User Management", icon: UserCheck, description: "Manage all users" },
      { path: "/admin-dashboard?tab=Hospital%20Management", label: "Hospital Management", icon: Hospital, description: "Manage hospitals, doctors & affiliations" },
    ],
    reports: [
      { path: "/admin-dashboard?tab=Reports", label: "Analytics & Reports", icon: BarChart },
      { path: "/admin-dashboard?tab=Activity", label: "Activity Logs", icon: Activity },
      { path: "/admin-dashboard?tab=Audit", label: "Audit Trail", icon: Shield },
    ],
    system: [
      { path: "/admin-dashboard?tab=Notifications", label: "Notifications", icon: Bell },
      { path: "/admin-dashboard?tab=Settings", label: "System Settings", icon: SettingsIcon },
      { path: "/admin-dashboard?tab=System", label: "System Monitor", icon: Database },
    ]
  };

  // Doctor Mode Navigation with Dropdowns
  const doctorModeNavigation = {
    main: [
      { path: "/doctor-dashboard", label: "Dashboard", icon: Home, description: "Practice Overview" },
      { path: "/doctor/schedule", label: "My Schedule", icon: Calendar, description: "View & manage appointments" },
      { path: "/doctor/appointments", label: "Appointments", icon: Calendar, description: "All appointments" },
      { path: "/doctor/patients", label: "My Patients", icon: Users, description: "Patient database" },
      { path: "/doctor/telemedicine", label: "Telemedicine", icon: VideoIcon, description: "Virtual consultations" },
    ],
    medical: [
      { path: "/doctor/medical-records", label: "Medical Records", icon: ClipboardList },
      { path: "/doctor/prescriptions", label: "Prescriptions", icon: FileText },
      { path: "/doctor/lab-reports", label: "Lab Reports", icon: Microscope },
    ],
    practice: [
      { path: "/doctor/profile", label: "Profile", icon: User, description: "Update profile" },
      { path: "/doctor/hospital-info", label: "Hospital Info", icon: Building, description: "Affiliations & details" },
      { path: "/doctor/availability", label: "Availability", icon: Clock },
      { path: "/doctor/feedback", label: "Patient Feedback", icon: MessageSquare },
    ]
  };

  // Patient Mode for Doctors (Advanced Features)
  const patientModeForDoctorNavigation = {
    healthcare: [
      { path: "/user-dashboard", label: "Dashboard", icon: Home, badge: "Overview" },
      { path: "/ai-health", label: "AI Health Assistant", icon: Brain, badge: "AI" },
      { path: "/vital-signs", label: "Health Monitor", icon: Activity },
      { path: "/medical-records", label: "My Records", icon: FileText },
    ],
    appointments: [
      { path: "/doctors/search", label: "Find Doctors", icon: Search },
      { path: "/appointments", label: "Appointments", icon: Calendar },
      { path: "/telemedicine", label: "Telemedicine", icon: Video },
    ],
    family: [
      { path: "/family-connections", label: "Family Care", icon: Users },
      { path: "/emergency", label: "Emergency", icon: AlertCircle },
    ]
  };

  // Senior Mode Navigation (Patients)
  const seniorModeNavigation = {
    essentials: [
      { path: "/user-dashboard", label: "Home", icon: Home, badge: "Dashboard" },
      { path: "/emergency", label: "Emergency", icon: Phone, badge: "24/7" },
      { path: "/daily-checkin", label: "Daily Check-In", icon: CheckCircle, badge: "Health" },
      { path: "/medications", label: "My Medications", icon: Pill },
    ],
    health: [
      { path: "/vital-signs", label: "Health Monitor", icon: Activity },
      { path: "/appointments", label: "Appointments", icon: Calendar },
      { path: "/health-tips", label: "Health Tips", icon: Heart },
    ],
    support: [
      { path: "/family-connections", label: "Family", icon: Users },
      { path: "/caregiver", label: "My Caregiver", icon: UserPlus },
      { path: "/help", label: "Need Help?", icon: LifeBuoy },
    ]
  };

  // Advanced Mode Navigation (Patients)
  const advancedModeNavigation = {
    dashboard: [
      { path: "/user-dashboard", label: "Dashboard", icon: Home, badge: "Overview" },
      { path: "/ai-health", label: "AI Health Assistant", icon: Brain, badge: "Smart" },
      { path: "/health-insights", label: "Health Insights", icon: TrendingUp },
    ],
    medical: [
      { path: "/medical-records", label: "Medical Records", icon: FileText },
      { path: "/vital-signs", label: "Health Monitor", icon: Activity },
      { path: "/medications", label: "Medications", icon: Pill },
    ],
    services: [
      { path: "/doctors/search", label: "Find Doctors", icon: Search },
      { path: "/appointments", label: "Appointments", icon: Calendar },
      { path: "/telemedicine", label: "Telemedicine", icon: Video },
      { path: "/lab-tests", label: "Lab Tests", icon: Microscope },
    ],
    community: [
      { path: "/family-connections", label: "Family & Caregivers", icon: Users },
      { path: "/health-community", label: "Community", icon: Globe },
      { path: "/emergency", label: "Emergency", icon: AlertCircle },
    ]
  };

  // Determine which navigation to show - recalculate on every render
  const navigation = React.useMemo(() => {
    console.log('NavBar - Calculating navigation for:', { userRole, isDoctorMode });
    
    if (userRole === 'admin') {
      return adminNavigation;
    } else if (userRole === 'doctor') {
      const nav = isDoctorMode ? doctorModeNavigation : patientModeForDoctorNavigation;
      console.log('NavBar - Selected navigation:', isDoctorMode ? 'DOCTOR MODE' : 'PATIENT MODE');
      console.log('NavBar - Navigation items:', Object.keys(nav));
      console.log('NavBar - First category items:', nav[Object.keys(nav)[0]]);
      return nav;
    } else {
      return isDefaultMode ? seniorModeNavigation : advancedModeNavigation;
    }
  }, [userRole, isDoctorMode, isDefaultMode]);
  
  // Log when navbar renders
  console.log('NavBar RENDER - Mode:', isDoctorMode ? 'DOCTOR' : 'PATIENT', 'Force:', forceUpdate);

  const renderDropdown = (category, items, categoryName) => {
    const Icon = items[0]?.icon;
    const isOpen = openDropdown === categoryName;
    
    return (
      <div className="nav-dropdown-wrapper" key={categoryName}>
        <button 
          className={`nav-dropdown-toggle ${isOpen ? 'open' : ''}`}
          onClick={() => toggleDropdown(categoryName)}
        >
          <div className="dropdown-toggle-content">
            {Icon && <Icon size={20} />}
            <span className="dropdown-category">{category}</span>
            <ChevronDown size={16} className={`dropdown-chevron ${isOpen ? 'open' : ''}`} />
          </div>
        </button>
        
        {isOpen && (
          <div className="nav-dropdown-menu">
            {items.map((item) => {
              const ItemIcon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`dropdown-item ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    setIsMenuOpen(false);
                    setOpenDropdown(null);
                  }}
                >
                  <div className="dropdown-item-content">
                    <div className="dropdown-item-icon">
                      <ItemIcon size={18} />
                    </div>
                    <div className="dropdown-item-text">
                      <span className="dropdown-item-label">{item.label}</span>
                      {item.description && (
                        <span className="dropdown-item-desc">{item.description}</span>
                      )}
                    </div>
                    {item.badge && (
                      <span className="dropdown-item-badge">{item.badge}</span>
                    )}
                    {isActive && <ChevronRight size={16} className="active-indicator" />}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderMobileDropdown = (category, items, categoryName) => {
    const Icon = items[0]?.icon;
    const isOpen = openDropdown === categoryName;
    
    return (
      <div className="mobile-nav-dropdown-wrapper" key={categoryName}>
        <button 
          className={`mobile-nav-dropdown-toggle ${isOpen ? 'open' : ''}`}
          onClick={() => toggleDropdown(categoryName)}
        >
          <div className="mobile-dropdown-toggle-content">
            {Icon && <Icon size={24} />}
            <div className="mobile-dropdown-text">
              <span className="mobile-dropdown-category">{category}</span>
              <span className="mobile-dropdown-count">{items.length} items</span>
            </div>
            <ChevronDown size={20} className={`mobile-dropdown-chevron ${isOpen ? 'open' : ''}`} />
          </div>
        </button>
        
        {isOpen && (
          <div className="mobile-nav-dropdown-menu">
            {items.map((item) => {
              const ItemIcon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`mobile-dropdown-item ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    setIsMenuOpen(false);
                    setOpenDropdown(null);
                  }}
                >
                  <div className="mobile-dropdown-item-content">
                    <div className="mobile-dropdown-item-icon">
                      <ItemIcon size={20} />
                    </div>
                    <div className="mobile-dropdown-item-text">
                      <span className="mobile-dropdown-item-label">{item.label}</span>
                      {item.description && (
                        <span className="mobile-dropdown-item-desc">{item.description}</span>
                      )}
                    </div>
                    {item.badge && (
                      <span className="mobile-dropdown-item-badge">{item.badge}</span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // Final guard: hide navbar on public pages (after all hooks have been called)
  if (isPublicPage) {
    return null;
  }

  // Add visual debug panel in navbar
  return (
    <nav className="navbar" ref={dropdownRef} key={`navbar-${forceUpdate}`}>
      <div className="navbar-container">
        {/* Debug Mode Indicator - Remove after testing */}
        {userRole === 'doctor' && (
          <div style={{
            position: 'fixed',
            top: '80px',
            right: '20px',
            background: isDoctorMode ? '#10b981' : '#ef4444',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 'bold',
            zIndex: 10000,
            boxShadow: '0 4px 6px rgba(0,0,0,0.2)'
          }}>
            {isDoctorMode ? '🩺 Doctor Mode Active' : '👤 Patient Mode Active'}
          </div>
        )}

        {/* Logo/Brand */}
        <div className="navbar-brand">
          <Link 
            to={
              userRole === 'admin' 
                ? '/admin-dashboard' 
                : userRole === 'doctor' && isDoctorMode 
                ? '/doctor-dashboard' 
                : '/user-dashboard'
            } 
            className="brand-link"
          >
            <Heart className="brand-icon" size={32} />
            <div className="brand-content">
              <span className="brand-text">HealthCare Pro</span>
              <span className="brand-subtitle">
                {userRole === 'admin' ? 'Admin Portal' : 
                 userRole === 'doctor' ? (isDoctorMode ? 'Doctor Portal' : 'Advanced Mode') :
                 isDefaultMode ? 'Senior Care' : 'Advanced Health'}
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="navbar-main">
          {/* Mode Switcher */}
          <div className="navbar-mode-switcher">
            <ModeSwitcher />
          </div>

          {/* Desktop Navigation Links with Dropdowns */}
          <div className="navbar-links desktop-nav">
            {Object.entries(navigation).map(([categoryName, items]) => 
              renderDropdown(categoryName, items, `${categoryName}-${forceUpdate}`)
            )}
          </div>

          {/* User Actions */}
          <div className="navbar-actions desktop-nav">
            <NotificationCenter />
            
            <div className="user-dropdown-wrapper">
              <button 
                className="user-dropdown-toggle"
                onClick={() => toggleDropdown('user')}
              >
                <div className="user-avatar">
                  <User size={20} />
                </div>
                <div className="user-info">
                  <span className="user-name">{user?.name || 'User'}</span>
                  <span className="user-role">
                    {userRole === 'admin' ? 'Administrator' : 
                     userRole === 'doctor' ? (isDoctorMode ? 'Doctor' : 'Patient View') : 'Patient'}
                  </span>
                </div>
                <ChevronDown size={16} />
              </button>
              
              {openDropdown === 'user' && (
                <div className="user-dropdown-menu">
                  <Link to="/profile" className="dropdown-item" onClick={() => setOpenDropdown(null)}>
                    <User size={18} />
                    <span>My Profile</span>
                  </Link>
                  <Link to="/settings" className="dropdown-item" onClick={() => setOpenDropdown(null)}>
                    <Settings size={18} />
                    <span>Settings</span>
                  </Link>
                  <Link to="/help" className="dropdown-item" onClick={() => setOpenDropdown(null)}>
                    <HelpCircle size={18} />
                    <span>Help & Support</span>
                  </Link>
                  <div className="dropdown-divider"></div>
                  <button onClick={handleLogout} className="dropdown-item logout">
                    <LogOut size={18} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          className="mobile-menu-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="mobile-menu">
          {/* Mobile Brand */}
          <div className="mobile-brand">
            <div className="mobile-brand-content">
              <Heart size={28} />
              <div>
                <span className="mobile-brand-text">HealthCare Pro</span>
                <span className="mobile-user-role">
                  {userRole === 'admin' ? 'Administrator' : 
                   userRole === 'doctor' ? (isDoctorMode ? 'Doctor' : 'Advanced Mode') : 'Patient'}
                </span>
              </div>
            </div>
          </div>

          {/* Mobile Mode Switcher */}
          <div className="mobile-mode-switcher">
            <ModeSwitcher />
          </div>

          {/* Mobile Navigation Links with Dropdowns */}
          <div className="mobile-nav-links">
            {Object.entries(navigation).map(([categoryName, items]) => 
              renderMobileDropdown(categoryName, items, categoryName)
            )}
          </div>

          {/* Mobile User Actions */}
          <div className="mobile-user-actions">
            <Link to="/profile" className="mobile-user-action" onClick={() => setIsMenuOpen(false)}>
              <User size={20} />
              <span>Profile</span>
            </Link>
            <Link to="/settings" className="mobile-user-action" onClick={() => setIsMenuOpen(false)}>
              <Settings size={20} />
              <span>Settings</span>
            </Link>
            <Link to="/help" className="mobile-user-action" onClick={() => setIsMenuOpen(false)}>
              <HelpCircle size={20} />
              <span>Help</span>
            </Link>
            <button onClick={handleLogout} className="mobile-logout-btn">
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default NavBar;