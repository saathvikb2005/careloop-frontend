// Comprehensive Notification Service
class NotificationService {
  constructor() {
    this.notifications = new Map(); // Store active notifications
    this.subscribers = new Map(); // Store notification subscribers
    this.templates = new Map(); // Store notification templates
    this.settings = new Map(); // Store user notification preferences
    
    // Configuration
    this.config = {
      maxNotifications: 50,
      defaultDuration: 5000,
      retryAttempts: 3,
      retryDelay: 1000
    };

    // Initialize default templates
    this.initializeTemplates();
    
    // Initialize default settings
    this.initializeDefaultSettings();
    
    // Mock notification queue
    this.notificationQueue = [];
    this.isProcessing = false;

    this.listeners = [];
  }

  // Initialize notification templates
  initializeTemplates() {
    const templates = [
      // Authentication Templates
      {
        id: 'login_success',
        title: 'Welcome Back!',
        message: 'You have successfully logged into your HealthEase account.',
        type: 'success',
        channels: ['in-app'],
        priority: 'low'
      },
      {
        id: 'login_failed',
        title: 'Login Failed',
        message: 'Invalid login credentials. Please check your email and password.',
        type: 'error',
        channels: ['in-app'],
        priority: 'medium'
      },
      {
        id: 'account_locked',
        title: 'Account Locked',
        message: 'Your account has been temporarily locked due to multiple failed login attempts.',
        type: 'warning',
        channels: ['in-app', 'email'],
        priority: 'high'
      },
      {
        id: 'password_changed',
        title: 'Password Updated',
        message: 'Your account password has been successfully changed.',
        type: 'success',
        channels: ['in-app', 'email'],
        priority: 'high'
      },
      {
        id: 'mfa_enabled',
        title: 'Two-Factor Authentication Enabled',
        message: 'Your account is now protected with two-factor authentication.',
        type: 'success',
        channels: ['in-app', 'email'],
        priority: 'medium'
      },

      // Appointment Templates
      {
        id: 'appointment_booked',
        title: 'Appointment Confirmed',
        message: 'Your appointment with Dr. {doctorName} on {date} at {time} has been confirmed.',
        type: 'success',
        channels: ['in-app', 'email', 'sms'],
        priority: 'high'
      },
      {
        id: 'appointment_reminder_24h',
        title: 'Appointment Reminder',
        message: 'You have an appointment with Dr. {doctorName} tomorrow at {time}.',
        type: 'info',
        channels: ['in-app', 'sms'],
        priority: 'medium'
      },
      {
        id: 'appointment_reminder_1h',
        title: 'Appointment Starting Soon',
        message: 'Your appointment with Dr. {doctorName} starts in 1 hour.',
        type: 'info',
        channels: ['in-app', 'sms'],
        priority: 'high'
      },
      {
        id: 'appointment_cancelled',
        title: 'Appointment Cancelled',
        message: 'Your appointment with Dr. {doctorName} on {date} has been cancelled.',
        type: 'warning',
        channels: ['in-app', 'email', 'sms'],
        priority: 'high'
      },
      {
        id: 'appointment_rescheduled',
        title: 'Appointment Rescheduled',
        message: 'Your appointment has been rescheduled to {newDate} at {newTime}.',
        type: 'info',
        channels: ['in-app', 'email', 'sms'],
        priority: 'high'
      },

      // Medical Templates
      {
        id: 'prescription_ready',
        title: 'Prescription Ready',
        message: 'Your prescription from Dr. {doctorName} is ready for pickup.',
        type: 'info',
        channels: ['in-app', 'sms'],
        priority: 'medium'
      },
      {
        id: 'test_results_available',
        title: 'Test Results Available',
        message: 'Your test results from {testDate} are now available in your medical records.',
        type: 'info',
        channels: ['in-app', 'email'],
        priority: 'high'
      },
      {
        id: 'medication_refill',
        title: 'Medication Refill Due',
        message: 'Your {medicationName} prescription needs to be refilled soon.',
        type: 'warning',
        channels: ['in-app', 'sms'],
        priority: 'medium'
      },

      // Doctor Templates
      {
        id: 'new_patient_registered',
        title: 'New Patient Registration',
        message: '{patientName} has registered and requested an appointment.',
        type: 'info',
        channels: ['in-app', 'email'],
        priority: 'medium'
      },
      {
        id: 'appointment_request',
        title: 'New Appointment Request',
        message: '{patientName} has requested an appointment for {date} at {time}.',
        type: 'info',
        channels: ['in-app', 'email'],
        priority: 'high'
      },

      // System Templates
      {
        id: 'system_maintenance',
        title: 'Scheduled Maintenance',
        message: 'HealthEase will be undergoing maintenance on {date} from {startTime} to {endTime}.',
        type: 'warning',
        channels: ['in-app', 'email'],
        priority: 'medium'
      },
      {
        id: 'security_alert',
        title: 'Security Alert',
        message: 'Unusual login activity detected on your account. If this wasn\'t you, please contact support.',
        type: 'error',
        channels: ['in-app', 'email', 'sms'],
        priority: 'critical'
      }
    ];

    templates.forEach(template => {
      this.templates.set(template.id, template);
    });
  }

