const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  emergency_id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  
  // User information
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
  
  // Emergency details
  emergency_type: {
    type: String,
    required: true,
    enum: [
      'panic_button',
      'fall_detected',
      'vital_emergency',
      'manual_activation',
      'caregiver_activation',
      'automatic_trigger',
      'medical_emergency',
      'cardiac_event',
      'seizure',
      'accident'
    ]
  },
  
  status: {
    type: String,
    enum: ['active', 'responding', 'resolved', 'false_alarm', 'cancelled'],
    default: 'active'
  },
  
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true
  },
  
  title: {
    type: String,
    required: true,
    maxlength: 100
  },
  
  description: String,
  
  // Location information
  location: {
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    },
    address: String,
    accuracy: Number,
    floor: String,
    room: String,
    landmark: String,
    coordinates_source: {
      type: String,
      enum: ['gps', 'wifi', 'cellular', 'manual', 'device'],
      default: 'gps'
    },
    updated_at: {
      type: Date,
      default: Date.now
    }
  },
  
  // Patient medical info at time of emergency
  patient_info: {
    full_name: String,
    age: Number,
    blood_type: String,
    medical_conditions: [String],
    allergies: [String],
    current_medications: [{
      medication_name: String,
      dosage: String,
      last_taken: Date
    }],
    emergency_contacts: [{
      name: String,
      relationship: String,
      phone: String,
      email: String,
      is_primary: Boolean
    }],
    doctor_info: {
      name: String,
      phone: String,
      hospital: String
    }
  },
  
  // Vitals at time of emergency (if available)
  emergency_vitals: {
    heart_rate: Number,
    systolic_pressure: Number,
    diastolic_pressure: Number,
    blood_sugar: Number,
    temperature: Number,
    oxygen_saturation: Number,
    recorded_at: Date,
    source: {
      type: String,
      enum: ['fitbit', 'manual', 'device', 'estimated']
    }
  },
  
  // Response information
  emergency_services: {
    contacted: {
      type: Boolean,
      default: false
    },
    contact_time: Date,
    contact_method: {
      type: String,
      enum: ['911', 'local_ems', 'hospital_direct', 'security']
    },
    response_time_estimate: String,
    dispatch_number: String,
    responder_info: {
      unit_id: String,
      eta: Date,
      contact_number: String
    }
  },
  
  // Notifications sent
  notifications: [{
    recipient_type: {
      type: String,
      enum: ['emergency_contact', 'caregiver', 'doctor', 'emergency_services', 'family']
    },
    recipient_name: String,
    recipient_phone: String,
    recipient_email: String,
    notification_method: {
      type: String,
      enum: ['phone_call', 'sms', 'email', 'push_notification', 'in_app']
    },
    sent_at: Date,
    delivery_status: {
      type: String,
      enum: ['pending', 'sent', 'delivered', 'failed', 'acknowledged'],
      default: 'pending'
    },
    acknowledged_at: Date,
    response_message: String
  }],
  
  // Timeline of events
  timeline: [{
    timestamp: {
      type: Date,
      default: Date.now
    },
    event: {
      type: String,
      required: true
    },
    details: String,
    performed_by: {
      user_id: String,
      name: String,
      role: String
    },
    system_generated: {
      type: Boolean,
      default: true
    }
  }],
  
  // Device/trigger information
  trigger_device: {
    device_type: {
      type: String,
      enum: ['mobile_app', 'fitbit', 'panic_button', 'wearable', 'home_sensor', 'manual']
    },
    device_id: String,
    battery_level: Number,
    signal_strength: Number,
    last_sync: Date
  },
  
  // Resolution information
  resolution: {
    resolved_by: {
      user_id: String,
      name: String,
      role: String
    },
    resolved_at: Date,
    resolution_type: {
      type: String,
      enum: ['patient_safe', 'false_alarm', 'medical_attention_given', 'hospitalized', 'cancelled', 'system_error']
    },
    resolution_details: String,
    follow_up_required: Boolean,
    follow_up_notes: String
  },
  
  // Analytics and metadata
  response_metrics: {
    time_to_emergency_services: Number, // seconds
    time_to_first_contact: Number, // seconds
    time_to_resolution: Number, // seconds
    total_contacts_made: Number,
    successful_contacts: Number
  },
  
  // Associated alerts
  related_alerts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Alert'
  }],
  
  // Priority and urgency
  priority: {
    type: Number,
    min: 1,
    max: 10,
    default: 9 // Emergencies start with high priority
  },
  
  // System metadata
  created_by: {
    user_id: String,
    name: String,
    role: String,
    trigger_method: String
  },
  
  // Auto-escalation settings
  escalation_rules: {
    auto_escalate_after: {
      type: Number,
      default: 300 // 5 minutes in seconds
    },
    escalation_contacts: [String],
    max_escalation_level: {
      type: Number,
      default: 3
    }
  },
  
  current_escalation_level: {
    type: Number,
    default: 0
  },
  
  // Weather and environmental data (if relevant)
  environmental_data: {
    weather: String,
    temperature: Number,
    time_of_day: String,
    day_of_week: String
  }
  
}, {
  timestamps: true,
  toJSON: { virtuals: true }
});

