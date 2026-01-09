import React from 'react';
import { 
  Activity, 
  User, 
  Calendar, 
  FileText, 
  Bell, 
  Clock, 
  Stethoscope, 
  Users, 
  Building2, 
  Settings,
  BarChart,
  Shield,
  Database,
  Globe
} from 'lucide-react';
import './DashboardTabs.css';

const DashboardTabs = ({ role, activePage, onPageChange, unreadCount = 0 }) => {
  const getTabsForRole = () => {
    switch (role) {
      case 'user':
        return [
          { name: "Dashboard", icon: Activity },
          { name: "Profile", icon: User },
          { name: "Notifications", icon: Bell, badge: unreadCount }
        ];
      case 'doctor':
        return [
          { name: "Dashboard", icon: Activity },
          { name: "Profile", icon: User },
          { name: "Appointments", icon: Calendar },
          { name: "Patients", icon: Users },
          { name: "Medical Records", icon: FileText },
          { name: "Notifications", icon: Bell, badge: unreadCount },
          { name: "Reminders", icon: Clock },
          { name: "Hospital Info", icon: Building2 }
        ];
      case 'admin':
        return [
          { name: "Dashboard", icon: Activity },
          { name: "Users", icon: Users },
          { name: "Hospital Management", icon: Building2 },
          { name: "Appointments", icon: Calendar },
          { name: "Reports", icon: BarChart },
          { name: "Activity", icon: Clock },
          { name: "System", icon: Database },
          { name: "Audit", icon: Shield },
          { name: "Notifications", icon: Bell },
          { name: "Settings", icon: Settings }
        ];
      default:
        return [];
    }
  };

  const tabs = getTabsForRole();

  if (tabs.length === 0) return null;

  return (
    <div className="dashboard-tabs">
      <div className="tabs-container">
        {tabs.map(({ name, icon: Icon, badge }) => (
          <button
            key={name}
            className={`dashboard-tab ${activePage === name ? 'active' : ''}`}
            onClick={() => onPageChange(name)}
          >
            <Icon size={18} />
            <span>{name}</span>
            {badge > 0 && <span className="tab-badge">{badge}</span>}
          </button>
        ))}
      </div>
    </div>
  );
};

export default DashboardTabs;