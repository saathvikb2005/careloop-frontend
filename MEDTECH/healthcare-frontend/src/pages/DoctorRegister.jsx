import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Stethoscope, Award, Building, Phone, Mail, Upload, CheckCircle, Clock } from 'lucide-react';
import './DoctorRegister.css';

const DoctorRegister = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [hospitals, setHospitals] = useState([]);
  const [availableTimeSlots] = useState([
    '09:00-10:00', '10:00-11:00', '11:00-12:00', '14:00-15:00', '15:00-16:00', '16:00-17:00'
  ]);
  const [boardCertifications] = useState([
    'American Board of Internal Medicine',
    'American Board of Surgery', 
    'American Board of Pediatrics',
    'American Board of Cardiology',
    'American Board of Neurology',
    'American Board of Orthopedic Surgery'
  ]);
  const [languageOptions] = useState([
    'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Chinese', 'Hindi', 'Arabic'
  ]);
  const [insuranceOptions] = useState([
    'Blue Cross Blue Shield', 'Aetna', 'Cigna', 'UnitedHealth', 'Medicare', 'Medicaid'
  ]);
  const [isCapturingLocation, setIsCapturingLocation] = useState(false);
  const [locationError, setLocationError] = useState('');
  
  const [formData, setFormData] = useState({
    // Personal Information
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    
    // Professional Information
    specialization: '',
    licenseNumber: '',
    yearsOfExperience: '',
    qualification: '',
    
    // Practice Information
    practiceType: 'independent', // 'independent', 'hospital', 'both'
    hospitalAffiliation: '',
    hospitalAffiliationRequest: false,
    requestedHospitalId: '',
    clinicName: '',
    clinicAddress: '',
    latitude: '',
    longitude: '',
    consultationFee: '',
    availableTimeSlots: [],
    
    // Additional Professional Info
    boardCertifications: [],
    languagesSpoken: [],
    insuranceAccepted: [],
    
    // Documents
    medicalLicense: null,
    degreeCertificate: null,
    identityProof: null,
    boardCertificationDocs: []
  });

  useEffect(() => {
    // Load hospitals from localStorage
    const savedHospitals = JSON.parse(localStorage.getItem('hospitals') || '[]');
    setHospitals(savedHospitals.filter(h => h.status === 'approved'));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const captureLocation = async () => {
    setIsCapturingLocation(true);
    setLocationError('');
    
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser.');
      setIsCapturingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setFormData(prev => ({
          ...prev,
          latitude: latitude.toString(),
          longitude: longitude.toString()
        }));
        setIsCapturingLocation(false);
        alert(`Location captured successfully!\nLatitude: ${latitude}\nLongitude: ${longitude}`);
      },
      (error) => {
        let errorMessage = 'Unable to retrieve your location.';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied by user.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.';
            break;
        }
        setLocationError(errorMessage);
        setIsCapturingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  const handleMultiSelect = (name, value) => {
    setFormData(prev => {
      const currentArray = prev[name] || [];
      if (currentArray.includes(value)) {
        return {
          ...prev,
          [name]: currentArray.filter(item => item !== value)
        };
      } else {
        return {
          ...prev,
          [name]: [...currentArray, value]
        };
      }
    });
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: files[0]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Create doctor application
      const doctorApplication = {
        id: Date.now().toString(),
        ...formData,
        status: 'pending',
        appliedAt: new Date().toISOString(),
        type: 'doctor_registration'
      };

      // Save to localStorage for now (would be API call in real app)
      const existingApplications = JSON.parse(localStorage.getItem('doctorApplications') || '[]');
      existingApplications.push(doctorApplication);
      localStorage.setItem('doctorApplications', JSON.stringify(existingApplications));

      // If hospital affiliation was requested, create hospital affiliation request
      if (formData.requestedHospitalId && (formData.practiceType === 'hospital' || formData.practiceType === 'both')) {
        const affiliationRequest = {
          id: `affiliation_${Date.now()}`,
          doctorApplicationId: doctorApplication.id,
          hospitalId: formData.requestedHospitalId,
          doctorName: `${formData.firstName} ${formData.lastName}`,
          doctorEmail: formData.email,
          specialization: formData.specialization,
          yearsOfExperience: formData.yearsOfExperience,
          requestedAt: new Date().toISOString(),
          status: 'pending',
          type: 'hospital_affiliation'
        };

        const existingAffiliationRequests = JSON.parse(localStorage.getItem('hospitalAffiliationRequests') || '[]');
        existingAffiliationRequests.push(affiliationRequest);
        localStorage.setItem('hospitalAffiliationRequests', JSON.stringify(existingAffiliationRequests));
      }

      let successMessage = 'Doctor application submitted successfully! We will review your credentials and get back to you within 2-3 business days.';
      
      if (formData.requestedHospitalId) {
        const requestedHospital = hospitals.find(h => h.id === parseInt(formData.requestedHospitalId));
        successMessage += `\\n\\nYour hospital affiliation request has also been sent to ${requestedHospital?.name}. They will review your request separately.`;
      }

      alert(successMessage);
      navigate('/user-dashboard');
    } catch (error) {
      console.error('Failed to submit application:', error);
      alert('Failed to submit application. Please try again.');
    }
  };

  const nextStep = () => {
    if (step < 3) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="doctor-register">
      <div className="register-header">
        <Stethoscope size={48} color="#3498db" />
        <h1>Join as a Healthcare Provider</h1>
        <p>Complete your registration to start helping patients</p>
      </div>

      {/* Progress Steps */}
      <div className="progress-steps">
        <div className={`step ${step >= 1 ? 'active' : ''}`}>
          <div className="step-number">1</div>
          <span>Personal Info</span>
        </div>
        <div className={`step ${step >= 2 ? 'active' : ''}`}>
          <div className="step-number">2</div>
          <span>Professional Details</span>
        </div>
        <div className={`step ${step >= 3 ? 'active' : ''}`}>
          <div className="step-number">3</div>
          <span>Documents</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="register-form">
        {/* Step 1: Personal Information */}
        {step === 1 && (
          <div className="form-step">
            <div className="registration-instructions">
              <div className="instructions-header">
                <UserPlus size={24} color="#3498db" />
                <h3>Welcome to Doctor Registration</h3>
              </div>
              <div className="instructions-content">
                <p><strong>What you'll need to complete registration:</strong></p>
                <ul>
                  <li>✅ Valid medical license number</li>
                  <li>✅ Professional credentials and qualifications</li>
                  <li>✅ Practice location (we'll help capture GPS coordinates)</li>
                  <li>✅ Board certifications and specializations</li>
                  <li>✅ Document uploads (license, degree, ID proof)</li>
                </ul>
                <div className="process-timeline">
                  <p><strong>After Registration Process:</strong></p>
                  <ol>
                    <li>Submit your application with all required documents</li>
                    <li>Admin review and verification (2-3 business days)</li>
                    <li>Account approval and platform access</li>
                    <li>Start accepting patient appointments!</li>
                    <li>🏥 <strong>Bonus:</strong> Once approved, you can register hospitals on our platform</li>
                  </ol>
                </div>
              </div>
            </div>
            
            <h2>Personal Information</h2>
            <div className="form-grid">
              <div className="form-field">
                <label>First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  required
                  value={formData.firstName}
                  onChange={handleChange}
                />
              </div>
              <div className="form-field">
                <label>Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  required
                  value={formData.lastName}
                  onChange={handleChange}
                />
              </div>
              <div className="form-field">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
              <div className="form-field">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
              <div className="form-field">
                <label>Date of Birth *</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  required
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Professional Information */}
        {step === 2 && (
          <div className="form-step">
            <h2>Professional Details & Practice Information</h2>
            
            {/* Professional Credentials */}
            <div className="form-section">
              <h3>Medical Credentials</h3>
              <div className="form-grid">
                <div className="form-field">
                  <label>Specialization *</label>
                  <select name="specialization" required value={formData.specialization} onChange={handleChange}>
                    <option value="">Select Specialization</option>
                    <option value="cardiology">Cardiology</option>
                    <option value="dermatology">Dermatology</option>
                    <option value="neurology">Neurology</option>
                    <option value="orthopedics">Orthopedics</option>
                    <option value="pediatrics">Pediatrics</option>
                    <option value="psychiatry">Psychiatry</option>
                    <option value="radiology">Radiology</option>
                    <option value="emergency">Emergency Medicine</option>
                    <option value="surgery">General Surgery</option>
                    <option value="anesthesiology">Anesthesiology</option>
                    <option value="obstetrics">Obstetrics & Gynecology</option>
                    <option value="oncology">Oncology</option>
                    <option value="gastroenterology">Gastroenterology</option>
                    <option value="pulmonology">Pulmonology</option>
                    <option value="general">General Physician</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Medical License Number *</label>
                  <input
                    type="text"
                    name="licenseNumber"
                    required
                    value={formData.licenseNumber}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-field">
                  <label>Years of Experience *</label>
                  <input
                    type="number"
                    name="yearsOfExperience"
                    required
                    min="0"
                    value={formData.yearsOfExperience}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-field">
                  <label>Highest Qualification *</label>
                  <input
                    type="text"
                    name="qualification"
                    required
                    placeholder="e.g., MBBS, MD, DO"
                    value={formData.qualification}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-field">
                  <label>Consultation Fee (₹) *</label>
                  <input
                    type="number"
                    name="consultationFee"
                    required
                    min="0"
                    placeholder="e.g., 500"
                    value={formData.consultationFee}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Practice Type Selection */}
            <div className="form-section">
              <h3>Practice Information</h3>
              <div className="practice-type-selection">
                <label>Practice Type *</label>
                <div className="radio-group">
                  <label className="radio-option">
                    <input
                      type="radio"
                      name="practiceType"
                      value="independent"
                      checked={formData.practiceType === 'independent'}
                      onChange={handleChange}
                    />
                    <span>Independent Practice</span>
                    <small>I have my own clinic/practice</small>
                  </label>
                  <label className="radio-option">
                    <input
                      type="radio"
                      name="practiceType"
                      value="hospital"
                      checked={formData.practiceType === 'hospital'}
                      onChange={handleChange}
                    />
                    <span>Hospital Affiliated</span>
                    <small>I work at a hospital and want to request affiliation</small>
                  </label>
                  <label className="radio-option">
                    <input
                      type="radio"
                      name="practiceType"
                      value="both"
                      checked={formData.practiceType === 'both'}
                      onChange={handleChange}
                    />
                    <span>Both</span>
                    <small>I have independent practice and hospital affiliation</small>
                  </label>
                </div>
              </div>
            </div>

            {/* Hospital Affiliation Section */}
            {(formData.practiceType === 'hospital' || formData.practiceType === 'both') && (
              <div className="form-section hospital-affiliation-section">
                <h3>Hospital Affiliation Request</h3>
                
                {/* Hospital Registration Instructions */}
                <div className="hospital-info-notice">
                  <div className="notice-header">
                    <Building size={20} color="#16a085" />
                    <strong>Don't see your hospital listed?</strong>
                  </div>
                  <div className="notice-content">
                    <p>If your hospital is not in the list below, it needs to be registered in our platform first.</p>
                    <p><strong>Hospital Registration Process:</strong></p>
                    <ol>
                      <li>Hospital registers through our <a href="/hospital-register" target="_blank">Hospital Registration Form</a></li>
                      <li>Hospital provides location details, documents, and agrees to platform fees (10% default)</li>
                      <li>Our admin team reviews and approves the hospital application</li>
                      <li>Once approved, the hospital appears in this list and is visible to patients</li>
                    </ol>
                    <p>After hospital approval, you can request affiliation to work at that facility.</p>
                  </div>
                </div>
                
                <div className="hospital-selection">
                  <div className="form-field">
                    <label>Select Hospital *</label>
                    <select
                      name="requestedHospitalId"
                      value={formData.requestedHospitalId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Choose a hospital to request affiliation</option>
                      {hospitals.map(hospital => (
                        <option key={hospital.id} value={hospital.id}>
                          {hospital.name} - {hospital.city}, {hospital.state}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  {formData.requestedHospitalId && (
                    <div className="affiliation-notice">
                      <div className="notice-content">
                        <Building size={20} color="#3498db" />
                        <div>
                          <p><strong>Hospital Affiliation Request</strong></p>
                          <p>Your request will be sent to the selected hospital for approval. Once approved, you'll be able to see patients at this facility and patients can book appointments with you there.</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Independent Practice Information */}
            {(formData.practiceType === 'independent' || formData.practiceType === 'both') && (
              <div className="form-section">
                <h3>Independent Practice Details</h3>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Clinic/Practice Name *</label>
                    <input
                      type="text"
                      name="clinicName"
                      required
                      placeholder="e.g., Smith Family Medicine"
                      value={formData.clinicName}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-field full-width">
                    <label>Clinic Address *</label>
                    <textarea
                      name="clinicAddress"
                      required
                      rows="3"
                      placeholder="Full address including street, city, state, zip code"
                      value={formData.clinicAddress}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="location-capture-section">
                    <label>Practice Location (GPS Coordinates)</label>
                    <div className="location-capture">
                      <button
                        type="button"
                        className="location-capture-btn"
                        onClick={captureLocation}
                        disabled={isCapturingLocation}
                      >
                        {isCapturingLocation ? (
                          <><Clock size={16} /> Capturing Location...</>
                        ) : (
                          <><Award size={16} /> Capture Current Location</>
                        )}
                      </button>
                      
                      {(formData.latitude && formData.longitude) && (
                        <div className="location-display">
                          <div className="coordinates">
                            📍 Location: {parseFloat(formData.latitude).toFixed(6)}, {parseFloat(formData.longitude).toFixed(6)}
                            <button 
                              type="button"
                              className="view-map-btn"
                              onClick={() => window.open(`https://maps.google.com/?q=${formData.latitude},${formData.longitude}`, '_blank')}
                            >
                              View on Google Maps
                            </button>
                          </div>
                        </div>
                      )}
                      
                      {locationError && (
                        <div className="location-error">
                          ❌ {locationError}
                        </div>
                      )}
                    </div>
                    <small className="location-help">
                      📍 Capturing your practice location helps patients find you easily and improves search results.
                      Make sure you're at your practice location when capturing coordinates.
                    </small>
                  </div>
                </div>
              </div>
            )}

            {/* Additional Professional Information */}
            <div className="form-section">
              <h3>Additional Information</h3>
              
              <div className="multi-select-section">
                <label>Available Time Slots</label>
                <div className="checkbox-grid">
                  {availableTimeSlots.map(slot => (
                    <label key={slot} className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={formData.availableTimeSlots.includes(slot)}
                        onChange={() => handleMultiSelect('availableTimeSlots', slot)}
                      />
                      <span>{slot}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="multi-select-section">
                <label>Board Certifications</label>
                <div className="checkbox-grid">
                  {boardCertifications.map(cert => (
                    <label key={cert} className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={formData.boardCertifications.includes(cert)}
                        onChange={() => handleMultiSelect('boardCertifications', cert)}
                      />
                      <span>{cert}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="multi-select-section">
                <label>Languages Spoken</label>
                <div className="checkbox-grid">
                  {languageOptions.map(lang => (
                    <label key={lang} className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={formData.languagesSpoken.includes(lang)}
                        onChange={() => handleMultiSelect('languagesSpoken', lang)}
                      />
                      <span>{lang}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="multi-select-section">
                <label>Insurance Accepted</label>
                <div className="checkbox-grid">
                  {insuranceOptions.map(insurance => (
                    <label key={insurance} className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={formData.insuranceAccepted.includes(insurance)}
                        onChange={() => handleMultiSelect('insuranceAccepted', insurance)}
                      />
                      <span>{insurance}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Document Upload */}
        {step === 3 && (
          <div className="form-step">
            <h2>Upload Documents</h2>
            <div className="upload-section">
              <div className="upload-field">
                <label>
                  <Award size={24} />
                  Medical License *
                </label>
                <input
                  type="file"
                  name="medicalLicense"
                  required
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                />
                {formData.medicalLicense && (
                  <span className="file-name">
                    <CheckCircle size={16} color="#27ae60" />
                    {formData.medicalLicense.name}
                  </span>
                )}
              </div>

              <div className="upload-field">
                <label>
                  <Award size={24} />
                  Degree Certificate *
                </label>
                <input
                  type="file"
                  name="degreeCertificate"
                  required
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                />
                {formData.degreeCertificate && (
                  <span className="file-name">
                    <CheckCircle size={16} color="#27ae60" />
                    {formData.degreeCertificate.name}
                  </span>
                )}
              </div>

              <div className="upload-field">
                <label>
                  <Award size={24} />
                  Identity Proof *
                </label>
                <input
                  type="file"
                  name="identityProof"
                  required
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                />
                {formData.identityProof && (
                  <span className="file-name">
                    <CheckCircle size={16} color="#27ae60" />
                    {formData.identityProof.name}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="form-actions">
          {step > 1 && (
            <button type="button" className="btn-secondary" onClick={prevStep}>
              Previous
            </button>
          )}
          {step < 3 ? (
            <button type="button" className="btn-primary" onClick={nextStep}>
              Next
            </button>
          ) : (
            <button type="submit" className="btn-primary">
              <UserPlus size={20} />
              Submit Application
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default DoctorRegister;