// Indexes for performance
emergencySchema.index({ user_id: 1, created_at: -1 });
emergencySchema.index({ status: 1 });
emergencySchema.index({ emergency_type: 1, severity: 1 });
emergencySchema.index({ patient_id: 1, created_at: -1 });
emergencySchema.index({ 'location.latitude': 1, 'location.longitude': 1 });

// Virtual for duration
emergencySchema.virtual('duration_minutes').get(function() {
  if (!this.created_at) return 0;
  const endTime = this.resolution?.resolved_at || new Date();
  return Math.floor((endTime - this.created_at) / (1000 * 60));
});

// Virtual for time since creation
emergencySchema.virtual('time_since_created').get(function() {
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
emergencySchema.virtual('urgency_score').get(function() {
  let score = 8; // Base urgency for emergencies
  
  // Add points for severity
  const severityScores = { low: 1, medium: 2, high: 3, critical: 4 };
  score += severityScores[this.severity] || 2;
  
  // Add points for time sensitivity (emergencies become more urgent over time)
  const minutesSinceCreated = (Date.now() - this.created_at) / (1000 * 60);
  if (minutesSinceCreated > 5) score += 1;
  if (minutesSinceCreated > 15) score += 1;
  
  return Math.min(score, 10);
});

// Pre-save middleware
emergencySchema.pre('save', function(next) {
  // Auto-generate emergency_id if not provided
  if (!this.emergency_id) {
    this.emergency_id = `emr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Add initial timeline event for new emergencies
  if (this.isNew) {
    this.timeline.push({
      timestamp: new Date(),
      event: 'Emergency activated',
      details: `Emergency type: ${this.emergency_type}`,
      system_generated: true
    });
  }
  
  next();
});

// Instance method to add timeline event
emergencySchema.methods.addTimelineEvent = async function(event, details, performedBy = null) {
  this.timeline.push({
    timestamp: new Date(),
    event,
    details,
    performed_by: performedBy,
    system_generated: !performedBy
  });
  
  return await this.save();
};

// Instance method to contact emergency services
emergencySchema.methods.contactEmergencyServices = async function(contactMethod = '911', dispatchNumber = null) {
  this.emergency_services.contacted = true;
  this.emergency_services.contact_time = new Date();
  this.emergency_services.contact_method = contactMethod;
  if (dispatchNumber) this.emergency_services.dispatch_number = dispatchNumber;
  
  await this.addTimelineEvent('Emergency services contacted', `Method: ${contactMethod}`);
  
  return await this.save();
};

// Instance method to resolve emergency
emergencySchema.methods.resolve = async function(resolvedBy, resolutionType, details) {
  this.status = 'resolved';
  this.resolution = {
    resolved_by: resolvedBy,
    resolved_at: new Date(),
    resolution_type: resolutionType,
    resolution_details: details
  };
  
  // Calculate response metrics
  const timeDiff = this.resolution.resolved_at - this.created_at;
  this.response_metrics.time_to_resolution = Math.floor(timeDiff / 1000);
  
  await this.addTimelineEvent('Emergency resolved', `Resolution: ${resolutionType}`, resolvedBy);
  
  return await this.save();
};

// Instance method to cancel emergency
emergencySchema.methods.cancel = async function(cancelledBy, reason) {
  this.status = 'cancelled';
  this.resolution = {
    resolved_by: cancelledBy,
    resolved_at: new Date(),
    resolution_type: 'cancelled',
    resolution_details: reason
  };
  
  await this.addTimelineEvent('Emergency cancelled', reason, cancelledBy);
  
  return await this.save();
};

// Instance method to add notification
emergencySchema.methods.addNotification = async function(notificationData) {
  this.notifications.push({
    ...notificationData,
    sent_at: new Date()
  });
  
  return await this.save();
};

// Instance method to escalate emergency
emergencySchema.methods.escalate = async function() {
  if (this.current_escalation_level < this.escalation_rules.max_escalation_level) {
    this.current_escalation_level += 1;
    
    await this.addTimelineEvent('Emergency escalated', `Escalation level: ${this.current_escalation_level}`);
    
    return await this.save();
  }
  
  return this;
};

// Static method to find active emergencies
emergencySchema.statics.findActive = function(userId) {
  return this.find({ 
    user_id: userId, 
    status: { $in: ['active', 'responding'] } 
  }).sort({ created_at: -1 });
};

// Static method to find by location (within radius)
emergencySchema.statics.findByLocation = function(latitude, longitude, radiusKm = 10) {
  return this.find({
    'location.latitude': {
      $gte: latitude - (radiusKm / 111), // Rough conversion to degrees
      $lte: latitude + (radiusKm / 111)
    },
    'location.longitude': {
      $gte: longitude - (radiusKm / (111 * Math.cos(latitude * Math.PI / 180))),
      $lte: longitude + (radiusKm / (111 * Math.cos(latitude * Math.PI / 180)))
    }
  });
};

module.exports = mongoose.model('Emergency', emergencySchema);