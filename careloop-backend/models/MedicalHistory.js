const mongoose = require('mongoose');

const medicalHistorySchema = new mongoose.Schema({
  history_id: {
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
  
  // Medical record details
  record_type: {
    type: String,
    required: true,
    enum: [
      'diagnosis',
      'procedure',
      'medication',
      'allergy',
      'immunization',
      'lab_result',
      'vital_signs',
      'appointment',
      'hospitalization',
      'surgery',
      'injury',
      'family_history',
      'lifestyle',
      'screening'
    ]
  },
  
  // Core information
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  
  description: {
    type: String,
    maxlength: 1000
  },
  
  // Medical coding
  icd_10_code: String,
  cpt_code: String,
  snomed_code: String,
  
  // Date information
  date_recorded: {
    type: Date,
    required: true,
    default: Date.now
  },
  
  date_occurred: Date,
  date_resolved: Date,
  
  // Status
  status: {
    type: String,
    enum: ['active', 'inactive', 'resolved', 'chronic', 'acute', 'ongoing'],
    default: 'active'
  },
  
  // Severity/Priority
  severity: {
    type: String,
    enum: ['mild', 'moderate', 'severe', 'critical'],
    default: 'moderate'
  },
  
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  
  // Healthcare provider information
  provider: {
    name: String,
    facility: String,
    specialty: String,
    contact_info: {
      phone: String,
      email: String,
      address: String
    },
    license_number: String
  },
  
  // Specific data based on record type
  diagnosis_info: {
    primary_diagnosis: String,
    secondary_diagnoses: [String],
    differential_diagnoses: [String],
    confirmed: {
      type: Boolean,
      default: false
    },
    diagnostic_tests: [{
      test_name: String,
      result: String,
      date: Date,
      normal_range: String
    }]
  },
  
  medication_info: {
    medication_name: String,
    generic_name: String,
    dosage: String,
    frequency: String,
    route: {
      type: String,
      enum: ['oral', 'injection', 'topical', 'inhalation', 'rectal', 'other']
    },
    start_date: Date,
    end_date: Date,
    prescribing_physician: String,
    pharmacy: String,
    refills_remaining: Number,
    side_effects: [String],
    interactions: [String],
    reasons: [String]
  },
  
  allergy_info: {
    allergen: String,
    allergy_type: {
      type: String,
      enum: ['drug', 'food', 'environmental', 'contact', 'other']
    },
    reaction: String,
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe', 'life_threatening']
    },
    symptoms: [String],
    treatment_required: String,
    date_identified: Date
  },
  
  procedure_info: {
    procedure_name: String,
    procedure_type: String,
    location: String,
    anesthesia_type: String,
    surgeon: String,
    assistant_surgeons: [String],
    complications: [String],
    outcome: String,
    recovery_notes: String
  },
  
  lab_result_info: {
    test_name: String,
    result_value: String,
    result_unit: String,
    reference_range: String,
    abnormal_flag: Boolean,
    lab_facility: String,
    ordered_by: String,
    collection_date: Date,
    result_date: Date
  },
  
  vital_signs_info: {
    heart_rate: Number,
    systolic_pressure: Number,
    diastolic_pressure: Number,
    temperature: Number,
    respiratory_rate: Number,
    oxygen_saturation: Number,
    weight: Number,
    height: Number,
    bmi: Number,
    measurement_method: String,
    measured_by: String
  },
  
  hospitalization_info: {
    admission_date: Date,
    discharge_date: Date,
    hospital: String,
    admission_reason: String,
    discharge_diagnosis: String,
    attending_physician: String,
    room_number: String,
    discharge_instructions: String,
    follow_up_required: Boolean
  },
  
  // Associated files and images
  attachments: [{
    file_name: String,
    file_type: String,
    file_size: Number,
    file_url: String,
    uploaded_at: {
      type: Date,
      default: Date.now
    },
    description: String
  }],
  
  // Related records
  related_records: [{
    record_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MedicalHistory'
    },
    relationship: {
      type: String,
      enum: ['follow_up', 'related', 'caused_by', 'treatment_for', 'complication_of']
    }
  }],
  
  // Privacy and access
  visibility: {
    type: String,
    enum: ['private', 'caregiver', 'doctor', 'emergency'],
    default: 'private'
  },
  
  // Data source
  source: {
    type: String,
    enum: ['patient_entry', 'caregiver_entry', 'doctor_entry', 'hospital_import', 'api_sync', 'manual_import'],
    default: 'patient_entry'
  },
  
  source_reference: String,
  
  // Verification
  verified: {
    type: Boolean,
    default: false
  },
  
  verified_by: {
    user_id: String,
    name: String,
    role: String,
    date: Date
  },
  
  // Notes and comments
  notes: [{
    note: String,
    added_by: {
      user_id: String,
      name: String,
      role: String
    },
    added_at: {
      type: Date,
      default: Date.now
    },
    note_type: {
      type: String,
      enum: ['general', 'update', 'correction', 'follow_up', 'reminder']
    }
  }],
  
  // Reminder settings
  reminders: [{
    reminder_type: {
      type: String,
      enum: ['follow_up', 'medication', 'test', 'appointment']
    },
    reminder_date: Date,
    reminder_message: String,
    completed: {
      type: Boolean,
      default: false
    }
  }],
  
  // Metadata
  created_by: {
    user_id: String,
    name: String,
    role: String
  },
  
  last_updated_by: {
    user_id: String,
    name: String,
    role: String
  },
  
  // Tags for categorization
  tags: [String],
  
  // Emergency relevance
  emergency_relevant: {
    type: Boolean,
    default: false
  },
  
  emergency_notes: String
  
}, {
  timestamps: true,
  toJSON: { virtuals: true }
});

