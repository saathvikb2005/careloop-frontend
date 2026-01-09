import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { 
  Users, 
  Calendar, 
  Activity, 
  TrendingUp, 
  Hospital, 
  Building2,
  UserCheck, 
  Clock, 
  DollarSign,
  AlertCircle,
  CheckCircle,
  Info,
  Settings,
  LogOut,
  Search,
  Filter,
  Download,
  RefreshCw,
  Eye,
  Edit,
  Trash2,
  Bell,
  Menu,
  X,
  BarChart,
  PieChart,
  Shield,
  Database,
  Wifi,
  WifiOff,
  Server,
  FileText,
  MessageSquare,
  Zap,
  Globe,
  Star,
  Stethoscope
} from "lucide-react";
import DashboardTabs from "../components/DashboardTabs";
import { authService } from "../utils/authService";
import { apiService } from "../utils/apiService";
import "./AdminDashboard.css";
import "./AdminDashboard-Extended.css";

function AdminDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState("Dashboard");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  
  // Dashboard data
  const [systemStats, setSystemStats] = useState({});
  const [allUsers, setAllUsers] = useState([]);
  const [allAppointments, setAllAppointments] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [systemHealth, setSystemHealth] = useState({});
  const [performanceMetrics, setPerformanceMetrics] = useState({});
  
  // Filters and search
  const [searchTerm, setSearchTerm] = useState("");
  const [userFilter, setUserFilter] = useState("all");
  const [appointmentFilter, setApointmentFilter] = useState("all");
  
  // Doctor applications and hospital requests
  const [doctorApplications, setDoctorApplications] = useState([]);
  const [hospitalRequests, setHospitalRequests] = useState([]);
  
  // Broadcast notification state
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastType, setBroadcastType] = useState('info');
  
  // Hospital Management sub-tabs
  const [hospitalActiveTab, setHospitalActiveTab] = useState('doctor-applications');
  
  // Hospital applications state
  const [hospitalApplications, setHospitalApplications] = useState([]);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      navigate('/login');
      return;
    }
    setUser(currentUser);
    
    // Check for tab parameter in URL
    const urlParams = new URLSearchParams(location.search);
    const tabParam = urlParams.get('tab');
    if (tabParam) {
      setActivePage(decodeURIComponent(tabParam));
    }
    
    fetchDashboardData();
  }, [navigate, location.search]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Use mock data for development since API doesn't exist yet
      setSystemStats({
        total_users: 1247,
        user_growth_percentage: 12.5,
        total_appointments: 3456,
        appointments_today: 23,
        total_doctors: 89,
        total_hospitals: 12,
        revenue_this_month: 125000,
        appointment_completion_rate: 94.2,
        active_sessions: 145,
        server_uptime: 99.9,
        database_size: 2.4,
        response_time: 245
      });
      
      setAllUsers([
        { id: 1, user_id: 1, name: "Raj Kumar", email: "raj@example.com", role: "user", phone: "+91 98765 43210", created_at: "2024-01-15", status: "active" },
        { id: 2, user_id: 2, name: "Dr. Priya Sharma", email: "priya@hospital.com", role: "doctor", phone: "+91 98765 43211", created_at: "2024-02-20", status: "active" },
        { id: 3, user_id: 3, name: "Admin User", email: "admin@system.com", role: "admin", phone: "+91 98765 43212", created_at: "2024-01-01", status: "active" }
      ]);
      
      setAllAppointments([
        { id: 1, appointment_id: 1, doctor_id: "dr_001", doctor_name: "Dr. Priya Sharma", patient_id: 1, patient_name: "Raj Kumar", appointment_date: "2024-12-05", appointment_time: "2024-12-05T10:00:00Z", status: "confirmed", appointment_type: "video" },
        { id: 2, appointment_id: 2, doctor_id: "dr_002", doctor_name: "Dr. Arun Verma", patient_id: 2, patient_name: "Priya Singh", appointment_date: "2024-12-05", appointment_time: "2024-12-05T14:30:00Z", status: "pending", appointment_type: "in_person" }
      ]);
      
      setRecentActivity([
        { id: 1, activity_id: 1, type: "user_registration", user_name: "Raj Kumar", user_id: 1, timestamp: "2024-12-04T10:30:00Z", description: "New user registered" },
        { id: 2, activity_id: 2, type: "appointment_booking", user_name: "Priya Singh", user_id: 2, timestamp: "2024-12-04T09:15:00Z", description: "Appointment booked with Dr. Sharma" }
      ]);
      
      setSystemHealth({
        server_status: "operational",
        database_status: "operational",
        api_status: "operational",
        backup_status: "completed",
        security_alerts: 0,
        last_backup: "2024-12-04T02:00:00Z"
      });
      
      setPerformanceMetrics({
        cpu_usage: 45,
        memory_usage: 67,
        disk_usage: 34,
        network_in: 123.4,
        network_out: 89.7,
        concurrent_users: 145
      });
      
      setNotifications([
        { id: 1, title: "System Maintenance", message: "Scheduled maintenance tonight at 2 AM", type: "system", read: false, timestamp: "2024-12-04T08:00:00Z" },
        { id: 2, title: "New Doctor Registration", message: "Dr. Emily Wilson has joined the platform", type: "user", read: false, timestamp: "2024-12-04T07:30:00Z" }
      ]);
      
      setUnreadCount(2);
      
      // Load doctor applications and hospital requests
      const storedApplications = localStorage.getItem('doctorApplications');
      if (storedApplications) {
        setDoctorApplications(JSON.parse(storedApplications));
      }
      
      const storedRequests = localStorage.getItem('hospitalAffiliationRequests');
      if (storedRequests) {
        setHospitalRequests(JSON.parse(storedRequests));
      }
      
      // Load hospital applications
      const storedHospitalApps = localStorage.getItem('hospitalApplications');
      if (storedHospitalApps) {
        setHospitalApplications(JSON.parse(storedHospitalApps));
      }
      
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate("/");
  };

  const handleUserAction = async (action, userId) => {
    try {
      if (action === 'delete') {
        if (window.confirm('Are you sure you want to delete this user?')) {
          await apiService.deleteUser(userId);
          fetchDashboardData(); // Refresh data
        }
      } else if (action === 'activate' || action === 'deactivate') {
        await apiService.updateUserStatus(userId, action === 'activate' ? 'active' : 'inactive');
        fetchDashboardData(); // Refresh data
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredUsers = allUsers.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = userFilter === 'all' || u.role === userFilter;
    return matchesSearch && matchesFilter;
  });

  const filteredAppointments = allAppointments.filter(a => {
    const matchesSearch = (a.doctor_name || a.hospital_name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = appointmentFilter === 'all' || a.status === appointmentFilter;
    return matchesSearch && matchesFilter;
  });

  const renderEnhancedDashboard = () => (
    <div className="admin-dashboard-overview">
      {/* Welcome Section */}
      <div className="welcome-section">
        <div className="welcome-content">
          <h1>Admin Dashboard</h1>
          <p>Comprehensive system overview and management tools</p>
        </div>
        <div className="system-status">
          <div className="status-indicator operational">
            <div className="status-dot"></div>
            <span>All Systems Operational</span>
          </div>
        </div>
      </div>

      {/* Main Stats */}
      {renderDashboardStats()}

      {/* System Health */}
      <div className="system-health-section">
        <h2>System Health & Performance</h2>
        <div className="health-grid">
          <div className="health-card">
            <div className="health-header">
              <h3>Server Status</h3>
              <Server className={`health-icon ${systemHealth.server_status}`} size={20} />
            </div>
            <div className="health-metrics">
              <div className="metric">
                <span>Uptime</span>
                <strong>{systemStats.server_uptime}%</strong>
              </div>
              <div className="metric">
                <span>Response Time</span>
                <strong>{systemStats.response_time}ms</strong>
              </div>
            </div>
          </div>
          
          <div className="health-card">
            <div className="health-header">
              <h3>Database</h3>
              <Database className={`health-icon ${systemHealth.database_status}`} size={20} />
            </div>
            <div className="health-metrics">
              <div className="metric">
                <span>Size</span>
                <strong>{systemStats.database_size}GB</strong>
              </div>
              <div className="metric">
                <span>Last Backup</span>
                <strong>Today</strong>
              </div>
            </div>
          </div>
          
          <div className="health-card">
            <div className="health-header">
              <h3>Active Users</h3>
              <Wifi className="health-icon operational" size={20} />
            </div>
            <div className="health-metrics">
              <div className="metric">
                <span>Online Now</span>
                <strong>{systemStats.active_sessions}</strong>
              </div>
              <div className="metric">
                <span>Peak Today</span>
                <strong>289</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="performance-section">
        <h2>Performance Metrics</h2>
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-header">
              <span>CPU Usage</span>
              <span className="metric-value">{performanceMetrics.cpu_usage || 45}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{width: `${performanceMetrics.cpu_usage || 45}%`}}></div>
            </div>
          </div>
          
          <div className="metric-card">
            <div className="metric-header">
              <span>Memory Usage</span>
              <span className="metric-value">{performanceMetrics.memory_usage || 67}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{width: `${performanceMetrics.memory_usage || 67}%`}}></div>
            </div>
          </div>
          
          <div className="metric-card">
            <div className="metric-header">
              <span>Disk Usage</span>
              <span className="metric-value">{performanceMetrics.disk_usage || 34}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{width: `${performanceMetrics.disk_usage || 34}%`}}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="activity-section">
        <div className="section-header">
          <h2>Recent System Activity</h2>
          <button className="view-all-btn" onClick={() => setActivePage("Activity")}>
            View All
          </button>
        </div>
        <div className="activity-feed">
          {recentActivity.slice(0, 5).map(activity => (
            <div key={activity.id} className="activity-item">
              <div className="activity-icon">
                {activity.type === 'user_registration' && <Users size={16} />}
                {activity.type === 'appointment_booking' && <Calendar size={16} />}
                {activity.type === 'system_update' && <Settings size={16} />}
              </div>
              <div className="activity-content">
                <p>{activity.description}</p>
                <span className="activity-time">
                  {new Date(activity.timestamp).toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="admin-actions-section">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <button className="action-card" onClick={() => setActivePage("Users")}>
            <Users className="action-icon" size={24} />
            <span>Manage Users</span>
          </button>
          <button className="action-card" onClick={() => setActivePage("Appointments")}>
            <Calendar className="action-icon" size={24} />
            <span>View Appointments</span>
          </button>
          <button className="action-card" onClick={() => setActivePage("Reports")}>
            <BarChart className="action-icon" size={24} />
            <span>Generate Reports</span>
          </button>
          <button className="action-card" onClick={() => setActivePage("Settings")}>
            <Settings className="action-icon" size={24} />
            <span>System Settings</span>
          </button>
        </div>
      </div>
    </div>
  );

  const renderDashboardStats = () => (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-icon users">
          <Users size={24} />
        </div>
        <div className="stat-content">
          <h3>{systemStats.total_users}</h3>
          <p>Total Users</p>
          <span className="stat-change positive">+{systemStats.user_growth_percentage}%</span>
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-icon appointments">
          <Calendar size={24} />
        </div>
        <div className="stat-content">
          <h3>{systemStats.total_appointments}</h3>
          <p>Total Appointments</p>
          <span className="stat-detail">{systemStats.appointments_today} today</span>
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-icon doctors">
          <UserCheck size={24} />
        </div>
        <div className="stat-content">
          <h3>{systemStats.total_doctors}</h3>
          <p>Active Doctors</p>
          <span className="stat-detail">{systemStats.total_hospitals} hospitals</span>
        </div>
      </div>
      
      <div className="stat-card">
        <div className="stat-icon revenue">
          <DollarSign size={24} />
        </div>
        <div className="stat-content">
          <h3>${systemStats.revenue_this_month?.toLocaleString()}</h3>
          <p>Monthly Revenue</p>
          <span className="stat-change positive">{systemStats.appointment_completion_rate}% completion</span>
        </div>
      </div>
    </div>
  );

  const renderUserManagement = () => (
    <div className="management-section">
      <div className="section-header">
        <h3>User Management</h3>
        <div className="section-actions">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select value={userFilter} onChange={(e) => setUserFilter(e.target.value)}>
            <option value="all">All Roles</option>
            <option value="user">Patients</option>
            <option value="doctor">Doctors</option>
            <option value="admin">Admins</option>
          </select>
          <button className="btn-secondary">
            <Download size={16} />
            Export
          </button>
        </div>
      </div>
      
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Phone</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(user => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <span className={`role-badge ${user.role}`}>
                    {user.role}
                  </span>
                </td>
                <td>{user.phone}</td>
                <td>{new Date(user.created_at).toLocaleDateString()}</td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-icon" title="View">
                      <Eye size={14} />
                    </button>
                    <button className="btn-icon" title="Edit">
                      <Edit size={14} />
                    </button>
                    <button 
                      className="btn-icon danger" 
                      title="Delete"
                      onClick={() => handleUserAction('delete', user.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderAppointmentManagement = () => (
    <div className="management-section">
      <div className="section-header">
        <h3>Appointment Management</h3>
        <div className="section-actions">
          <div className="search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search appointments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select value={appointmentFilter} onChange={(e) => setApointmentFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>
      
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Provider</th>
              <th>Date & Time</th>
              <th>Mode</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAppointments.map(apt => (
              <tr key={apt.appointment_id}>
                <td>Patient #{apt.patient_id}</td>
                <td>{apt.doctor_name || apt.hospital_name}</td>
                <td>{new Date(apt.appointment_time).toLocaleString()}</td>
                <td>
                  <span className={`mode-badge ${apt.mode}`}>
                    {apt.mode}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${apt.status}`}>
                    {apt.status}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-icon" title="View Details">
                      <Eye size={14} />
                    </button>
                    <button className="btn-icon" title="Edit">
                      <Edit size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderSystemActivity = () => (
    <div className="activity-section">
      <div className="section-header">
        <h3>Recent System Activity</h3>
        <button className="btn-secondary" onClick={fetchDashboardData}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>
      
      <div className="activity-list">
        {recentActivity.map(activity => (
          <div key={activity.id} className={`activity-item ${activity.status}`}>
            <div className="activity-icon">
              {activity.status === 'success' && <CheckCircle size={16} />}
              {activity.status === 'warning' && <AlertCircle size={16} />}
              {activity.status === 'info' && <Info size={16} />}
            </div>
            <div className="activity-content">
              <p>{activity.message}</p>
              <span className="activity-time">
                {new Date(activity.timestamp).toLocaleString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderNotifications = () => {
    const sendBroadcastNotification = () => {
      if (!broadcastTitle.trim() || !broadcastMessage.trim()) {
        alert('Please fill in both title and message');
        return;
      }

      const newNotification = {
        id: Date.now(),
        title: broadcastTitle,
        message: broadcastMessage,
        type: broadcastType,
        read: false,
        timestamp: new Date().toISOString(),
        broadcast: true
      };

      // Add to system notifications
      const existingNotifications = JSON.parse(localStorage.getItem('systemNotifications') || '[]');
      existingNotifications.unshift(newNotification);
      localStorage.setItem('systemNotifications', JSON.stringify(existingNotifications));

      // Update local notifications state
      setNotifications(prev => [newNotification, ...prev]);
      
      // Clear form
      setBroadcastTitle('');
      setBroadcastMessage('');
      setBroadcastType('info');
      
      alert(`Broadcast notification sent to all users: "${broadcastTitle}"`);
    };

    return (
      <div className="notifications-management">
        <div className="notifications-header">
          <h2>Notifications Management</h2>
          <span className="unread-count">{unreadCount} unread</span>
        </div>

        {/* Broadcast Form */}
        <div className="broadcast-section">
          <div className="broadcast-header">
            <Bell size={20} />
            <h3>Send Broadcast Notification</h3>
          </div>
          <div className="broadcast-form">
            <div className="form-row">
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  placeholder="Notification title..."
                  className="broadcast-input"
                />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select
                  value={broadcastType}
                  onChange={(e) => setBroadcastType(e.target.value)}
                  className="broadcast-select"
                >
                  <option value="info">Info</option>
                  <option value="success">Success</option>
                  <option value="warning">Warning</option>
                  <option value="error">Error</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Message</label>
              <textarea
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                placeholder="Enter your broadcast message..."
                className="broadcast-textarea"
                rows={4}
              />
            </div>
            <button 
              onClick={sendBroadcastNotification}
              className="btn-broadcast"
            >
              <Bell size={16} />
              Send to All Users
            </button>
          </div>
        </div>

        {/* Current Notifications */}
        <div className="notifications-list-section">
          <h3>Recent Notifications</h3>
          <div className="notifications-list">
            {notifications.map(notification => (
              <div key={notification.id} className={`notification-item ${notification.type}`}>
                <div className="notification-icon">
                  {notification.type === 'warning' && <AlertCircle size={16} />}
                  {notification.type === 'success' && <CheckCircle size={16} />}
                  {notification.type === 'info' && <Info size={16} />}
                  {notification.type === 'error' && <X size={16} />}
                </div>
                <div className="notification-content">
                  <h4>{notification.title}</h4>
                  <p>{notification.message}</p>
                  <div className="notification-meta">
                    <span className="notification-time">
                      {new Date(notification.timestamp).toLocaleString()}
                    </span>
                    {notification.broadcast && <span className="broadcast-badge">Broadcast</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderHospitalManagement = () => {
    const handleApplicationAction = (applicationId, action) => {
      const updated = doctorApplications.map(app => 
        app.id === applicationId 
          ? { ...app, status: action }
          : app
      );
      setDoctorApplications(updated);
      localStorage.setItem('doctorApplications', JSON.stringify(updated));
      
      if (action === 'approved') {
        alert('Doctor application approved successfully!');
      } else if (action === 'rejected') {
        alert('Doctor application rejected.');
      }
    };

    const handleRequestAction = (requestId, action) => {
      const updated = hospitalRequests.map(req => 
        req.id === requestId 
          ? { ...req, status: action }
          : req
      );
      setHospitalRequests(updated);
      localStorage.setItem('hospitalAffiliationRequests', JSON.stringify(updated));
      
      if (action === 'approved') {
        alert('Hospital affiliation request approved!');
      } else if (action === 'rejected') {
        alert('Hospital affiliation request rejected.');
      }
    };

    const handleHospitalApplicationAction = (applicationId, action) => {
      const updated = hospitalApplications.map(app => 
        app.id === applicationId 
          ? { ...app, status: action }
          : app
      );
      setHospitalApplications(updated);
      localStorage.setItem('hospitalApplications', JSON.stringify(updated));
      
      if (action === 'approved') {
        alert('Hospital application approved! Hospital will now be visible in search.');
      } else if (action === 'rejected') {
        alert('Hospital application rejected.');
      }
    };

    const renderTabContent = () => {
      switch(hospitalActiveTab) {
        case 'doctor-applications':
          return (
            <div className="tab-content">
              <div className="table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Doctor Name</th>
                      <th>Specialization</th>
                      <th>License Number</th>
                      <th>Hospital Affiliation</th>
                      <th>Applied Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {doctorApplications.map(application => (
                      <tr key={application.id}>
                        <td>Dr. {application.firstName} {application.lastName}</td>
                        <td>{application.specialization}</td>
                        <td>{application.licenseNumber}</td>
                        <td>
                          {application.practiceType === 'hospital' ? 
                            application.hospitalAffiliation : 
                            application.practiceType === 'both' ? 
                              `Independent + ${application.hospitalAffiliation}` :
                              'Independent Practice'
                          }
                        </td>
                        <td>{new Date(application.createdAt).toLocaleDateString()}</td>
                        <td>
                          <span className={`status-badge ${application.status}`}>
                            {application.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            {application.status === 'pending' && (
                              <>
                                <button
                                  className="btn-approve"
                                  onClick={() => handleApplicationAction(application.id, 'approved')}
                                >
                                  <CheckCircle size={14} />
                                  Approve
                                </button>
                                <button
                                  className="btn-reject"
                                  onClick={() => handleApplicationAction(application.id, 'rejected')}
                                >
                                  <X size={14} />
                                  Reject
                                </button>
                              </>
                            )}
                            <button className="btn-view">
                              <Eye size={14} />
                              View
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {doctorApplications.length === 0 && (
                      <tr>
                        <td colSpan="7" className="no-data">No doctor applications found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          );

        case 'hospital-applications':
          return (
            <div className="tab-content">
              <div className="table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Hospital Name</th>
                      <th>Contact Info</th>
                      <th>Location</th>
                      <th>Map Location</th>
                      <th>Specialties</th>
                      <th>Documents</th>
                      <th>Applied Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hospitalApplications.map(application => (
                      <tr key={application.id}>
                        <td>
                          <div className="hospital-cell">
                            <div className="hospital-avatar">
                              <Building2 size={20} />
                            </div>
                            <div className="hospital-info">
                              <p className="hospital-name">{application.hospitalName}</p>
                              <p className="hospital-contact">{application.email}</p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div>
                            <div>{application.phone}</div>
                            <div className="text-muted">{application.website}</div>
                          </div>
                        </td>
                        <td>
                          <div>
                            <div>{application.address}</div>
                            <div className="text-muted">{application.city}, {application.state}</div>
                          </div>
                        </td>
                        <td>
                          {application.latitude && application.longitude ? (
                            <button 
                              className="btn-view" 
                              onClick={() => window.open(`https://maps.google.com/?q=${application.latitude},${application.longitude}`, '_blank')}
                              title="View on Google Maps"
                            >
                              📍 View Map
                            </button>
                          ) : (
                            <span className="text-muted">No location</span>
                          )}
                        </td>
                        <td>
                          <div className="specialties-tags">
                            {application.specialties?.map((specialty, index) => (
                              <span key={index} className="specialty-tag">{specialty}</span>
                            )) || <span className="text-muted">Not specified</span>}
                          </div>
                        </td>
                        <td>
                          <div className="documents-list">
                            {application.documents?.registration && (
                              <div className="doc-item">📄 Registration</div>
                            )}
                            {application.documents?.license && (
                              <div className="doc-item">📋 License</div>
                            )}
                            {application.documents?.accreditation && (
                              <div className="doc-item">🏆 Accreditation</div>
                            )}
                            {!application.documents && (
                              <span className="text-muted">No documents</span>
                            )}
                          </div>
                        </td>
                        <td>{new Date(application.createdAt).toLocaleDateString()}</td>
                        <td>
                          <span className={`status-badge ${application.status}`}>
                            {application.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            {application.status === 'pending' && (
                              <>
                                <button
                                  className="btn-approve"
                                  onClick={() => handleHospitalApplicationAction(application.id, 'approved')}
                                  title="Approve hospital registration"
                                >
                                  <CheckCircle size={14} />
                                  Approve
                                </button>
                                <button
                                  className="btn-reject"
                                  onClick={() => handleHospitalApplicationAction(application.id, 'rejected')}
                                  title="Reject application"
                                >
                                  <X size={14} />
                                  Reject
                                </button>
                              </>
                            )}
                            <button className="btn-view" title="View full details">
                              <Eye size={14} />
                              Details
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {hospitalApplications.length === 0 && (
                      <tr>
                        <td colSpan="9" className="no-data">No hospital applications found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          );

        case 'hospital-requests':
          return (
            <div className="tab-content">
              <div className="table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Doctor Name</th>
                      <th>Hospital Requested</th>
                      <th>Department</th>
                      <th>Request Date</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hospitalRequests.map(request => (
                      <tr key={request.id}>
                        <td>Dr. {request.doctorName}</td>
                        <td>{request.hospitalName}</td>
                        <td>{request.department || 'General'}</td>
                        <td>{new Date(request.createdAt).toLocaleDateString()}</td>
                        <td className="reason-cell">
                          {request.reason || 'Standard affiliation request'}
                        </td>
                        <td>
                          <span className={`status-badge ${request.status}`}>
                            {request.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            {request.status === 'pending' && (
                              <>
                                <button
                                  className="btn-approve"
                                  onClick={() => handleRequestAction(request.id, 'approved')}
                                >
                                  <CheckCircle size={14} />
                                  Approve
                                </button>
                                <button
                                  className="btn-reject"
                                  onClick={() => handleRequestAction(request.id, 'rejected')}
                                >
                                  <X size={14} />
                                  Reject
                                </button>
                              </>
                            )}
                            <button className="btn-view">
                              <Eye size={14} />
                              View Details
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {hospitalRequests.length === 0 && (
                      <tr>
                        <td colSpan="7" className="no-data">No hospital affiliation requests found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          );

        case 'hospitals':
          return (
            <div className="tab-content">
              {/* Hospital Stats */}
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon hospital">
                    <Building2 size={24} />
                  </div>
                  <div className="stat-content">
                    <h3>Total Hospitals</h3>
                    <p className="stat-value">48</p>
                    <p className="stat-change positive">+3 this month</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon pending">
                    <Clock size={24} />
                  </div>
                  <div className="stat-content">
                    <h3>Pending Approvals</h3>
                    <p className="stat-value">7</p>
                    <p className="stat-change neutral">Review required</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon verified">
                    <CheckCircle size={24} />
                  </div>
                  <div className="stat-content">
                    <h3>Verified Hospitals</h3>
                    <p className="stat-value">41</p>
                    <p className="stat-change positive">85% verified</p>
                  </div>
                </div>
              </div>

              {/* Hospitals Table */}
              <div className="table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Hospital Name</th>
                      <th>Location</th>
                      <th>Specialties</th>
                      <th>Doctors</th>
                      <th>Status</th>
                      <th>Registration Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <div className="hospital-cell">
                          <div className="hospital-avatar">
                            <Building2 size={20} />
                          </div>
                          <div className="hospital-info">
                            <p className="hospital-name">Apollo Hospital</p>
                            <p className="hospital-contact">contact@apollo.com</p>
                          </div>
                        </div>
                      </td>
                      <td>Chennai, TN</td>
                      <td>
                        <div className="specialties-tags">
                          <span className="specialty-tag">Cardiology</span>
                          <span className="specialty-tag">Neurology</span>
                        </div>
                      </td>
                      <td>142</td>
                      <td><span className="status-badge verified">Verified</span></td>
                      <td>Jan 15, 2024</td>
                      <td>
                        <div className="action-buttons">
                          <button className="btn-view" title="View Details">
                            <Eye size={14} />
                          </button>
                          <button className="btn-approve" title="Edit">
                            <Edit size={14} />
                          </button>
                          <button className="btn-reject" title="Suspend">
                            <X size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <div className="hospital-cell">
                          <div className="hospital-avatar">
                            <Building2 size={20} />
                          </div>
                          <div className="hospital-info">
                            <p className="hospital-name">Fortis Healthcare</p>
                            <p className="hospital-contact">info@fortis.com</p>
                          </div>
                        </div>
                      </td>
                      <td>Mumbai, MH</td>
                      <td>
                        <div className="specialties-tags">
                          <span className="specialty-tag">Oncology</span>
                          <span className="specialty-tag">Orthopedics</span>
                        </div>
                      </td>
                      <td>98</td>
                      <td><span className="status-badge pending">Pending</span></td>
                      <td>Dec 20, 2024</td>
                      <td>
                        <div className="action-buttons">
                          <button className="btn-view" title="View Details">
                            <Eye size={14} />
                          </button>
                          <button className="btn-approve" title="Approve">
                            <CheckCircle size={14} />
                          </button>
                          <button className="btn-reject" title="Reject">
                            <X size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          );

        default:
          return null;
      }
    };

    return (
      <div className="hospital-management-section">
        <div className="section-header">
          <div className="header-content">
            <h2>Hospital Management</h2>
            <p>Manage hospitals, doctor applications, and affiliation requests</p>
          </div>
          <div className="section-actions">
            <button className="btn-primary">
              <Building2 size={16} />
              Add New Hospital
            </button>
            <button className="btn-outline">
              <Download size={16} />
              Export Data
            </button>
          </div>
        </div>

        {/* Sub-tabs for Hospital Management */}
        <div className="hospital-tabs">
          <button 
            className={`hospital-tab ${hospitalActiveTab === 'doctor-applications' ? 'active' : ''}`}
            onClick={() => setHospitalActiveTab('doctor-applications')}
          >
            <Stethoscope size={16} />
            Doctor Applications
            <span className="tab-badge">{doctorApplications.filter(app => app.status === 'pending').length}</span>
          </button>
          <button 
            className={`hospital-tab ${hospitalActiveTab === 'hospital-applications' ? 'active' : ''}`}
            onClick={() => setHospitalActiveTab('hospital-applications')}
          >
            <Building2 size={16} />
            Hospital Applications
            <span className="tab-badge">{hospitalApplications.filter(app => app.status === 'pending').length}</span>
          </button>
          <button 
            className={`hospital-tab ${hospitalActiveTab === 'hospital-requests' ? 'active' : ''}`}
            onClick={() => setHospitalActiveTab('hospital-requests')}
          >
            <Building2 size={16} />
            Affiliation Requests
            <span className="tab-badge">{hospitalRequests.filter(req => req.status === 'pending').length}</span>
          </button>
          <button 
            className={`hospital-tab ${hospitalActiveTab === 'hospitals' ? 'active' : ''}`}
            onClick={() => setHospitalActiveTab('hospitals')}
          >
            <Hospital size={16} />
            Approved Hospitals
            <span className="tab-badge">48</span>
          </button>
        </div>

        {/* Tab Content */}
        {renderTabContent()}
      </div>
    );
  };

  const renderReportsAnalytics = () => (
    <div className="reports-analytics-section">
      <div className="section-header">
        <div className="header-content">
          <h2>Reports & Analytics</h2>
          <p>Comprehensive insights and data analytics</p>
        </div>
        <div className="section-actions">
          <button className="btn-outline">
            <Calendar size={16} />
            Date Range
          </button>
          <button className="btn-primary">
            <Download size={16} />
            Export Report
          </button>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="analytics-grid">
        <div className="analytics-card">
          <div className="analytics-header">
            <h3>User Growth</h3>
            <div className="chart-legend">
              <div className="legend-item">
                <div className="legend-color primary"></div>
                <span>New Users</span>
              </div>
            </div>
          </div>
          <div className="analytics-chart">
            <div className="chart-placeholder">
              <BarChart size={48} />
              <p>30-day user growth trend</p>
            </div>
          </div>
          <div className="analytics-stats">
            <div className="stat-item">
              <span>This Month</span>
              <strong>+234 users</strong>
            </div>
            <div className="stat-item">
              <span>Growth Rate</span>
              <strong className="positive">+12.5%</strong>
            </div>
          </div>
        </div>

        <div className="analytics-card">
          <div className="analytics-header">
            <h3>Appointment Analytics</h3>
            <div className="chart-legend">
              <div className="legend-item">
                <div className="legend-color success"></div>
                <span>Completed</span>
              </div>
              <div className="legend-item">
                <div className="legend-color warning"></div>
                <span>Pending</span>
              </div>
            </div>
          </div>
          <div className="analytics-chart">
            <div className="chart-placeholder">
              <PieChart size={48} />
              <p>Appointment status distribution</p>
            </div>
          </div>
          <div className="analytics-stats">
            <div className="stat-item">
              <span>Completion Rate</span>
              <strong>94.2%</strong>
            </div>
            <div className="stat-item">
              <span>Total This Month</span>
              <strong>1,245</strong>
            </div>
          </div>
        </div>

        <div className="analytics-card">
          <div className="analytics-header">
            <h3>Revenue Analytics</h3>
            <div className="chart-legend">
              <div className="legend-item">
                <div className="legend-color revenue"></div>
                <span>Revenue</span>
              </div>
            </div>
          </div>
          <div className="analytics-chart">
            <div className="chart-placeholder">
              <TrendingUp size={48} />
              <p>Monthly revenue trend</p>
            </div>
          </div>
          <div className="analytics-stats">
            <div className="stat-item">
              <span>This Month</span>
              <strong>₹12,45,000</strong>
            </div>
            <div className="stat-item">
              <span>Growth</span>
              <strong className="positive">+18.7%</strong>
            </div>
          </div>
        </div>

        <div className="analytics-card">
          <div className="analytics-header">
            <h3>System Performance</h3>
            <div className="chart-legend">
              <div className="legend-item">
                <div className="legend-color info"></div>
                <span>Response Time</span>
              </div>
            </div>
          </div>
          <div className="analytics-chart">
            <div className="chart-placeholder">
              <Activity size={48} />
              <p>Average response time (ms)</p>
            </div>
          </div>
          <div className="analytics-stats">
            <div className="stat-item">
              <span>Avg Response</span>
              <strong>245ms</strong>
            </div>
            <div className="stat-item">
              <span>Uptime</span>
              <strong className="positive">99.9%</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Reports */}
      <div className="detailed-reports">
        <div className="report-section">
          <h3>Top Performing Metrics</h3>
          <div className="metrics-list">
            <div className="metric-item">
              <div className="metric-icon">
                <Star size={20} />
              </div>
              <div className="metric-content">
                <h4>Doctor Rating Average</h4>
                <p>4.8/5.0 rating across all doctors</p>
                <div className="metric-value positive">+0.3 from last month</div>
              </div>
            </div>
            <div className="metric-item">
              <div className="metric-icon">
                <Clock size={20} />
              </div>
              <div className="metric-content">
                <h4>Average Wait Time</h4>
                <p>12 minutes average patient wait time</p>
                <div className="metric-value positive">-3 min improvement</div>
              </div>
            </div>
            <div className="metric-item">
              <div className="metric-icon">
                <CheckCircle size={20} />
              </div>
              <div className="metric-content">
                <h4>Appointment Success Rate</h4>
                <p>96.5% appointments completed successfully</p>
                <div className="metric-value positive">+2.1% improvement</div>
              </div>
            </div>
          </div>
        </div>

        <div className="report-section">
          <h3>Geographic Distribution</h3>
          <div className="geographic-stats">
            <div className="geo-item">
              <span className="geo-location">Mumbai, Maharashtra</span>
              <div className="geo-bar">
                <div className="geo-fill" style={{width: '85%'}}></div>
              </div>
              <span className="geo-percentage">35%</span>
            </div>
            <div className="geo-item">
              <span className="geo-location">Delhi, NCR</span>
              <div className="geo-bar">
                <div className="geo-fill" style={{width: '70%'}}></div>
              </div>
              <span className="geo-percentage">28%</span>
            </div>
            <div className="geo-item">
              <span className="geo-location">Bangalore, Karnataka</span>
              <div className="geo-bar">
                <div className="geo-fill" style={{width: '55%'}}></div>
              </div>
              <span className="geo-percentage">22%</span>
            </div>
            <div className="geo-item">
              <span className="geo-location">Chennai, Tamil Nadu</span>
              <div className="geo-bar">
                <div className="geo-fill" style={{width: '35%'}}></div>
              </div>
              <span className="geo-percentage">15%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderActivityTimeline = () => (
    <div className="activity-timeline-section">
      <div className="section-header">
        <div className="header-content">
          <h2>Activity Timeline</h2>
          <p>Real-time system and user activity monitoring</p>
        </div>
        <div className="section-actions">
          <button className="btn-outline">
            <Filter size={16} />
            Filter
          </button>
          <button className="btn-outline">
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      <div className="timeline-container">
        <div className="timeline-filters">
          <button className="filter-btn active">All Activities</button>
          <button className="filter-btn">User Actions</button>
          <button className="filter-btn">System Events</button>
          <button className="filter-btn">Appointments</button>
          <button className="filter-btn">Security</button>
        </div>

        <div className="timeline-list">
          <div className="timeline-item">
            <div className="timeline-marker user-action"></div>
            <div className="timeline-content">
              <div className="timeline-header">
                <h4>New User Registration</h4>
                <span className="timeline-time">2 minutes ago</span>
              </div>
              <p>Rajesh Kumar registered as a new patient</p>
              <div className="timeline-meta">
                <span className="meta-tag">User: patient_1247</span>
                <span className="meta-tag">IP: 192.168.1.105</span>
              </div>
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-marker appointment"></div>
            <div className="timeline-content">
              <div className="timeline-header">
                <h4>Appointment Completed</h4>
                <span className="timeline-time">15 minutes ago</span>
              </div>
              <p>Dr. Priya Sharma completed consultation with patient Anjali Singh</p>
              <div className="timeline-meta">
                <span className="meta-tag">Appointment ID: APT_1234</span>
                <span className="meta-tag">Duration: 45 min</span>
              </div>
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-marker system-event"></div>
            <div className="timeline-content">
              <div className="timeline-header">
                <h4>Database Backup Completed</h4>
                <span className="timeline-time">1 hour ago</span>
              </div>
              <p>Automated daily backup completed successfully</p>
              <div className="timeline-meta">
                <span className="meta-tag">Size: 2.4 GB</span>
                <span className="meta-tag">Status: Success</span>
              </div>
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-marker security"></div>
            <div className="timeline-content">
              <div className="timeline-header">
                <h4>Failed Login Attempt</h4>
                <span className="timeline-time">2 hours ago</span>
              </div>
              <p>Multiple failed login attempts detected from IP address</p>
              <div className="timeline-meta">
                <span className="meta-tag">IP: 45.123.67.89</span>
                <span className="meta-tag">Attempts: 5</span>
                <span className="meta-tag security">Action: Blocked</span>
              </div>
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-marker user-action"></div>
            <div className="timeline-content">
              <div className="timeline-header">
                <h4>Doctor Profile Updated</h4>
                <span className="timeline-time">3 hours ago</span>
              </div>
              <p>Dr. Arun Verma updated specialization and availability</p>
              <div className="timeline-meta">
                <span className="meta-tag">Doctor ID: dr_456</span>
                <span className="meta-tag">Changes: Specialization, Schedule</span>
              </div>
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-marker appointment"></div>
            <div className="timeline-content">
              <div className="timeline-header">
                <h4>Emergency Appointment Booked</h4>
                <span className="timeline-time">4 hours ago</span>
              </div>
              <p>Emergency consultation scheduled with Dr. Meera Gupta</p>
              <div className="timeline-meta">
                <span className="meta-tag emergency">Priority: Emergency</span>
                <span className="meta-tag">Wait Time: 10 min</span>
              </div>
            </div>
          </div>

          <div className="timeline-item">
            <div className="timeline-marker system-event"></div>
            <div className="timeline-content">
              <div className="timeline-header">
                <h4>Server Performance Alert</h4>
                <span className="timeline-time">6 hours ago</span>
              </div>
              <p>CPU usage exceeded 80% threshold for 5 minutes</p>
              <div className="timeline-meta">
                <span className="meta-tag">Max CPU: 87%</span>
                <span className="meta-tag">Status: Resolved</span>
              </div>
            </div>
          </div>
        </div>

        <div className="timeline-footer">
          <button className="btn-outline">Load More Activities</button>
        </div>
      </div>
    </div>
  );

  const renderSystemMonitoring = () => (
    <div className="system-monitoring-section">
      <div className="section-header">
        <div className="header-content">
          <h2>System Monitoring</h2>
          <p>Real-time system health and performance metrics</p>
        </div>
        <div className="section-actions">
          <div className="monitoring-status">
            <div className="status-indicator operational">
              <div className="status-pulse"></div>
              <span>All Systems Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* System Health Overview */}
      <div className="monitoring-grid">
        <div className="monitoring-card server-health">
          <div className="monitoring-header">
            <div className="monitor-icon">
              <Server size={24} />
            </div>
            <div>
              <h3>Server Health</h3>
              <p className="status-text operational">Operational</p>
            </div>
          </div>
          <div className="health-metrics">
            <div className="metric">
              <span>CPU Usage</span>
              <div className="metric-bar">
                <div className="metric-fill" style={{width: '45%'}}></div>
              </div>
              <span>45%</span>
            </div>
            <div className="metric">
              <span>Memory</span>
              <div className="metric-bar">
                <div className="metric-fill" style={{width: '67%'}}></div>
              </div>
              <span>67%</span>
            </div>
            <div className="metric">
              <span>Disk Usage</span>
              <div className="metric-bar">
                <div className="metric-fill" style={{width: '34%'}}></div>
              </div>
              <span>34%</span>
            </div>
          </div>
        </div>

        <div className="monitoring-card database-health">
          <div className="monitoring-header">
            <div className="monitor-icon">
              <Database size={24} />
            </div>
            <div>
              <h3>Database Health</h3>
              <p className="status-text operational">Operational</p>
            </div>
          </div>
          <div className="health-metrics">
            <div className="metric">
              <span>Connection Pool</span>
              <div className="metric-bar">
                <div className="metric-fill" style={{width: '23%'}}></div>
              </div>
              <span>23/100</span>
            </div>
            <div className="metric">
              <span>Query Performance</span>
              <div className="metric-bar">
                <div className="metric-fill success" style={{width: '15%'}}></div>
              </div>
              <span>245ms avg</span>
            </div>
            <div className="metric">
              <span>Storage</span>
              <div className="metric-bar">
                <div className="metric-fill" style={{width: '58%'}}></div>
              </div>
              <span>2.4 GB</span>
            </div>
          </div>
        </div>

        <div className="monitoring-card network-health">
          <div className="monitoring-header">
            <div className="monitor-icon">
              <Globe size={24} />
            </div>
            <div>
              <h3>Network Status</h3>
              <p className="status-text operational">Optimal</p>
            </div>
          </div>
          <div className="health-metrics">
            <div className="metric">
              <span>Bandwidth In</span>
              <div className="metric-bar">
                <div className="metric-fill success" style={{width: '35%'}}></div>
              </div>
              <span>123.4 Mbps</span>
            </div>
            <div className="metric">
              <span>Bandwidth Out</span>
              <div className="metric-bar">
                <div className="metric-fill success" style={{width: '25%'}}></div>
              </div>
              <span>89.7 Mbps</span>
            </div>
            <div className="metric">
              <span>Latency</span>
              <div className="metric-bar">
                <div className="metric-fill success" style={{width: '12%'}}></div>
              </div>
              <span>12ms</span>
            </div>
          </div>
        </div>

        <div className="monitoring-card security-status">
          <div className="monitoring-header">
            <div className="monitor-icon">
              <Shield size={24} />
            </div>
            <div>
              <h3>Security Status</h3>
              <p className="status-text secure">Secure</p>
            </div>
          </div>
          <div className="security-alerts">
            <div className="alert-item success">
              <CheckCircle size={16} />
              <span>SSL Certificate Valid</span>
            </div>
            <div className="alert-item success">
              <CheckCircle size={16} />
              <span>Firewall Active</span>
            </div>
            <div className="alert-item success">
              <CheckCircle size={16} />
              <span>No Security Threats</span>
            </div>
          </div>
        </div>
      </div>

      {/* Active Sessions */}
      <div className="active-sessions">
        <div className="sessions-header">
          <h3>Active User Sessions</h3>
          <span className="session-count">{performanceMetrics.concurrent_users || 145} active users</span>
        </div>
        <div className="sessions-chart">
          <div className="chart-placeholder">
            <Activity size={48} />
            <p>Real-time user activity</p>
          </div>
        </div>
      </div>

      {/* Error Monitoring */}
      <div className="error-monitoring">
        <h3>Error Monitoring</h3>
        <div className="error-stats">
          <div className="error-stat">
            <div className="error-count">0</div>
            <div className="error-label">Critical Errors</div>
            <div className="error-period">Last 24 hours</div>
          </div>
          <div className="error-stat">
            <div className="error-count">3</div>
            <div className="error-label">Warnings</div>
            <div className="error-period">Last 24 hours</div>
          </div>
          <div className="error-stat">
            <div className="error-count">12</div>
            <div className="error-label">Info Messages</div>
            <div className="error-period">Last 24 hours</div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAuditLogs = () => (
    <div className="audit-logs-section">
      <div className="section-header">
        <div className="header-content">
          <h2>Audit Logs</h2>
          <p>Comprehensive system and user activity audit trail</p>
        </div>
        <div className="section-actions">
          <div className="date-range-picker">
            <Calendar size={16} />
            <span>Last 30 Days</span>
          </div>
          <button className="btn-outline">
            <Filter size={16} />
            Advanced Filters
          </button>
          <button className="btn-primary">
            <Download size={16} />
            Export Logs
          </button>
        </div>
      </div>

      {/* Log Filters */}
      <div className="log-filters">
        <div className="filter-group">
          <label>Log Level:</label>
          <select className="filter-select">
            <option value="all">All Levels</option>
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="error">Error</option>
            <option value="critical">Critical</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Category:</label>
          <select className="filter-select">
            <option value="all">All Categories</option>
            <option value="authentication">Authentication</option>
            <option value="user_management">User Management</option>
            <option value="system">System</option>
            <option value="database">Database</option>
            <option value="security">Security</option>
          </select>
        </div>
        <div className="filter-group">
          <label>User:</label>
          <select className="filter-select">
            <option value="all">All Users</option>
            <option value="admin">Admin Users</option>
            <option value="doctor">Doctors</option>
            <option value="patient">Patients</option>
            <option value="system">System</option>
          </select>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="audit-table-container">
        <div className="table-wrapper">
          <table className="audit-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Level</th>
                <th>Category</th>
                <th>User</th>
                <th>Action</th>
                <th>Details</th>
                <th>IP Address</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>2025-12-28 10:30:25</td>
                <td><span className="log-level info">INFO</span></td>
                <td>Authentication</td>
                <td>admin@healthease.com</td>
                <td>User Login</td>
                <td>Successful login to admin dashboard</td>
                <td>192.168.1.100</td>
                <td><span className="status success">Success</span></td>
              </tr>
              <tr>
                <td>2025-12-28 10:25:12</td>
                <td><span className="log-level warning">WARN</span></td>
                <td>Security</td>
                <td>unknown_user</td>
                <td>Failed Login</td>
                <td>Multiple failed login attempts detected</td>
                <td>45.123.67.89</td>
                <td><span className="status warning">Blocked</span></td>
              </tr>
              <tr>
                <td>2025-12-28 10:20:08</td>
                <td><span className="log-level info">INFO</span></td>
                <td>User Management</td>
                <td>admin@healthease.com</td>
                <td>User Update</td>
                <td>Updated user profile for patient_1234</td>
                <td>192.168.1.100</td>
                <td><span className="status success">Success</span></td>
              </tr>
              <tr>
                <td>2025-12-28 10:15:45</td>
                <td><span className="log-level info">INFO</span></td>
                <td>System</td>
                <td>system</td>
                <td>Database Backup</td>
                <td>Automated backup completed successfully</td>
                <td>localhost</td>
                <td><span className="status success">Success</span></td>
              </tr>
              <tr>
                <td>2025-12-28 10:10:33</td>
                <td><span className="log-level error">ERROR</span></td>
                <td>Database</td>
                <td>api_service</td>
                <td>Database Query</td>
                <td>Query timeout on users table</td>
                <td>192.168.1.50</td>
                <td><span className="status error">Failed</span></td>
              </tr>
              <tr>
                <td>2025-12-28 10:05:21</td>
                <td><span className="log-level info">INFO</span></td>
                <td>User Management</td>
                <td>dr.sharma@hospital.com</td>
                <td>Profile Update</td>
                <td>Doctor updated availability schedule</td>
                <td>192.168.1.75</td>
                <td><span className="status success">Success</span></td>
              </tr>
              <tr>
                <td>2025-12-28 10:00:15</td>
                <td><span className="log-level info">INFO</span></td>
                <td>Authentication</td>
                <td>patient_1245</td>
                <td>User Registration</td>
                <td>New patient account created</td>
                <td>192.168.1.120</td>
                <td><span className="status success">Success</span></td>
              </tr>
              <tr>
                <td>2025-12-28 09:55:42</td>
                <td><span className="log-level warning">WARN</span></td>
                <td>System</td>
                <td>system</td>
                <td>Performance Alert</td>
                <td>High CPU usage detected (85%)</td>
                <td>localhost</td>
                <td><span className="status warning">Resolved</span></td>
              </tr>
              <tr>
                <td>2025-12-28 09:50:18</td>
                <td><span className="log-level info">INFO</span></td>
                <td>User Management</td>
                <td>admin@healthease.com</td>
                <td>User Deactivation</td>
                <td>Deactivated inactive patient account</td>
                <td>192.168.1.100</td>
                <td><span className="status success">Success</span></td>
              </tr>
              <tr>
                <td>2025-12-28 09:45:03</td>
                <td><span className="log-level critical">CRITICAL</span></td>
                <td>Security</td>
                <td>security_monitor</td>
                <td>Security Scan</td>
                <td>Suspicious activity pattern detected</td>
                <td>45.123.67.89</td>
                <td><span className="status error">Investigated</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Summary */}
      <div className="log-summary">
        <div className="summary-stats">
          <div className="summary-stat">
            <h4>Total Logs</h4>
            <p>1,247 entries</p>
          </div>
          <div className="summary-stat">
            <h4>Critical Issues</h4>
            <p className="critical">2 found</p>
          </div>
          <div className="summary-stat">
            <h4>Warnings</h4>
            <p className="warning">15 found</p>
          </div>
          <div className="summary-stat">
            <h4>Success Rate</h4>
            <p className="success">98.3%</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPageContent = () => {
    switch (activePage) {
      case "Dashboard":
        return (
          <div className="dashboard-content">
            {renderDashboardStats()}
            <div className="dashboard-grid">
              <div className="dashboard-section">
                {renderSystemActivity()}
              </div>
            </div>
          </div>
        );
      case "Users":
        return renderUserManagement();
      case "Hospital Management":
        return renderHospitalManagement();
      case "Reports":
        return renderReportsAnalytics();
      case "Activity":
        return renderActivityTimeline();
      case "System":
        return renderSystemMonitoring();
      case "Audit":
        return renderAuditLogs();
      case "Appointments":
        return renderAppointmentManagement();
      case "Notifications":
        return renderNotifications();
      case "Settings":
        return (
          <div className="settings-section">
            <h2>System Settings</h2>
            
            {/* General Settings */}
            <div className="settings-card">
              <div className="settings-header">
                <Settings size={24} className="settings-icon" />
                <h3>General Settings</h3>
              </div>
              <div className="settings-grid">
                <div className="setting-item">
                  <label>System Name</label>
                  <input type="text" defaultValue="HealthEase" className="setting-input" />
                </div>
                <div className="setting-item">
                  <label>Admin Email</label>
                  <input type="email" defaultValue="admin@healthease.com" className="setting-input" />
                </div>
                <div className="setting-item">
                  <label>Time Zone</label>
                  <select className="setting-input">
                    <option value="UTC">UTC</option>
                    <option value="EST">Eastern Time</option>
                    <option value="PST">Pacific Time</option>
                    <option value="IST" selected>Indian Standard Time</option>
                  </select>
                </div>
                <div className="setting-item">
                  <label>Date Format</label>
                  <select className="setting-input">
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="DD/MM/YYYY" selected>DD/MM/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Security Settings */}
            <div className="settings-card">
              <div className="settings-header">
                <Shield size={24} className="settings-icon" />
                <h3>Security Settings</h3>
              </div>
              <div className="settings-grid">
                <div className="setting-item">
                  <label className="toggle-label">
                    <input type="checkbox" defaultChecked className="toggle-input" />
                    <span className="toggle-slider"></span>
                    <span>Two-Factor Authentication</span>
                  </label>
                </div>
                <div className="setting-item">
                  <label className="toggle-label">
                    <input type="checkbox" defaultChecked className="toggle-input" />
                    <span className="toggle-slider"></span>
                    <span>Email Verification Required</span>
                  </label>
                </div>
                <div className="setting-item">
                  <label className="toggle-label">
                    <input type="checkbox" className="toggle-input" />
                    <span className="toggle-slider"></span>
                    <span>IP Whitelisting</span>
                  </label>
                </div>
                <div className="setting-item">
                  <label>Session Timeout (minutes)</label>
                  <input type="number" defaultValue="30" className="setting-input" min="5" max="120" />
                </div>
                <div className="setting-item">
                  <label>Maximum Login Attempts</label>
                  <input type="number" defaultValue="5" className="setting-input" min="3" max="10" />
                </div>
                <div className="setting-item">
                  <label>Password Minimum Length</label>
                  <input type="number" defaultValue="8" className="setting-input" min="6" max="20" />
                </div>
              </div>
            </div>

            {/* Notification Settings */}
            <div className="settings-card">
              <div className="settings-header">
                <Bell size={24} className="settings-icon" />
                <h3>Notification Settings</h3>
              </div>
              <div className="settings-grid">
                <div className="setting-item">
                  <label className="toggle-label">
                    <input type="checkbox" defaultChecked className="toggle-input" />
                    <span className="toggle-slider"></span>
                    <span>Email Notifications</span>
                  </label>
                </div>
                <div className="setting-item">
                  <label className="toggle-label">
                    <input type="checkbox" defaultChecked className="toggle-input" />
                    <span className="toggle-slider"></span>
                    <span>New User Registrations</span>
                  </label>
                </div>
                <div className="setting-item">
                  <label className="toggle-label">
                    <input type="checkbox" defaultChecked className="toggle-input" />
                    <span className="toggle-slider"></span>
                    <span>Appointment Bookings</span>
                  </label>
                </div>
                <div className="setting-item">
                  <label className="toggle-label">
                    <input type="checkbox" defaultChecked className="toggle-input" />
                    <span className="toggle-slider"></span>
                    <span>System Alerts</span>
                  </label>
                </div>
                <div className="setting-item">
                  <label className="toggle-label">
                    <input type="checkbox" className="toggle-input" />
                    <span className="toggle-slider"></span>
                    <span>Daily Reports</span>
                  </label>
                </div>
                <div className="setting-item">
                  <label className="toggle-label">
                    <input type="checkbox" className="toggle-input" />
                    <span className="toggle-slider"></span>
                    <span>Weekly Summary</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Appointment Settings */}
            <div className="settings-card">
              <div className="settings-header">
                <Calendar size={24} className="settings-icon" />
                <h3>Appointment Settings</h3>
              </div>
              <div className="settings-grid">
                <div className="setting-item">
                  <label>Booking Time Slots (minutes)</label>
                  <select className="setting-input">
                    <option value="15">15 minutes</option>
                    <option value="30" selected>30 minutes</option>
                    <option value="45">45 minutes</option>
                    <option value="60">60 minutes</option>
                  </select>
                </div>
                <div className="setting-item">
                  <label>Advance Booking Days</label>
                  <input type="number" defaultValue="30" className="setting-input" min="1" max="90" />
                </div>
                <div className="setting-item">
                  <label>Cancellation Hours Before</label>
                  <input type="number" defaultValue="24" className="setting-input" min="1" max="72" />
                </div>
                <div className="setting-item">
                  <label className="toggle-label">
                    <input type="checkbox" defaultChecked className="toggle-input" />
                    <span className="toggle-slider"></span>
                    <span>Allow Emergency Bookings</span>
                  </label>
                </div>
                <div className="setting-item">
                  <label className="toggle-label">
                    <input type="checkbox" defaultChecked className="toggle-input" />
                    <span className="toggle-slider"></span>
                    <span>Send Appointment Reminders</span>
                  </label>
                </div>
                <div className="setting-item">
                  <label>Reminder Time (hours before)</label>
                  <input type="number" defaultValue="2" className="setting-input" min="1" max="48" />
                </div>
              </div>
            </div>

            {/* Payment Settings */}
            <div className="settings-card">
              <div className="settings-header">
                <DollarSign size={24} className="settings-icon" />
                <h3>Payment Settings</h3>
              </div>
              <div className="settings-grid">
                <div className="setting-item">
                  <label>Currency</label>
                  <select className="setting-input">
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                    <option value="INR" selected>INR - Indian Rupee</option>
                  </select>
                </div>
                <div className="setting-item">
                  <label>Tax Rate (%)</label>
                  <input type="number" defaultValue="18" className="setting-input" min="0" max="30" step="0.1" />
                </div>
                <div className="setting-item">
                  <label>Platform Fee (%)</label>
                  <input type="number" defaultValue="10" className="setting-input" min="0" max="50" step="0.5" />
                </div>
                <div className="setting-item">
                  <label className="toggle-label">
                    <input type="checkbox" defaultChecked className="toggle-input" />
                    <span className="toggle-slider"></span>
                    <span>Online Payments Enabled</span>
                  </label>
                </div>
                <div className="setting-item">
                  <label className="toggle-label">
                    <input type="checkbox" defaultChecked className="toggle-input" />
                    <span className="toggle-slider"></span>
                    <span>Refunds Enabled</span>
                  </label>
                </div>
                <div className="setting-item">
                  <label>Refund Window (days)</label>
                  <input type="number" defaultValue="7" className="setting-input" min="1" max="30" />
                </div>
              </div>
            </div>

            {/* Backup & Maintenance */}
            <div className="settings-card">
              <div className="settings-header">
                <Database size={24} className="settings-icon" />
                <h3>Backup & Maintenance</h3>
              </div>
              <div className="settings-grid">
                <div className="setting-item">
                  <label>Auto Backup Frequency</label>
                  <select className="setting-input">
                    <option value="daily" selected>Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                <div className="setting-item">
                  <label>Backup Retention (days)</label>
                  <input type="number" defaultValue="30" className="setting-input" min="7" max="365" />
                </div>
                <div className="setting-item">
                  <label>Maintenance Window</label>
                  <select className="setting-input">
                    <option value="midnight">12:00 AM - 2:00 AM</option>
                    <option value="early-morning" selected>2:00 AM - 4:00 AM</option>
                    <option value="late-night">10:00 PM - 12:00 AM</option>
                  </select>
                </div>
                <div className="setting-item">
                  <label className="toggle-label">
                    <input type="checkbox" defaultChecked className="toggle-input" />
                    <span className="toggle-slider"></span>
                    <span>Auto Database Optimization</span>
                  </label>
                </div>
              </div>
              <div className="settings-actions">
                <button className="btn-action backup">
                  <Download size={16} />
                  Backup Now
                </button>
                <button className="btn-action optimize">
                  <Zap size={16} />
                  Optimize Database
                </button>
              </div>
            </div>

            {/* System Information */}
            <div className="settings-card">
              <div className="settings-header">
                <Info size={24} className="settings-icon" />
                <h3>System Information</h3>
              </div>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">Version</span>
                  <span className="info-value">v2.5.1</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Last Updated</span>
                  <span className="info-value">Dec 10, 2025</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Server Uptime</span>
                  <span className="info-value">99.9%</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Database Size</span>
                  <span className="info-value">2.4 GB</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Total Users</span>
                  <span className="info-value">{systemStats.total_users || 1247}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Active Sessions</span>
                  <span className="info-value">{systemStats.active_sessions || 145}</span>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="settings-footer">
              <button className="btn-save" onClick={() => alert('Settings saved successfully!')}>
                <CheckCircle size={18} />
                Save All Settings
              </button>
              <button className="btn-reset" onClick={() => window.location.reload()}>
                <RefreshCw size={18} />
                Reset to Defaults
              </button>
            </div>
          </div>
        );
      default:
        return renderEnhancedDashboard();
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <DashboardTabs 
        role="admin" 
        activePage={activePage} 
        onPageChange={setActivePage} 
      />
      <div className="admin-content">
        {error && (
          <div className="error-banner">
            <AlertCircle size={16} />
            {error}
          </div>
        )}
        
        <div className="content-body">
          {renderPageContent()}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
