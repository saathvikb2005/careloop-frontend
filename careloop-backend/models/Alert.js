const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  alert_id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  
  // User association
  user_id: {
    type: String,
    required: true,
    index: true
  },
  patient_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Alert details
  alert_type: {
    type: String,
    required: true,
    enum: [
      'vital_abnormal',
      'medication_missed',
      'emergency_activated',
      'fall_detected',
      'panic_button',
      'vitals_not_recorded',
      'heart_rate_high',
      'heart_rate_low',
      'blood_pressure_high',
      'blood_pressure_low',
      'blood_sugar_high',
      'blood_sugar_low',
      'temperature_high',
      'system_notification',
      'caregiver_request',
      'appointment_reminder'
    ]
  },
  
  severity: {
    type: String,
    required: true,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  
  title: {
    type: String,
    required: true,
    maxlength: 100
  },
  
  message: {
    type: String,
    required: true,
    maxlength: 500
  },
  
  description: String,
  
  // Alert status
  status: {
    type: String,
    enum: ['active', 'acknowledged', 'resolved', 'dismissed'],
    default: 'active'
  },
  
  // Vitals data (if applicable)
  vitals_data: {
    heart_rate: Number,
    systolic_pressure: Number,
    diastolic_pressure: Number,
    blood_sugar: Number,
    temperature: Number,
    oxygen_saturation: Number,
    weight: Number,
    recorded_at: Date
  },
  
  // Thresholds that triggered the alert (if applicable)
  thresholds: {
    min_value: Number,
    max_value: Number,
    target_range: {
      min: Number,
      max: Number
    }
  },
  
  // Location data (for emergency alerts)
  location: {
    latitude: Number,
    longitude: Number,
    address: String,
    accuracy: Number,
    timestamp: Date
  },
  
  // Actions taken
  actions_taken: [{
    action: {
      type: String,
      enum: [
        'emergency_services_contacted',
        'caregiver_notified',
        'medication_reminder_sent',
        'doctor_notification_sent',
        'ambulance_dispatched',
        'family_contacted',
        'alert_escalated'
      ]
    },
    taken_by: {
      user_id: String,
      name: String
    },
    taken_at: {
      type: Date,
      default: Date.now
    },
    details: String
  }],
  
  // Notification history
  notifications_sent: [{
    recipient_type: {
      type: String,
      enum: ['patient', 'caregiver', 'doctor', 'emergency_contact']
    },
    recipient_id: String,
    recipient_email: String,
    recipient_phone: String,
    notification_method: {
      type: String,
      enum: ['email', 'sms', 'push', 'in_app', 'phone_call']
    },
    sent_at: {
      type: Date,
      default: Date.now
    },
    delivery_status: {
      type: String,
      enum: ['pending', 'sent', 'delivered', 'failed', 'bounced'],
      default: 'pending'
    },
    error_message: String
  }],
  
  // Related emergency
  emergency_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Emergency'
  },
  
  // Auto-resolution
  auto_resolve_at: Date,
  auto_resolved: {
    type: Boolean,
    default: false
  },
  
  // Acknowledgment details
  acknowledged_by: {
    user_id: String,
    name: String,
    role: String
  },
  acknowledged_at: Date,
  acknowledgment_note: String,
  
  // Resolution details
  resolved_by: {
    user_id: String,
    name: String,
    role: String
  },
  resolved_at: Date,
  resolution_note: String,
  
  // Priority and escalation
  priority: {
    type: Number,
    min: 1,
    max: 10,
    default: 5
  },
  
  escalation_level: {
    type: Number,
    default: 0,
    min: 0,
    max: 3
  },
  
  escalated_at: [Date],
  
  // Metadata
  source: {
    type: String,
    enum: ['fitbit', 'manual_entry', 'system', 'caregiver', 'emergency_button', 'mobile_app'],
    default: 'system'
  },
  
  device_info: {
    device_type: String,
    device_id: String,
    app_version: String
  },
  
  // Tags for categorization
  tags: [String],
  
  // Additional context
  context: {
    user_activity: String,
    time_of_day: String,
    day_of_week: String,
    weather_conditions: String,
    medication_schedule: String
  }
  
}, {
  timestamps: true,
  toJSON: { virtuals: true }
});

