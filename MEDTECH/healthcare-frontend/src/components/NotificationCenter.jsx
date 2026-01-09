import React, { useState, useEffect } from 'react';
import { Bell, X, Check, Info, AlertTriangle, Calendar, Pill, FileText, User } from 'lucide-react';
import './NotificationCenter.css';

const NotificationCenter = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadNotifications();
    requestNotificationPermission();
    setupNotificationListeners();
  }, []);

  useEffect(() => {
    const unread = notifications.filter(n => !n.read).length;
    setUnreadCount(unread);
  }, [notifications]);

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  };

  const setupNotificationListeners = () => {
    // Listen for real-time notifications via WebSocket/Firebase
    // For now, simulate periodic checks
    const interval = setInterval(() => {
      checkForNewNotifications();
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  };

  const loadNotifications = async () => {
    // Mock data - replace with API call
    setNotifications([
      {
        id: 1,
        type: 'appointment',
        title: 'Appointment Reminder',
        message: 'You have an appointment with Dr. Rajesh Kumar tomorrow at 10:00 AM',
        timestamp: new Date(Date.now() - 3600000),
        read: false,
        action: '/appointments'
      },
      {
        id: 2,
        type: 'medication',
        title: 'Medication Reminder',
        message: 'Time to take your Metformin 500mg',
        timestamp: new Date(Date.now() - 7200000),
        read: false,
        action: '/medications'
      },
      {
        id: 3,
        type: 'report',
        title: 'Lab Report Available',
        message: 'Your blood test results are now available',
        timestamp: new Date(Date.now() - 86400000),
        read: true,
        action: '/medical-records'
      },
      {
        id: 4,
        type: 'alert',
        title: 'High Blood Pressure Alert',
        message: 'Your recent BP reading (145/92) is above normal',
        timestamp: new Date(Date.now() - 172800000),
        read: true,
        action: '/vital-signs'
      }
    ]);
  };

  const checkForNewNotifications = async () => {
    // Check for new notifications from localStorage
    try {
      const storedNotifications = localStorage.getItem('systemNotifications');
      if (storedNotifications) {
        const allNotifications = JSON.parse(storedNotifications);
        const lastCheckTime = localStorage.getItem('lastNotificationCheck');
        const lastCheck = lastCheckTime ? new Date(lastCheckTime) : new Date(0);
        
        const newNotifications = allNotifications.filter(n => 
          new Date(n.timestamp) > lastCheck && !n.read
        );
        
        if (newNotifications.length > 0) {
          setNotifications(prev => {
            // Merge new notifications, avoiding duplicates
            const existingIds = new Set(prev.map(n => n.id));
            const uniqueNew = newNotifications.filter(n => !existingIds.has(n.id));
            return [...uniqueNew, ...prev];
          });
          
          // Show browser notification for the latest one
          if (Notification.permission === 'granted' && newNotifications.length > 0) {
            showBrowserNotification(newNotifications[0]);
          }
        }
        
        localStorage.setItem('lastNotificationCheck', new Date().toISOString());
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };

  const showBrowserNotification = (notification) => {
    new Notification(notification.title, {
      body: notification.message,
      icon: '/notification-icon.png',
      badge: '/badge.png',
      vibrate: [200, 100, 200],
      tag: notification.id
    });
  };

  const markAsRead = async (notificationId) => {
    try {
      await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await fetch('/api/notifications/read-all', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      await fetch(`/api/notifications/${notificationId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      setNotifications(prev => prev.filter(n => n.id !== notificationId));
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'appointment':
        return <Calendar size={20} color="#3498db" />;
      case 'medication':
        return <Pill size={20} color="#27ae60" />;
      case 'report':
        return <FileText size={20} color="#9b59b6" />;
      case 'alert':
        return <AlertTriangle size={20} color="#e74c3c" />;
      default:
        return <Info size={20} color="#95a5a6" />;
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'read') return n.read;
    return true;
  });

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const diff = now - new Date(timestamp);
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <>
      {/* Notification Bell Icon */}
      <div className="notification-bell" onClick={() => setIsOpen(!isOpen)}>
        <Bell size={24} />
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount}</span>
        )}
      </div>

      {/* Notification Panel */}
      {isOpen && (
        <div className="notification-panel">
          <div className="notification-header">
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button className="mark-all-read" onClick={markAllAsRead}>
                <Check size={16} />
                Mark all as read
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="notification-filters">
            <button
              className={filter === 'all' ? 'active' : ''}
              onClick={() => setFilter('all')}
            >
              All ({notifications.length})
            </button>
            <button
              className={filter === 'unread' ? 'active' : ''}
              onClick={() => setFilter('unread')}
            >
              Unread ({unreadCount})
            </button>
            <button
              className={filter === 'read' ? 'active' : ''}
              onClick={() => setFilter('read')}
            >
              Read ({notifications.length - unreadCount})
            </button>
          </div>

          {/* Notifications List */}
          <div className="notifications-list">
            {filteredNotifications.length === 0 ? (
              <div className="empty-notifications">
                <Bell size={48} color="#bdc3c7" />
                <p>No notifications</p>
              </div>
            ) : (
              filteredNotifications.map(notification => (
                <div
                  key={notification.id}
                  className={`notification-item ${!notification.read ? 'unread' : ''}`}
                >
                  <div className="notification-icon">
                    {getIcon(notification.type)}
                  </div>

                  <div className="notification-content">
                    <h4>{notification.title}</h4>
                    <p>{notification.message}</p>
                    <span className="notification-time">
                      {formatTimestamp(notification.timestamp)}
                    </span>
                  </div>

                  <div className="notification-actions">
                    {!notification.read && (
                      <button
                        className="action-btn"
                        onClick={() => markAsRead(notification.id)}
                        title="Mark as read"
                      >
                        <Check size={16} />
                      </button>
                    )}
                    <button
                      className="action-btn delete"
                      onClick={() => deleteNotification(notification.id)}
                      title="Delete"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Overlay to close panel */}
      {isOpen && (
        <div className="notification-overlay" onClick={() => setIsOpen(false)} />
      )}
    </>
  );
};

export default NotificationCenter;
