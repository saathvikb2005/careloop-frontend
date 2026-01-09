import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  Upload, 
  CheckCircle,
  Globe,
  Users,
  FileText,
  AlertCircle,
  Camera,
  Navigation,
  XCircle
} from 'lucide-react';
import './HospitalRegister.css';

const HospitalRegister = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [accessDenied, setAccessDenied] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);

  // Check if user is an approved doctor
  useEffect(() => {
    const checkDoctorStatus = () => {
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const doctorApplications = JSON.parse(localStorage.getItem('doctorApplications') || '[]');
      
      // Find if this user has an approved doctor application
      const approvedDoctor = doctorApplications.find(
        app => app.email === currentUser.email && app.status === 'approved'
      );

      if (!approvedDoctor) {
        setAccessDenied(true);
      }
      
      setCheckingAccess(false);
    };

    checkDoctorStatus();
  }, []);

  // Show loading state while checking
  if (checkingAccess) {
    return (
      <div className="hospital-register">
        <div className="checking-access">
          <div className="spinner"></div>
          <p>Verifying access...</p>
        </div>
      </div>
    );
  }

  // Show access denied message if not an approved doctor
  if (accessDenied) {
    return (
      <div className="hospital-register">
        <div className="access-denied">
          <XCircle size={64} color="#e74c3c" />
          <h2>Access Restricted</h2>
          <p>Hospital registration is only available to approved doctors.</p>
          <div className="access-requirements">
            <h3>Requirements:</h3>
            <ol>
              <li>Register as a doctor through the "Join as Doctor" form</li>
              <li>Submit all required documents and information</li>
              <li>Wait for admin approval (2-3 business days)</li>
              <li>Once approved, you can register hospitals</li>
            </ol>
          </div>
          <div className="access-actions">
            <button onClick={() => navigate('/doctor-register')} className="btn-primary">
              Register as Doctor
            </button>
            <button onClick={() => navigate('/user-dashboard')} className="btn-secondary">
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }
  const [formData, setFormData] = useState({
    // Basic Information
    hospitalName: '',
    email: '',
    phone: '',
    website: '',
    establishedYear: '',
    
    // Location
    address: '',
    city: '',
    state: '',
    pincode: '',
    latitude: '',
    longitude: '',
    
    // Hospital Details
    hospitalType: '', // 'government', 'private', 'trust'
    bedCount: '',
    specialties: [],
    emergencyServices: false,
    ambulanceServices: false,
    
    // Documents
    documents: {
      registration: null,
      license: null,
      accreditation: null,
      photos: []
    },
    
    // Platform Agreement
    platformFeeAgreed: false,
    platformFeePercentage: 10, // Default platform fee
    termsAgreed: false
  });

  const [specialtyOptions] = useState([
    'General Medicine', 'Cardiology', 'Neurology', 'Orthopedics', 
    'Pediatrics', 'Gynecology', 'Surgery', 'Emergency Medicine',
    'Radiology', 'Pathology', 'Anesthesia', 'Dermatology',
    'Psychiatry', 'Oncology', 'Nephrology', 'Gastroenterology'
  ]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSpecialtyToggle = (specialty) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.includes(specialty)
        ? prev.specialties.filter(s => s !== specialty)
        : [...prev.specialties, specialty]
    }));
  };

  const handleFileUpload = (docType, file) => {
    setFormData(prev => ({
      ...prev,
      documents: {
        ...prev.documents,
        [docType]: file
      }
    }));
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            latitude: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString()
          }));
          alert('Location captured successfully!');
        },
        (error) => {
          alert('Unable to get location. Please enter manually.');
        }
      );
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const hospitalApplication = {
        id: Date.now().toString(),
        ...formData,
        status: 'pending',
        createdAt: new Date().toISOString(),
        type: 'hospital_registration'
      };

      const existingApplications = JSON.parse(localStorage.getItem('hospitalApplications') || '[]');
      existingApplications.push(hospitalApplication);
      localStorage.setItem('hospitalApplications', JSON.stringify(existingApplications));

      alert(`Hospital registration submitted successfully! 

Your application is now under review. Our team will:
1. Verify all submitted documents
2. Validate the hospital location
3. Check accreditation and licenses
4. Schedule a physical verification visit

Upon approval:
- Your hospital will be listed in our platform
- Platform fee: ${formData.platformFeePercentage}% per transaction
- You'll receive admin credentials to manage your hospital profile

We will contact you within 5-7 business days with the review status.`);
      
      navigate('/user-dashboard');
    } catch (error) {
      console.error('Failed to submit application:', error);
      alert('Failed to submit application. Please try again.');
    }
  };

  const nextStep = () => setStep(prev => Math.min(prev + 1, 4));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  const renderStep1 = () => (
    <div className="form-step">
      <h3>Basic Hospital Information</h3>
      <div className="form-grid">
        <div className="form-group">
          <label>Hospital Name *</label>
          <input
            type="text"
            name="hospitalName"
            value={formData.hospitalName}
            onChange={handleInputChange}
            placeholder="Enter hospital name"
            required
          />
        </div>
        <div className="form-group">
          <label>Email Address *</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="hospital@example.com"
            required
          />
        </div>
        <div className="form-group">
          <label>Phone Number *</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            placeholder="+91 9876543210"
            required
          />
        </div>
        <div className="form-group">
          <label>Website</label>
          <input
            type="url"
            name="website"
            value={formData.website}
            onChange={handleInputChange}
            placeholder="https://www.hospital.com"
          />
        </div>
        <div className="form-group">
          <label>Hospital Type *</label>
          <select name="hospitalType" value={formData.hospitalType} onChange={handleInputChange} required>
            <option value="">Select type</option>
            <option value="government">Government</option>
            <option value="private">Private</option>
            <option value="trust">Trust/NGO</option>
          </select>
        </div>
        <div className="form-group">
          <label>Established Year</label>
          <input
            type="number"
            name="establishedYear"
            value={formData.establishedYear}
            onChange={handleInputChange}
            placeholder="2000"
            min="1900"
            max={new Date().getFullYear()}
          />
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="form-step">
      <h3>Location & Address</h3>
      <div className="form-grid">
        <div className="form-group full-width">
          <label>Complete Address *</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            placeholder="Enter complete hospital address"
            rows={3}
            required
          />
        </div>
        <div className="form-group">
          <label>City *</label>
          <input
            type="text"
            name="city"
            value={formData.city}
            onChange={handleInputChange}
            placeholder="Enter city"
            required
          />
        </div>
        <div className="form-group">
          <label>State *</label>
          <input
            type="text"
            name="state"
            value={formData.state}
            onChange={handleInputChange}
            placeholder="Enter state"
            required
          />
        </div>
        <div className="form-group">
          <label>Pincode *</label>
          <input
            type="text"
            name="pincode"
            value={formData.pincode}
            onChange={handleInputChange}
            placeholder="123456"
            required
          />
        </div>
      </div>
      
      <div className="location-section">
        <h4>GPS Coordinates (for map integration)</h4>
        <div className="location-grid">
          <div className="form-group">
            <label>Latitude</label>
            <input
              type="number"
              step="any"
              name="latitude"
              value={formData.latitude}
              onChange={handleInputChange}
              placeholder="12.9716"
            />
          </div>
          <div className="form-group">
            <label>Longitude</label>
            <input
              type="number"
              step="any"
              name="longitude"
              value={formData.longitude}
              onChange={handleInputChange}
              placeholder="77.5946"
            />
          </div>
          <div className="location-button">
            <button type="button" onClick={getCurrentLocation} className="btn-location">
              <Navigation size={16} />
              Get Current Location
            </button>
          </div>
        </div>
        <p className="help-text">
          GPS coordinates help patients find your hospital on maps. Click "Get Current Location" 
          if you're filling this form from the hospital premises.
        </p>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="form-step">
      <h3>Hospital Details & Specialties</h3>
      
      <div className="form-grid">
        <div className="form-group">
          <label>Total Bed Capacity *</label>
          <input
            type="number"
            name="bedCount"
            value={formData.bedCount}
            onChange={handleInputChange}
            placeholder="100"
            min="1"
            required
          />
        </div>
        
        <div className="form-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="emergencyServices"
              checked={formData.emergencyServices}
              onChange={handleInputChange}
            />
            <span className="checkbox-custom"></span>
            24/7 Emergency Services
          </label>
        </div>
        
        <div className="form-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="ambulanceServices"
              checked={formData.ambulanceServices}
              onChange={handleInputChange}
            />
            <span className="checkbox-custom"></span>
            Ambulance Services
          </label>
        </div>
      </div>

      <div className="specialties-section">
        <label>Medical Specialties Available *</label>
        <div className="specialties-grid">
          {specialtyOptions.map(specialty => (
            <label key={specialty} className="specialty-checkbox">
              <input
                type="checkbox"
                checked={formData.specialties.includes(specialty)}
                onChange={() => handleSpecialtyToggle(specialty)}
              />
              <span className="specialty-checkmark"></span>
              {specialty}
            </label>
          ))}
        </div>
        <p className="help-text">Select all medical specialties available at your hospital</p>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="form-step">
      <h3>Documents & Platform Agreement</h3>
      
      <div className="documents-section">
        <h4>Required Documents</h4>
        <div className="document-uploads">
          <div className="upload-group">
            <label>Hospital Registration Certificate *</label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => handleFileUpload('registration', e.target.files[0])}
              required
            />
            <p className="file-info">Upload PDF, JPG, or PNG (Max 5MB)</p>
          </div>
          
          <div className="upload-group">
            <label>Medical License *</label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => handleFileUpload('license', e.target.files[0])}
              required
            />
            <p className="file-info">Upload PDF, JPG, or PNG (Max 5MB)</p>
          </div>
          
          <div className="upload-group">
            <label>Accreditation Certificate</label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => handleFileUpload('accreditation', e.target.files[0])}
            />
            <p className="file-info">NABH/JCI or other accreditation (Optional)</p>
          </div>
        </div>
      </div>

      <div className="platform-agreement">
        <h4>Platform Agreement</h4>
        <div className="agreement-box">
          <div className="fee-structure">
            <h5>Platform Fee Structure</h5>
            <p>Platform fee: <strong>{formData.platformFeePercentage}% per transaction</strong></p>
            <p>This includes:</p>
            <ul>
              <li>Hospital listing and visibility</li>
              <li>Online appointment booking system</li>
              <li>Payment processing</li>
              <li>Patient management tools</li>
              <li>Analytics and reporting</li>
              <li>24/7 technical support</li>
            </ul>
          </div>
          
          <div className="verification-process">
            <h5>Verification Process</h5>
            <p>After submission, our team will:</p>
            <ul>
              <li>Review all submitted documents</li>
              <li>Verify hospital location and facilities</li>
              <li>Schedule a physical inspection visit</li>
              <li>Validate medical licenses and accreditation</li>
              <li>Complete background verification</li>
            </ul>
            <p><strong>Processing time: 5-7 business days</strong></p>
          </div>
        </div>
        
        <div className="agreement-checkboxes">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="platformFeeAgreed"
              checked={formData.platformFeeAgreed}
              onChange={handleInputChange}
              required
            />
            <span className="checkbox-custom"></span>
            I agree to the platform fee structure of {formData.platformFeePercentage}%
          </label>
          
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="termsAgreed"
              checked={formData.termsAgreed}
              onChange={handleInputChange}
              required
            />
            <span className="checkbox-custom"></span>
            I agree to the terms and conditions and privacy policy
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div className="hospital-register">
      <div className="register-container">
        <div className="register-header">
          <h1>Hospital Registration</h1>
          <p>Join our platform to connect with patients and grow your hospital</p>
          <div className="step-indicator">
            {[1, 2, 3, 4].map(num => (
              <div key={num} className={`step ${step >= num ? 'active' : ''}`}>
                {step > num ? <CheckCircle size={20} /> : num}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="register-form">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}

          <div className="form-navigation">
            {step > 1 && (
              <button type="button" onClick={prevStep} className="btn-secondary">
                Previous
              </button>
            )}
            {step < 4 ? (
              <button type="button" onClick={nextStep} className="btn-primary">
                Next
              </button>
            ) : (
              <button 
                type="submit" 
                className="btn-primary"
                disabled={!formData.platformFeeAgreed || !formData.termsAgreed}
              >
                <Building2 size={16} />
                Submit Application
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default HospitalRegister;