// Indexes for better performance
medicalHistorySchema.index({ user_id: 1, date_recorded: -1 });
medicalHistorySchema.index({ record_type: 1, status: 1 });
medicalHistorySchema.index({ patient_id: 1, date_recorded: -1 });
medicalHistorySchema.index({ 'medication_info.medication_name': 1 });
medicalHistorySchema.index({ 'diagnosis_info.primary_diagnosis': 1 });
medicalHistorySchema.index({ status: 1, priority: 1 });
medicalHistorySchema.index({ emergency_relevant: 1 });

// Virtual for record age
medicalHistorySchema.virtual('record_age_days').get(function() {
  if (!this.date_recorded) return 0;
  const now = new Date();
  const diffMs = now - this.date_recorded;
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
});

// Virtual for duration (for conditions with start and end dates)
medicalHistorySchema.virtual('duration_days').get(function() {
  if (!this.date_occurred || !this.date_resolved) return null;
  const diffMs = this.date_resolved - this.date_occurred;
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
});

// Pre-save middleware
medicalHistorySchema.pre('save', function(next) {
  // Auto-generate history_id if not provided
  if (!this.history_id) {
    this.history_id = `hist_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // Calculate BMI for vital signs
  if (this.record_type === 'vital_signs' && this.vital_signs_info) {
    const { weight, height } = this.vital_signs_info;
    if (weight && height) {
      // Convert height to meters if needed and calculate BMI
      const heightInM = height > 10 ? height / 100 : height; // Assume cm if > 10
      this.vital_signs_info.bmi = parseFloat((weight / (heightInM * heightInM)).toFixed(1));
    }
  }
  
  next();
});

// Instance method to add note
medicalHistorySchema.methods.addNote = async function(note, addedBy, noteType = 'general') {
  this.notes.push({
    note,
    added_by: addedBy,
    note_type: noteType
  });
  
  return await this.save();
};

// Instance method to verify record
medicalHistorySchema.methods.verify = async function(verifiedBy) {
  this.verified = true;
  this.verified_by = {
    ...verifiedBy,
    date: new Date()
  };
  
  return await this.save();
};

// Instance method to add reminder
medicalHistorySchema.methods.addReminder = async function(reminderType, reminderDate, message) {
  this.reminders.push({
    reminder_type: reminderType,
    reminder_date: reminderDate,
    reminder_message: message
  });
  
  return await this.save();
};

// Static method to find by record type
medicalHistorySchema.statics.findByType = function(userId, recordType) {
  return this.find({ 
    user_id: userId, 
    record_type: recordType 
  }).sort({ date_recorded: -1 });
};

// Static method to find active conditions
medicalHistorySchema.statics.findActiveConditions = function(userId) {
  return this.find({ 
    user_id: userId, 
    record_type: { $in: ['diagnosis', 'condition'] },
    status: { $in: ['active', 'chronic', 'ongoing'] }
  }).sort({ date_recorded: -1 });
};

// Static method to find current medications
medicalHistorySchema.statics.findCurrentMedications = function(userId) {
  return this.find({ 
    user_id: userId, 
    record_type: 'medication',
    status: 'active',
    $or: [
      { 'medication_info.end_date': { $exists: false } },
      { 'medication_info.end_date': { $gte: new Date() } }
    ]
  }).sort({ 'medication_info.start_date': -1 });
};

// Static method to find emergency relevant records
medicalHistorySchema.statics.findEmergencyRelevant = function(userId) {
  return this.find({ 
    user_id: userId, 
    emergency_relevant: true 
  }).sort({ priority: -1, date_recorded: -1 });
};

module.exports = mongoose.model('MedicalHistory', medicalHistorySchema);