// Indexes for better query performance
alertSchema.index({ user_id: 1, created_at: -1 });
alertSchema.index({ alert_type: 1, severity: 1 });
alertSchema.index({ status: 1 });
alertSchema.index({ patient_id: 1, created_at: -1 });
alertSchema.index({ severity: 1, status: 1 });
alertSchema.index({ auto_resolve_at: 1 });
alertSchema.index({ escalation_level: 1, created_at: -1 });

// Virtual for time since alert
alertSchema.virtual('time_since_created').get(function() {
  if (!this.created_at) return null;
  const now = new Date();
  const diffMs = now - this.created_at;
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 60) return `${diffMins} minutes ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hours ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} days ago`;
});

// Virtual for urgency score
alertSchema.virtual('urgency_score').get(function() {
  let score = 0;
  
  // Base score from severity
  const severityScores = { low: 1, medium: 3, high: 7, critical: 10 };
  score += severityScores[this.severity] || 3;
  
  // Add points for escalation
  score += this.escalation_level * 2;
  
  // Add points for time sensitivity
  const hoursSinceCreated = (Date.now() - this.created_at) / (1000 * 60 * 60);
  if (hoursSinceCreated > 4) score += 2;
  if (hoursSinceCreated > 12) score += 3;
  
  // Emergency alerts get maximum urgency
  if (this.alert_type === 'emergency_activated') score = 10;
  
  return Math.min(score, 10);
});

// Pre-save middleware
alertSchema.pre('save', function(next) {
  // Auto-generate alert_id if not provided
  if (!this.alert_id) {
    this.alert_id = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Set auto-resolution time for certain alert types
  if (this.isNew && !this.auto_resolve_at) {
    const autoResolveHours = {
      'vitals_not_recorded': 24,
      'medication_missed': 12,
      'appointment_reminder': 2
    };
    
    const hours = autoResolveHours[this.alert_type];
    if (hours) {
      this.auto_resolve_at = new Date(Date.now() + (hours * 60 * 60 * 1000));
    }
  }
  
  next();
});

// Instance method to acknowledge alert
alertSchema.methods.acknowledge = async function(acknowledgedBy, note) {
  this.status = 'acknowledged';
  this.acknowledged_by = acknowledgedBy;
  this.acknowledged_at = new Date();
  if (note) this.acknowledgment_note = note;
  
  return await this.save();
};

// Instance method to resolve alert
alertSchema.methods.resolve = async function(resolvedBy, note) {
  this.status = 'resolved';
  this.resolved_by = resolvedBy;
  this.resolved_at = new Date();
  if (note) this.resolution_note = note;
  
  return await this.save();
};

// Instance method to escalate alert
alertSchema.methods.escalate = async function() {
  if (this.escalation_level < 3) {
    this.escalation_level += 1;
    this.escalated_at.push(new Date());
    
    // Increase priority with escalation
    if (this.priority < 10) {
      this.priority = Math.min(this.priority + 2, 10);
    }
    
    await this.save();
  }
  
  return this.escalation_level;
};

// Instance method to add notification record
alertSchema.methods.addNotification = async function(notificationData) {
  this.notifications_sent.push({
    ...notificationData,
    sent_at: new Date()
  });
  
  return await this.save();
};

// Static method to find active alerts
alertSchema.statics.findActive = function(userId) {
  return this.find({ 
    user_id: userId, 
    status: { $in: ['active', 'acknowledged'] } 
  }).sort({ created_at: -1 });
};

// Static method to find critical alerts
alertSchema.statics.findCritical = function(userId) {
  return this.find({ 
    user_id: userId, 
    severity: 'critical',
    status: { $in: ['active', 'acknowledged'] }
  }).sort({ created_at: -1 });
};

module.exports = mongoose.model('Alert', alertSchema);