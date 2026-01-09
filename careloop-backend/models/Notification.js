const mongoose = require('mongoose');

/**
 * Notification Schema
 * Manages all notifications for users including alerts, messages, and system notifications
 */
const notificationSchema = new mongoose.Schema({
  // Recipients
  recipient_id: {
    type: String,
    required: true,
    index: true
  },
  recipient_type: {
    type: String,
    enum: ['user', 'role', 'all'],
    default: 'user'
  },
  
  // Notification content
  type: {
    type: String,
    enum: [
      'alert', 'emergency', 'vitals', 'medication', 'appointment',
      'caregiver_invitation', 'patient_request', 'system', 'reminder'
    ],
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  message: {
    type: String,
    required: true,
    maxlength: 1000
  },
  
  // Priority and status
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium',
    index: true
  },
  status: {
    type: String,
    enum: ['unread', 'read', 'dismissed', 'archived'],
    default: 'unread',
    index: true
  },
  
  // Source information
  source: {
    type: {
      type: String,
      enum: ['system', 'user', 'alert', 'emergency', 'caregiver'],
      required: true
    },
    id: String, // Source entity ID
    name: String // Source entity name for display
  },
  
  // Action and navigation
  action: {
    type: {
      type: String,
      enum: ['navigate', 'dismiss', 'acknowledge', 'accept', 'reject', 'none'],
      default: 'none'
    },
    url: String, // Frontend route to navigate to
    data: Object // Additional action data
  },
  
  // Delivery preferences
  delivery: {
    channels: {
      push: { type: Boolean, default: true },
      email: { type: Boolean, default: false },
      sms: { type: Boolean, default: false }
    },
    sent_at: Date,
    delivered_at: Date,
    failed_delivery_attempts: { type: Number, default: 0 }
  },
  
  // Timing
  scheduled_for: Date, // For scheduled notifications
  expires_at: Date, // Auto-dismiss after this time
  read_at: Date,
  dismissed_at: Date,
  
  // Metadata
  metadata: {
    alert_id: String,
    patient_id: String,
    caregiver_id: String,
    emergency_id: String,
    vitals_id: String,
    relationship_id: String
  }
}, {
  timestamps: true
});

// Indexes for performance
notificationSchema.index({ recipient_id: 1, status: 1, createdAt: -1 });
notificationSchema.index({ recipient_id: 1, type: 1, status: 1 });
notificationSchema.index({ priority: 1, status: 1 });
notificationSchema.index({ expires_at: 1 });
notificationSchema.index({ scheduled_for: 1, status: 1 });

/**
 * Static Methods
 */

// Get notifications for a user with filters
notificationSchema.statics.getForUser = function(userId, filters = {}) {
  const query = { 
    recipient_id: userId,
    ...filters
  };
  
  // Auto-filter expired notifications unless explicitly requested
  if (!filters.include_expired) {
    query.$or = [
      { expires_at: { $exists: false } },
      { expires_at: null },
      { expires_at: { $gt: new Date() } }
    ];
  }
  
  return this.find(query).sort({ priority: -1, createdAt: -1 });
};

// Mark notifications as read
notificationSchema.statics.markAsRead = function(userId, notificationIds) {
  const query = { 
    recipient_id: userId,
    _id: { $in: notificationIds },
    status: 'unread'
  };
  
  return this.updateMany(query, {
    status: 'read',
    read_at: new Date()
  });
};

// Get unread count for user
notificationSchema.statics.getUnreadCount = function(userId) {
  return this.countDocuments({ 
    recipient_id: userId, 
    status: 'unread',
    $or: [
      { expires_at: { $exists: false } },
      { expires_at: null },
      { expires_at: { $gt: new Date() } }
    ]
  });
};

// Create alert notification
notificationSchema.statics.createAlertNotification = async function(alert, recipientId) {
  const priorityMap = {
    'low': 'low',
    'medium': 'medium', 
    'high': 'high',
    'critical': 'critical'
  };
  
  return this.create({
    recipient_id: recipientId,
    type: 'alert',
    title: `${alert.alert_type} Alert`,
    message: alert.message || `New ${alert.severity} severity alert detected`,
    priority: priorityMap[alert.severity] || 'medium',
    source: {
      type: 'alert',
      id: alert._id,
      name: alert.alert_type
    },
    action: {
      type: 'navigate',
      url: `/alerts/${alert._id}`,
      data: { alert_id: alert._id }
    },
    metadata: {
      alert_id: alert._id,
      patient_id: alert.patient_id
    },
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
  });
};

// Create emergency notification
notificationSchema.statics.createEmergencyNotification = async function(emergency, recipientId) {
  return this.create({
    recipient_id: recipientId,
    type: 'emergency',
    title: 'Emergency Activated!',
    message: `Emergency situation detected for ${emergency.patient_info?.name || 'patient'}`,
    priority: 'critical',
    source: {
      type: 'emergency',
      id: emergency._id,
      name: 'Emergency System'
    },
    action: {
      type: 'navigate',
      url: `/emergency/${emergency._id}`,
      data: { emergency_id: emergency._id }
    },
    delivery: {
      channels: { push: true, email: true, sms: true }
    },
    metadata: {
      emergency_id: emergency._id,
      patient_id: emergency.patient_id
    },
    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
  });
};

// Create caregiver invitation notification
notificationSchema.statics.createCaregiverInvitation = async function(relationship, patientId) {
  const caregiver = await mongoose.model('User').findOne({ user_id: relationship.caregiver_id });
  
  return this.create({
    recipient_id: patientId,
    type: 'caregiver_invitation',
    title: 'New Caregiver Invitation',
    message: `${caregiver?.first_name || 'Someone'} wants to be your ${relationship.relationship_type}`,
    priority: 'medium',
    source: {
      type: 'caregiver',
      id: relationship.caregiver_id,
      name: `${caregiver?.first_name} ${caregiver?.last_name}`.trim()
    },
    action: {
      type: 'accept',
      url: '/caregivers/invitations',
      data: { 
        invitation_token: relationship.invitation_token,
        relationship_id: relationship._id 
      }
    },
    metadata: {
      relationship_id: relationship._id,
      caregiver_id: relationship.caregiver_id
    },
    expires_at: relationship.invitation_expires
  });
};

/**
 * Instance Methods
 */

// Mark as read
notificationSchema.methods.markAsRead = function() {
  this.status = 'read';
  this.read_at = new Date();
  return this.save();
};

// Mark as dismissed
notificationSchema.methods.dismiss = function() {
  this.status = 'dismissed';
  this.dismissed_at = new Date();
  return this.save();
};

// Check if expired
notificationSchema.virtual('isExpired').get(function() {
  return this.expires_at && this.expires_at < new Date();
});

// Time ago display
notificationSchema.virtual('timeAgo').get(function() {
  const now = new Date();
  const created = this.createdAt;
  const diffMs = now - created;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
});

/**
 * Pre-save Middleware
 */
notificationSchema.pre('save', function() {
  // Set default expiration if not set
  if (!this.expires_at && this.type !== 'emergency') {
    this.expires_at = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days default
  }
  
  // Set delivery timestamp
  if (!this.delivery.sent_at && this.status !== 'unread') {
    this.delivery.sent_at = new Date();
  }
});

module.exports = mongoose.model('Notification', notificationSchema);