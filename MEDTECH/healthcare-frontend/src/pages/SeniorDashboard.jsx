import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Calendar, Pill, Phone, Users, Heart, CheckCircle, Bell, TrendingUp, AlertTriangle } from 'lucide-react';
import './SeniorDashboard.css';

const SeniorDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [todayCheckin, setTodayCheckin] = useState(false);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [medicationReminders, setMedicationReminders] = useState([]);
  const [healthAlerts, setHealthAlerts] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setUser(JSON.parse(userStr));
    }

    // Mock data - replace with API calls
    setUpcomingAppointments([
      { id: 1, doctor: 'Dr. Smith', time: '2:00 PM Today', type: 'Cardiology' }
    ]);

    setMedicationReminders([
      { id: 1, name: 'Metformin', time: '9:00 AM', taken: true },
      { id: 2, name: 'Lisinopril', time: '2:00 PM', taken: false }
    ]);

    setHealthAlerts([
      { id: 1, type: 'warning', message: 'Blood pressure reading high yesterday' }
    ]);

    // Update time every minute
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const quickActions = [
    {
      title: 'Emergency',
      icon: Phone,
      color: '#c0392b',
      description: 'Get help now',
      path: '/emergency'
    },
    {
      title: 'Health Monitor',
      icon: Activity,
      color: '#e74c3c',
      description: 'Check your vitals',
      path: '/vital-signs'
    },
    {
      title: 'Daily Check-In',
      icon: CheckCircle,
      color: '#27ae60',
      description: 'How are you today?',
      path: '/daily-checkin',
      badge: !todayCheckin
    },
    {
      title: 'My Medications',
      icon: Pill,
      color: '#3498db',
      description: 'View medicines',
      path: '/medications',
      badge: medicationReminders.some(m => !m.taken)
    },
    {
      title: 'Appointments',
      icon: Calendar,
      color: '#9b59b6',
      description: 'View schedule',
      path: '/appointments',
      badge: upcomingAppointments.length > 0
    },
    {
      title: 'Call Doctor',
      icon: Users,
      color: '#f39c12',
      description: 'Contact doctor',
      path: '/telemedicine'
    }
  ];

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="senior-dashboard">
      {/* Header Section */}
      <div className="dashboard-header">
        <div className="greeting-section">
          <h1>{getGreeting()}, {user?.name || 'User'}!</h1>
          <p className="current-time">
            {currentTime.toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
          <p className="time-display">{currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      </div>

      {/* Health Alerts */}
      {healthAlerts.length > 0 && (
        <div className="alerts-banner">
          {healthAlerts.map(alert => (
            <div key={alert.id} className={`alert-item alert-${alert.type}`}>
              <AlertTriangle size={32} />
              <span>{alert.message}</span>
            </div>
          ))}
        </div>
      )}

      {/* Quick Actions Grid */}
      <div className="quick-actions-grid">
        {quickActions.map((action, index) => {
          const Icon = action.icon;
          return (
            <button
              key={index}
              className="action-card"
              onClick={() => navigate(action.path)}
              style={{ borderLeftColor: action.color }}
            >
              <div className="action-icon" style={{ background: action.color }}>
                <Icon size={48} />
              </div>
              <div className="action-content">
                <h2>{action.title}</h2>
                <p>{action.description}</p>
              </div>
              {action.badge && (
                <div className="action-badge">
                  <Bell size={20} />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Today's Overview */}
      <div className="today-overview">
        <div className="overview-section">
          <h3>
            <Calendar size={28} />
            Today's Appointments
          </h3>
          {upcomingAppointments.length > 0 ? (
            <div className="appointment-list">
              {upcomingAppointments.map(apt => (
                <div key={apt.id} className="appointment-card-large">
                  <div className="apt-time">{apt.time}</div>
                  <div className="apt-details">
                    <strong>{apt.doctor}</strong>
                    <span>{apt.type}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-items">No appointments today</p>
          )}
        </div>

        <div className="overview-section">
          <h3>
            <Pill size={28} />
            Medication Reminders
          </h3>
          {medicationReminders.length > 0 ? (
            <div className="medication-list">
              {medicationReminders.map(med => (
                <div key={med.id} className={`med-card-large ${med.taken ? 'taken' : ''}`}>
                  <div className="med-time">{med.time}</div>
                  <div className="med-name">{med.name}</div>
                  <div className="med-status">
                    {med.taken ? (
                      <CheckCircle size={32} color="#27ae60" />
                    ) : (
                      <Bell size={32} color="#f39c12" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-items">No medications scheduled</p>
          )}
        </div>
      </div>

      {/* Health Summary */}
      <div className="health-summary-card">
        <h3>
          <Heart size={28} />
          Your Health Today
        </h3>
        <div className="summary-stats">
          <div className="stat-item">
            <TrendingUp size={24} color="#27ae60" />
            <span className="stat-label">Wellness Score</span>
            <span className="stat-value">82/100</span>
          </div>
          <div className="stat-item">
            <Activity size={24} color="#3498db" />
            <span className="stat-label">Last Check-in</span>
            <span className="stat-value">Yesterday</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeniorDashboard;
