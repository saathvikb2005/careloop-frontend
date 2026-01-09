const mongoose = require('mongoose');

/**
 * CaregiverPatient Relationship Schema
 * Manages the many-to-many relationship between caregivers and patients
 */
const caregiverPatientSchema = new mongoose.Schema({
  // Relationship identification
  caregiver_id: {
    type: String,
    required: true,
    ref: 'User'
  },
  patient_id: {
    type: String,
    required: true,
    ref: 'User'
  },
  
  // Relationship details
  relationship_type: {
    type: String,
    enum: ['family', 'professional', 'friend', 'spouse', 'child', 'parent', 'sibling', 'other'],
    required: true
  },
  relationship_description: {
    type: String,
    maxlength: 100,
    trim: true
  },
  
  // Status and permissions
  status: {
    type: String,
    enum: ['pending', 'active', 'inactive', 'blocked'],
    default: 'pending'
  },
  permissions: {
    view_vitals: { type: Boolean, default: true },
    view_medical_history: { type: Boolean, default: false },
    receive_alerts: { type: Boolean, default: true },
    emergency_contact: { type: Boolean, default: false },
    can_invite_doctors: { type: Boolean, default: false }
  },
  
  // Invitation details
  invitation_token: {
    type: String
  },
  invitation_expires: {
    type: Date
  },
  invited_by: {
    type: String,
    ref: 'User'
  },
  invited_at: {
    type: Date,
    default: Date.now
  },
  accepted_at: {
    type: Date
  },
  
  // Priority and preferences
  priority_level: {
    type: String,
    enum: ['primary', 'secondary', 'emergency'],
    default: 'secondary'
  },
  alert_preferences: {
    critical_alerts: { type: Boolean, default: true },
    vitals_alerts: { type: Boolean, default: true },
    medication_alerts: { type: Boolean, default: false },
    appointment_alerts: { type: Boolean, default: false }
  },
  
  // Communication preferences
  notification_methods: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: false },
    push: { type: Boolean, default: true }
  },
  
  // Metadata
  notes: {
    type: String,
    maxlength: 500
  },
  last_interaction: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for performance
caregiverPatientSchema.index({ caregiver_id: 1, status: 1 });
caregiverPatientSchema.index({ patient_id: 1, status: 1 });
caregiverPatientSchema.index({ invitation_token: 1 });
caregiverPatientSchema.index({ invitation_expires: 1 });

// Compound index to prevent duplicate relationships
caregiverPatientSchema.index({ caregiver_id: 1, patient_id: 1 }, { unique: true });

/**
 * Static Methods
 */

// Find all patients for a caregiver
caregiverPatientSchema.statics.findPatientsByCaregiver = function(caregiverId, status = 'active') {
  return this.aggregate([
    {
      $match: { 
        caregiver_id: caregiverId,
        status: status
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: 'patient_id',
        foreignField: 'user_id',
        as: 'patient'
      }
    },
    {
      $unwind: '$patient'
    },
    {
      $project: {
        relationship_type: 1,
        relationship_description: 1,
        status: 1,
        permissions: 1,
        priority_level: 1,
        last_interaction: 1,
        created_at: '$createdAt',
        patient: {
          user_id: '$patient.user_id',
          email: '$patient.email',
          first_name: '$patient.first_name',
          last_name: '$patient.last_name',
          phone_number: '$patient.phone_number',
          date_of_birth: '$patient.date_of_birth',
          emergency_mode: '$patient.emergency_mode',
          account_status: '$patient.account_status',
          last_login: '$patient.last_login',
          address: '$patient.address'
        }
      }
    },
    {
      $sort: { priority_level: 1, last_interaction: -1 }
    }
  ]);
};

// Find all caregivers for a patient
caregiverPatientSchema.statics.findCaregiversByPatient = function(patientId, status = 'active') {
  return this.aggregate([
    {
      $match: { 
        patient_id: patientId,
        status: status
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: 'caregiver_id',
        foreignField: 'user_id',
        as: 'caregiver'
      }
    },
    {
      $unwind: '$caregiver'
    },
    {
      $project: {
        relationship_type: 1,
        relationship_description: 1,
        status: 1,
        permissions: 1,
        priority_level: 1,
        alert_preferences: 1,
        notification_methods: 1,
        last_interaction: 1,
        created_at: '$createdAt',
        caregiver: {
          user_id: '$caregiver.user_id',
          email: '$caregiver.email',
          first_name: '$caregiver.first_name',
          last_name: '$caregiver.last_name',
          phone_number: '$caregiver.phone_number',
          role: '$caregiver.role',
          account_status: '$caregiver.account_status'
        }
      }
    },
    {
      $sort: { priority_level: 1, created_at: 1 }
    }
  ]);
};

// Check if relationship exists
caregiverPatientSchema.statics.relationshipExists = function(caregiverId, patientId) {
  return this.findOne({ 
    caregiver_id: caregiverId, 
    patient_id: patientId 
  });
};

// Generate invitation token
caregiverPatientSchema.statics.generateInvitationToken = function() {
  const crypto = require('crypto');
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Instance Methods
 */

// Accept invitation
caregiverPatientSchema.methods.acceptInvitation = function() {
  this.status = 'active';
  this.accepted_at = new Date();
  this.invitation_token = undefined;
  this.invitation_expires = undefined;
  return this.save();
};

// Update last interaction
caregiverPatientSchema.methods.updateLastInteraction = function() {
  this.last_interaction = new Date();
  return this.save();
};

/**
 * Virtual Properties
 */

// Check if invitation is expired
caregiverPatientSchema.virtual('isInvitationExpired').get(function() {
  if (!this.invitation_expires) return false;
  return this.invitation_expires < new Date();
});

// Get full relationship display name
caregiverPatientSchema.virtual('displayName').get(function() {
  if (this.relationship_description) {
    return `${this.relationship_type} (${this.relationship_description})`;
  }
  return this.relationship_type;
});

/**
 * Pre-save Middleware
 */
caregiverPatientSchema.pre('save', function() {
  // Auto-expire invitations after 7 days if not set
  if (this.status === 'pending' && !this.invitation_expires) {
    this.invitation_expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  }
  
  // Generate invitation token if needed
  if (this.status === 'pending' && !this.invitation_token) {
    this.invitation_token = this.constructor.generateInvitationToken();
  }
});

module.exports = mongoose.model('CaregiverPatient', caregiverPatientSchema);