const mongoose = require('mongoose');

const vitalsSchema = new mongoose.Schema({
  vitals_id: {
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
  
  // Measurement timestamp
  recorded_at: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  },
  
  // Vital signs measurements
  heart_rate: {
    value: Number,
    unit: {
      type: String,
      default: 'bpm'
    },
    measured_at: Date
  },
  
  blood_pressure: {
    systolic: Number,
    diastolic: Number,
    unit: {
      type: String,
      default: 'mmHg'
    },
    measured_at: Date
  },
  
  blood_sugar: {
    value: Number,
    unit: {
      type: String,
      enum: ['mg/dL', 'mmol/L'],
      default: 'mg/dL'
    },
    meal_context: {
      type: String,
      enum: ['fasting', 'before_meal', 'after_meal', 'bedtime', 'random'],
      default: 'random'
    },
    measured_at: Date
  },
  
  temperature: {
    value: Number,
    unit: {
      type: String,
      enum: ['celsius', 'fahrenheit'],
      default: 'celsius'
    },
    location: {
      type: String,
      enum: ['oral', 'axillary', 'rectal', 'temporal', 'ear'],
      default: 'oral'
    },
    measured_at: Date
  },
  
  oxygen_saturation: {
    value: Number,
    unit: {
      type: String,
      default: '%'
    },
    measured_at: Date
  },
  
  respiratory_rate: {
    value: Number,
    unit: {
      type: String,
      default: 'breaths/min'
    },
    measured_at: Date
  },
  
  weight: {
    value: Number,
    unit: {
      type: String,
      enum: ['kg', 'lbs'],
      default: 'kg'
    },
    measured_at: Date
  },
  
  height: {
    value: Number,
    unit: {
      type: String,
      enum: ['cm', 'ft/in'],
      default: 'cm'
    },
    measured_at: Date
  },
  
  // Calculated metrics
  bmi: Number,
  pulse_pressure: Number, // systolic - diastolic
  mean_arterial_pressure: Number, // (2*diastolic + systolic) / 3
  
  // Data source and quality
  source: {
    type: String,
    enum: ['fitbit', 'manual_entry', 'apple_health', 'google_fit', 'hospital_device', 'home_device', 'smartwatch', 'blood_pressure_monitor', 'glucose_meter', 'thermometer', 'pulse_oximeter', 'scale'],
    required: true
  },
  
  device_info: {
    device_type: String,
    device_model: String,
    device_id: String,
    app_version: String,
    sync_timestamp: Date,
    battery_level: Number
  },
  
  // Data quality indicators
  accuracy: {
    type: String,
    enum: ['high', 'medium', 'low', 'estimated'],
    default: 'medium'
  },
  
  confidence_score: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.8
  },
  
  // Location context
  location_context: {
    setting: {
      type: String,
      enum: ['home', 'clinic', 'hospital', 'gym', 'work', 'other']
    },
    activity: {
      type: String,
      enum: ['resting', 'post_exercise', 'post_meal', 'stressed', 'sleeping', 'normal_activity']
    }
  },
  
  // Notes and annotations
  notes: String,
  symptoms: [String],
  medication_taken: Boolean,
  
  // Flags and alerts
  flags: {
    abnormal: {
      type: Boolean,
      default: false
    },
    critical: {
      type: Boolean,
      default: false
    },
    requires_attention: {
      type: Boolean,
      default: false
    },
    verified: {
      type: Boolean,
      default: false
    }
  },
  
  // Associated alerts
  generated_alerts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Alert'
  }],
  
  // Reference ranges (patient-specific)
  reference_ranges: {
    heart_rate: { min: Number, max: Number },
    systolic_bp: { min: Number, max: Number },
    diastolic_bp: { min: Number, max: Number },
    blood_sugar: { min: Number, max: Number },
    temperature: { min: Number, max: Number },
    oxygen_saturation: { min: Number, max: Number }
  },
  
  // Trend analysis
  trend_data: {
    compared_to_previous: {
      type: String,
      enum: ['improved', 'stable', 'worsened', 'insufficient_data']
    },
    trend_direction: {
      type: String,
      enum: ['increasing', 'decreasing', 'stable', 'fluctuating']
    },
    variance_from_baseline: Number
  },
  
  // Processing metadata
  processed: {
    type: Boolean,
    default: false
  },
  
  processed_at: Date,
  
  // Sync status for external devices
  sync_status: {
    fitbit: {
      synced: Boolean,
      last_sync: Date,
      sync_error: String
    },
    external_systems: [{
      system_name: String,
      synced: Boolean,
      last_sync: Date,
      sync_error: String
    }]
  },
  
  // Entry metadata
  entered_by: {
    user_id: String,
    name: String,
    role: String,
    entry_method: {
      type: String,
      enum: ['manual', 'automatic', 'imported', 'synced']
    }
  },
  
  // Data validation
  validation: {
    validated: {
      type: Boolean,
      default: false
    },
    validated_by: {
      user_id: String,
      name: String,
      role: String
    },
    validated_at: Date,
    validation_notes: String
  }
  
}, {
  timestamps: true,
  toJSON: { virtuals: true }
});

// Indexes for efficient querying
vitalsSchema.index({ user_id: 1, recorded_at: -1 });
vitalsSchema.index({ patient_id: 1, recorded_at: -1 });
vitalsSchema.index({ source: 1 });
vitalsSchema.index({ 'flags.abnormal': 1 });
vitalsSchema.index({ 'flags.critical': 1 });
vitalsSchema.index({ recorded_at: -1 });
vitalsSchema.index({ 'heart_rate.value': 1 });
vitalsSchema.index({ 'blood_pressure.systolic': 1 });
vitalsSchema.index({ processed: 1 });