  // Initialize default user settings
  initializeDefaultSettings() {
    const defaultSettings = {
      channels: {
        'in-app': true,
        'email': true,
        'sms': false,
        'push': false
      },
      categories: {
        'authentication': true,
        'appointments': true,
        'medical': true,
        'system': true,
        'marketing': false
      },
      quiet_hours: {
        enabled: false,
        start: '22:00',
        end: '08:00'
      },
      frequency: {
        'immediate': true,
        'daily_digest': false,
        'weekly_digest': false
      }
    };

    // Set default for all users (in production, fetch from database)
    ['1', '2', '3'].forEach(userId => {
      this.settings.set(userId, { ...defaultSettings });
    });
  }

  // Subscribe to notifications
  subscribe(userId, callback) {
    if (!this.subscribers.has(userId)) {
      this.subscribers.set(userId, new Set());
    }
    this.subscribers.get(userId).add(callback);

    // Return unsubscribe function
    return () => {
      const userSubscribers = this.subscribers.get(userId);
      if (userSubscribers) {
        userSubscribers.delete(callback);
        if (userSubscribers.size === 0) {
          this.subscribers.delete(userId);
        }
      }
    };
  }

  // Send notification
  async sendNotification(notificationData) {
    try {
      const {
        templateId,
        userId,
        data = {},
        channels = null,
        priority = null,
        scheduledFor = null
      } = notificationData;

      // Get template
      const template = this.templates.get(templateId);
      if (!template) {
        throw new Error(`Template not found: ${templateId}`);
      }

      // Get user settings
      const userSettings = this.settings.get(userId);
      if (!userSettings) {
        throw new Error(`User settings not found: ${userId}`);
      }

      // Create notification object
      const notification = {
        id: this.generateNotificationId(),
        templateId,
        userId,
        title: this.processTemplate(template.title, data),
        message: this.processTemplate(template.message, data),
        type: template.type,
        priority: priority || template.priority,
        channels: channels || template.channels,
        data,
        createdAt: new Date().toISOString(),
        scheduledFor: scheduledFor || new Date().toISOString(),
        status: 'pending',
        attempts: 0,
        deliveryStatus: {}
      };

      // Check if user wants this type of notification
      if (!this.shouldSendNotification(notification, userSettings)) {
        notification.status = 'filtered';
        return notification;
      }

      // Add to queue
      this.notificationQueue.push(notification);
      
      // Process queue
      this.processNotificationQueue();

      return notification;

    } catch (error) {
      console.error('Send notification error:', error);
      throw error;
    }
  }

  // Process notification template with data
  processTemplate(template, data) {
    let processed = template;
    
    // Replace placeholders with actual data
    Object.entries(data).forEach(([key, value]) => {
      const placeholder = `{${key}}`;
      processed = processed.replace(new RegExp(placeholder, 'g'), value);
    });

    return processed;
  }

