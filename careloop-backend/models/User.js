const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  // Basic user information
  user_id: {
    type: String,
    required: true,
    unique: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password_hash: {
    type: String,
    required: true,
    minlength: 6
  },
  
  // Personal information
  first_name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  last_name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  date_of_birth: {
    type: Date,
    required: true
  },
  phone_number: {
    type: String,
    trim: true,
    match: [/^(\+91[\s\-]?)?[6-9]\d{9}$/, 'Please enter a valid Indian mobile number (10 digits starting with 6-9)']
  },
  address: {
    street_address: String,
    area_locality: String,
    city: String,
    state: {
      type: String,
      enum: ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry', 'Andaman and Nicobar Islands']
    },
    pin_code: {
      type: String,
      match: [/^[1-9][0-9]{5}$/, 'Please enter a valid Indian PIN code']
    },
    country: {
      type: String,
      default: 'India'
    }
  },
  
  // Medical information
  blood_type: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'],
    default: 'Unknown'
  },
  height: {
    value: Number,
    unit: {
      type: String,
      enum: ['cm', 'ft/in'],
      default: 'cm'
    }
  },
  weight: {
    value: Number,
    unit: {
      type: String,
      enum: ['kg', 'lbs'],
      default: 'kg'
    }
  },
  
  // Account settings
  role: {
    type: String,
    enum: ['patient', 'caregiver', 'doctor'],
    required: true,
    default: 'patient'
  },
  account_status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'pending_verification'],
    default: 'active'
  },
  email_verified: {
    type: Boolean,
    default: false
  },
  verification_token: String,
  
  // Emergency settings
  emergency_mode: {
    type: Boolean,
    default: false
  },
  emergency_activated_at: Date,
  
  // Medical conditions and allergies
  medical_conditions: [String],
  allergies: [String],
  current_medications: [{
    medication_name: String,
    dosage: String,
    frequency: String,
    prescribing_doctor: String
  }],
  
  // Preferences
  notification_preferences: {
    email_notifications: {
      type: Boolean,
      default: true
    },
    sms_notifications: {
      type: Boolean,
      default: true
    },
    emergency_alerts: {
      type: Boolean,
      default: true
    },
    medication_reminders: {
      type: Boolean,
      default: true
    }
  },
  
  // Connected caregivers/doctors
  caregivers: [{
    caregiver_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    relationship: String,
    access_level: {
      type: String,
      enum: ['basic', 'full'],
      default: 'basic'
    },
    added_at: {
      type: Date,
      default: Date.now
    }
  }],
  
  patients: [{
    patient_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    relationship: String,
    access_level: {
      type: String,
      enum: ['basic', 'full'],
      default: 'basic'
    },
    added_at: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Security
  refresh_tokens: [{
    token: String,
    created_at: {
      type: Date,
      default: Date.now
    },
    expires_at: Date
  }],
  last_login: Date,
  failed_login_attempts: {
    type: Number,
    default: 0
  },
  account_locked_until: Date,
  
  // Fitbit integration
  fitbit_connected: {
    type: Boolean,
    default: false
  },
  fitbit_user_id: String,
  fitbit_access_token: String,
  fitbit_refresh_token: String,
  fitbit_token_expires_at: Date
  
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: function(doc, ret) {
      // Remove sensitive information when converting to JSON
      delete ret.password_hash;
      delete ret.refresh_tokens;
      delete ret.verification_token;
      delete ret.fitbit_access_token;
      delete ret.fitbit_refresh_token;
      delete ret.__v;
      return ret;
    }
  }
});

// Indexes for better performance
userSchema.index({ role: 1 });
userSchema.index({ 'caregivers.caregiver_id': 1 });
userSchema.index({ 'patients.patient_id': 1 });

// Virtual for full name
userSchema.virtual('full_name').get(function() {
  return `${this.first_name} ${this.last_name}`;
});

// Virtual for age
userSchema.virtual('age').get(function() {
  if (!this.date_of_birth) return null;
  const today = new Date();
  const birthDate = new Date(this.date_of_birth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
});

// Pre-save middleware to hash password
userSchema.pre('save', async function() {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password_hash')) return;
  
  try {
    // Hash password with cost of 12
    const salt = await bcrypt.genSalt(12);
    this.password_hash = await bcrypt.hash(this.password_hash, salt);
  } catch (error) {
    throw error;
  }
});

// Instance method to check password
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password_hash);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

// Instance method to generate JWT
userSchema.methods.generateAuthToken = function() {
  const payload = {
    user_id: this.user_id,
    email: this.email,
    role: this.role
  };
  
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

// Instance method to generate refresh token
userSchema.methods.generateRefreshToken = function() {
  const payload = {
    user_id: this.user_id,
    type: 'refresh'
  };
  
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d'
  });
};

// Instance method to add refresh token
userSchema.methods.addRefreshToken = async function(token) {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30); // 30 days
  
  this.refresh_tokens.push({
    token,
    expires_at: expiresAt
  });
  
  // Keep only the last 5 refresh tokens
  if (this.refresh_tokens.length > 5) {
    this.refresh_tokens = this.refresh_tokens.slice(-5);
  }
  
  await this.save();
};

// Instance method to remove refresh token
userSchema.methods.removeRefreshToken = async function(token) {
  this.refresh_tokens = this.refresh_tokens.filter(rt => rt.token !== token);
  await this.save();
};

// Static method to find by email
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() });
};

// Static method to find by user_id
userSchema.statics.findByUserId = function(user_id) {
  return this.findOne({ user_id });
};

module.exports = mongoose.model('User', userSchema);