// Virtual for full vital signs summary
vitalsSchema.virtual('vital_summary').get(function() {
  const summary = {};
  
  if (this.heart_rate?.value) summary.heart_rate = `${this.heart_rate.value} ${this.heart_rate.unit}`;
  if (this.blood_pressure?.systolic && this.blood_pressure?.diastolic) {
    summary.blood_pressure = `${this.blood_pressure.systolic}/${this.blood_pressure.diastolic} ${this.blood_pressure.unit}`;
  }
  if (this.blood_sugar?.value) summary.blood_sugar = `${this.blood_sugar.value} ${this.blood_sugar.unit}`;
  if (this.temperature?.value) summary.temperature = `${this.temperature.value}°${this.temperature.unit === 'celsius' ? 'C' : 'F'}`;
  if (this.oxygen_saturation?.value) summary.oxygen_saturation = `${this.oxygen_saturation.value}${this.oxygen_saturation.unit}`;
  if (this.weight?.value) summary.weight = `${this.weight.value} ${this.weight.unit}`;
  
  return summary;
});

// Virtual for time since recorded
vitalsSchema.virtual('time_since_recorded').get(function() {
  if (!this.recorded_at) return null;
  const now = new Date();
  const diffMs = now - this.recorded_at;
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 60) return `${diffMins} minutes ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hours ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} days ago`;
});

// Pre-save middleware
vitalsSchema.pre('save', function(next) {
  // Auto-generate vitals_id if not provided
  if (!this.vitals_id) {
    this.vitals_id = `vitals_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Calculate BMI if height and weight are available
  if (this.height?.value && this.weight?.value) {
    const heightInM = this.height.unit === 'cm' ? this.height.value / 100 : this.height.value * 0.3048;
    const weightInKg = this.weight.unit === 'kg' ? this.weight.value : this.weight.value * 0.453592;
    this.bmi = parseFloat((weightInKg / (heightInM * heightInM)).toFixed(1));
  }
  
  // Calculate pulse pressure
  if (this.blood_pressure?.systolic && this.blood_pressure?.diastolic) {
    this.pulse_pressure = this.blood_pressure.systolic - this.blood_pressure.diastolic;
    this.mean_arterial_pressure = Math.round((2 * this.blood_pressure.diastolic + this.blood_pressure.systolic) / 3);
  }
  
  // Set abnormal flags based on standard ranges
  this.setAbnormalFlags();
  
  next();
});

// Instance method to set abnormal flags
vitalsSchema.methods.setAbnormalFlags = function() {
  let hasAbnormal = false;
  let hasCritical = false;
  
  // Heart rate checks
  if (this.heart_rate?.value) {
    if (this.heart_rate.value < 60 || this.heart_rate.value > 100) hasAbnormal = true;
    if (this.heart_rate.value < 40 || this.heart_rate.value > 120) hasCritical = true;
  }
  
  // Blood pressure checks
  if (this.blood_pressure?.systolic || this.blood_pressure?.diastolic) {
    const sys = this.blood_pressure.systolic;
    const dia = this.blood_pressure.diastolic;
    
    if (sys > 140 || dia > 90 || sys < 90 || dia < 60) hasAbnormal = true;
    if (sys > 180 || dia > 120 || sys < 70 || dia < 40) hasCritical = true;
  }
  
  // Blood sugar checks (mg/dL)
  if (this.blood_sugar?.value) {
    const bs = this.blood_sugar.value;
    if (bs < 70 || bs > 180) hasAbnormal = true;
    if (bs < 50 || bs > 300) hasCritical = true;
  }
  
  // Temperature checks (celsius)
  if (this.temperature?.value) {
    const temp = this.temperature.unit === 'fahrenheit' ? 
      (this.temperature.value - 32) * 5/9 : this.temperature.value;
    if (temp < 36 || temp > 37.5) hasAbnormal = true;
    if (temp < 35 || temp > 40) hasCritical = true;
  }
  
  // Oxygen saturation checks
  if (this.oxygen_saturation?.value) {
    if (this.oxygen_saturation.value < 95) hasAbnormal = true;
    if (this.oxygen_saturation.value < 90) hasCritical = true;
  }
  
  this.flags.abnormal = hasAbnormal;
  this.flags.critical = hasCritical;
  this.flags.requires_attention = hasCritical || hasAbnormal;
};

// Instance method to add alert reference
vitalsSchema.methods.addAlert = async function(alertId) {
  if (!this.generated_alerts.includes(alertId)) {
    this.generated_alerts.push(alertId);
    await this.save();
  }
};

// Static method to find latest vitals
vitalsSchema.statics.findLatest = function(userId, limit = 1) {
  return this.find({ user_id: userId })
    .sort({ recorded_at: -1 })
    .limit(limit);
};

// Static method to find vitals by date range
vitalsSchema.statics.findByDateRange = function(userId, startDate, endDate) {
  return this.find({
    user_id: userId,
    recorded_at: {
      $gte: startDate,
      $lte: endDate
    }
  }).sort({ recorded_at: -1 });
};

// Static method to find abnormal vitals
vitalsSchema.statics.findAbnormal = function(userId) {
  return this.find({
    user_id: userId,
    'flags.abnormal': true
  }).sort({ recorded_at: -1 });
};

// Static method to find by source
vitalsSchema.statics.findBySource = function(userId, source) {
  return this.find({
    user_id: userId,
    source: source
  }).sort({ recorded_at: -1 });
};

module.exports = mongoose.model('Vitals', vitalsSchema);