  // Check if notification should be sent based on user settings
  shouldSendNotification(notification, userSettings) {
    // Check if in quiet hours
    if (userSettings.quiet_hours.enabled && this.isQuietHours(userSettings.quiet_hours)) {
      // Allow critical notifications during quiet hours
      if (notification.priority !== 'critical') {
        return false;
      }
    }

    // Check category preferences
    const category = this.getNotificationCategory(notification.templateId);
    if (!userSettings.categories[category]) {
      return false;
    }

    return true;
  }

  // Check if current time is in quiet hours
  isQuietHours(quietHours) {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const [startHour, startMin] = quietHours.start.split(':').map(Number);
    const [endHour, endMin] = quietHours.end.split(':').map(Number);
    
    const startTime = startHour * 60 + startMin;
    const endTime = endHour * 60 + endMin;

    // Handle overnight quiet hours
    if (startTime > endTime) {
      return currentTime >= startTime || currentTime <= endTime;
    } else {
      return currentTime >= startTime && currentTime <= endTime;
    }
  }

  // Get notification category from template ID
  getNotificationCategory(templateId) {
    if (templateId.includes('login') || templateId.includes('password') || templateId.includes('mfa')) {
      return 'authentication';
    }
    if (templateId.includes('appointment')) {
      return 'appointments';
    }
    if (templateId.includes('prescription') || templateId.includes('test') || templateId.includes('medication')) {
      return 'medical';
    }
    if (templateId.includes('system') || templateId.includes('maintenance')) {
      return 'system';
    }
    return 'system';
  }

  // Process notification queue
  async processNotificationQueue() {
    if (this.isProcessing) return;
    
    this.isProcessing = true;

    try {
      while (this.notificationQueue.length > 0) {
        const notification = this.notificationQueue.shift();
        
        // Check if scheduled for later
        if (new Date(notification.scheduledFor) > new Date()) {
          // Re-add to queue for later processing
          this.notificationQueue.push(notification);
          continue;
        }

        await this.deliverNotification(notification);
      }
    } catch (error) {
      console.error('Queue processing error:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  // Deliver notification through all channels
  async deliverNotification(notification) {
    try {
      const userSettings = this.settings.get(notification.userId);
      const enabledChannels = notification.channels.filter(channel => 
        userSettings.channels[channel]
      );

      // Deliver through each enabled channel
      for (const channel of enabledChannels) {
        try {
          await this.deliverToChannel(notification, channel);
          notification.deliveryStatus[channel] = {
            status: 'delivered',
            timestamp: new Date().toISOString()
          };
        } catch (error) {
          notification.deliveryStatus[channel] = {
            status: 'failed',
            error: error.message,
            timestamp: new Date().toISOString()
          };
        }
      }

      // Update notification status
      const hasSuccessfulDelivery = Object.values(notification.deliveryStatus)
        .some(status => status.status === 'delivered');
      
      notification.status = hasSuccessfulDelivery ? 'delivered' : 'failed';
      
      // Store notification
      this.notifications.set(notification.id, notification);
      
      // Trim old notifications
      this.trimNotifications(notification.userId);

    } catch (error) {
      notification.status = 'failed';
      notification.error = error.message;
      console.error('Delivery error:', error);
    }
  }

  // Deliver to specific channel
  async deliverToChannel(notification, channel) {
    switch (channel) {
      case 'in-app':
        return this.deliverInApp(notification);
      case 'email':
        return this.deliverEmail(notification);
      case 'sms':
        return this.deliverSMS(notification);
      case 'push':
        return this.deliverPush(notification);
      default:
        throw new Error(`Unknown channel: ${channel}`);
    }
  }

  // Deliver in-app notification
  async deliverInApp(notification) {
    // Notify subscribers
    const userSubscribers = this.subscribers.get(notification.userId);
    if (userSubscribers) {
      userSubscribers.forEach(callback => {
        try {
          callback(notification);
        } catch (error) {
          console.error('Subscriber callback error:', error);
        }
      });
    }

    // Store for later retrieval
    return Promise.resolve();
  }

  // Deliver email notification (mock)
  async deliverEmail(notification) {
    // In production, integrate with SendGrid, AWS SES, etc.
    console.log(`📧 Email sent to user ${notification.userId}:`);
    console.log(`Subject: ${notification.title}`);
    console.log(`Body: ${notification.message}`);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    return Promise.resolve();
  }

  // Deliver SMS notification (mock)
  async deliverSMS(notification) {
    // In production, integrate with Twilio, AWS SNS, etc.
    console.log(`📱 SMS sent to user ${notification.userId}:`);
    console.log(`Message: ${notification.title} - ${notification.message}`);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    return Promise.resolve();
  }

  // Deliver push notification (mock)
  async deliverPush(notification) {
    // In production, integrate with Firebase, Apple Push, etc.
    console.log(`🔔 Push notification sent to user ${notification.userId}:`);
    console.log(`Title: ${notification.title}`);
    console.log(`Body: ${notification.message}`);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 200));
    return Promise.resolve();
  }

  // Get notifications for user
  getNotifications(userId, options = {}) {
    const {
      limit = 20,
      offset = 0,
      unreadOnly = false,
      type = null,
      priority = null
    } = options;

    const userNotifications = Array.from(this.notifications.values())
      .filter(notification => notification.userId === userId)
      .filter(notification => {
        if (unreadOnly && notification.readAt) return false;
        if (type && notification.type !== type) return false;
        if (priority && notification.priority !== priority) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(offset, offset + limit);

    return {
      notifications: userNotifications,
      total: userNotifications.length,
      unread: userNotifications.filter(n => !n.readAt).length
    };
  }

  // Mark notification as read
  markAsRead(notificationId, userId) {
    const notification = this.notifications.get(notificationId);
    if (notification && notification.userId === userId) {
      notification.readAt = new Date().toISOString();
      return true;
    }
    return false;
  }

  // Mark all notifications as read for user
  markAllAsRead(userId) {
    let marked = 0;
    this.notifications.forEach(notification => {
      if (notification.userId === userId && !notification.readAt) {
        notification.readAt = new Date().toISOString();
        marked++;
      }
    });
    return marked;
  }

  // Delete notification
  deleteNotification(notificationId, userId) {
    const notification = this.notifications.get(notificationId);
    if (notification && notification.userId === userId) {
      this.notifications.delete(notificationId);
      return true;
    }
    return false;
  }

  // Update user notification settings
  updateUserSettings(userId, settings) {
    const currentSettings = this.settings.get(userId) || {};
    const updatedSettings = { ...currentSettings, ...settings };
    this.settings.set(userId, updatedSettings);
    return updatedSettings;
  }

  // Get user notification settings
  getUserSettings(userId) {
    return this.settings.get(userId) || null;
  }

  // Trim old notifications to prevent memory issues
  trimNotifications(userId) {
    const userNotifications = Array.from(this.notifications.entries())
      .filter(([_, notification]) => notification.userId === userId)
      .sort(([_, a], [__, b]) => new Date(b.createdAt) - new Date(a.createdAt));

    if (userNotifications.length > this.config.maxNotifications) {
      const toDelete = userNotifications.slice(this.config.maxNotifications);
      toDelete.forEach(([id]) => this.notifications.delete(id));
    }
  }

  // Generate unique notification ID
  generateNotificationId() {
    return `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Bulk send notifications (for system announcements)
  async bulkSendNotification(userIds, notificationData) {
    const results = [];
    
    for (const userId of userIds) {
      try {
        const result = await this.sendNotification({
          ...notificationData,
          userId
        });
        results.push({ userId, success: true, notification: result });
      } catch (error) {
        results.push({ userId, success: false, error: error.message });
      }
    }

    return results;
  }

  // Schedule notification for later
  scheduleNotification(notificationData, scheduledFor) {
    return this.sendNotification({
      ...notificationData,
      scheduledFor: scheduledFor.toISOString()
    });
  }

  // Cancel scheduled notification
  cancelScheduledNotification(notificationId) {
    const notification = this.notifications.get(notificationId);
    if (notification && notification.status === 'pending') {
      notification.status = 'cancelled';
      notification.cancelledAt = new Date().toISOString();
      return true;
    }
    return false;
  }

  // Get notification statistics
  getNotificationStats(userId) {
    const userNotifications = Array.from(this.notifications.values())
      .filter(notification => notification.userId === userId);

    const stats = {
      total: userNotifications.length,
      unread: userNotifications.filter(n => !n.readAt).length,
      byType: {},
      byPriority: {},
      deliveryRate: {}
    };

    // Calculate stats by type and priority
    userNotifications.forEach(notification => {
      stats.byType[notification.type] = (stats.byType[notification.type] || 0) + 1;
      stats.byPriority[notification.priority] = (stats.byPriority[notification.priority] || 0) + 1;
    });

    // Calculate delivery rates by channel
    notification.channels?.forEach(channel => {
      if (!stats.deliveryRate[channel]) {
        stats.deliveryRate[channel] = { delivered: 0, failed: 0 };
      }
      
      const deliveryStatus = notification.deliveryStatus[channel];
      if (deliveryStatus) {
        if (deliveryStatus.status === 'delivered') {
          stats.deliveryRate[channel].delivered++;
        } else {
          stats.deliveryRate[channel].failed++;
        }
      }
    });

    return stats;
  }

  // Test notification delivery
  async testNotification(userId, channel = 'in-app') {
    return this.sendNotification({
      templateId: 'system_maintenance',
      userId,
      channels: [channel],
      data: {
        date: 'Today',
        startTime: '2:00 AM',
        endTime: '4:00 AM'
      }
    });
  }

  // Send appointment reminder
  async sendAppointmentReminder(appointment) {
    const notification = {
      type: 'appointment',
      title: 'Appointment Reminder',
      message: `You have an appointment with ${appointment.doctor.name} tomorrow at ${appointment.time}`,
      timestamp: new Date(),
      action: '/appointments'
    };

    await this.sendNotification(notification);
  }

  // Send medication reminder
  async sendMedicationReminder(medication) {
    const notification = {
      type: 'medication',
      title: 'Medication Reminder',
      message: `Time to take your ${medication.name}`,
      timestamp: new Date(),
      action: '/medications'
    };

    await this.sendNotification(notification);
  }

  // Send health alert
  async sendHealthAlert(alert) {
    const notification = {
      type: 'alert',
      title: alert.title,
      message: alert.message,
      timestamp: new Date(),
      action: alert.action
    };

    await this.sendNotification(notification);

    // For critical alerts, also send email/SMS
    if (alert.critical) {
      await this.sendEmailNotification(alert);
      await this.sendSMSNotification(alert);
    }
  }

  // Send report available notification
  async sendReportNotification(report) {
    const notification = {
      type: 'report',
      title: 'New Report Available',
      message: `Your ${report.type} report is now available`,
      timestamp: new Date(),
      action: '/medical-records'
    };

    await this.sendNotification(notification);
  }

  // Generic send notification
  async sendNotification(notification) {
    try {
      // Save to backend
      const response = await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(notification)
      });

      // Show browser notification if permitted
      if (Notification.permission === 'granted') {
        new Notification(notification.title, {
          body: notification.message,
          icon: '/notification-icon.png'
        });
      }

      // Notify listeners
      this.notifyListeners(notification);

      return response.json();
    } catch (error) {
      console.error('Failed to send notification:', error);
    }
  }

  // Send email notification
  async sendEmailNotification(notification) {
    try {
      await fetch('/api/notifications/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          to: localStorage.getItem('userEmail'),
          subject: notification.title,
          body: notification.message
        })
      });
    } catch (error) {
      console.error('Failed to send email:', error);
    }
  }

  // Send SMS notification
  async sendSMSNotification(notification) {
    try {
      await fetch('/api/notifications/sms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          to: localStorage.getItem('userPhone'),
          message: `${notification.title}: ${notification.message}`
        })
      });
    } catch (error) {
      console.error('Failed to send SMS:', error);
    }
  }

  // Subscribe to notifications
  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  // Notify all listeners
  notifyListeners(notification) {
    this.listeners.forEach(callback => callback(notification));
  }

  // Schedule notification (for reminders)
  scheduleNotification(notification, scheduledTime) {
    const now = new Date();
    const delay = scheduledTime - now;

    if (delay > 0) {
      setTimeout(() => {
        this.sendNotification(notification);
      }, delay);
    }
  }
}

export const notificationService = new NotificationService();