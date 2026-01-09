import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  CreditCard, 
  User, 
  Phone, 
  Mail, 
  MapPin,
  CheckCircle,
  AlertCircle,
  Star,
  Video,
  Building2,
  MessageSquare,
  Download
} from 'lucide-react';
import jsPDF from 'jspdf';
import './AppointmentBooking.css';

const AppointmentBooking = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get pre-selected appointment data from navigation state
  const preSelectedData = location.state?.appointmentData || {};
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [doctor, setDoctor] = useState(null);
  const [formData, setFormData] = useState({
    // Patient Information
    patient_name: '',
    patient_email: '',
    patient_phone: '',
    patient_age: '',
    gender: '',
    
    // Appointment Details
    consultation_type: preSelectedData.consultation_type || preSelectedData.consultationType || 'video',
    selected_date: preSelectedData.selected_date || preSelectedData.selectedDate || '',
    selected_time: preSelectedData.selected_time || preSelectedData.selectedTime || '',
    selected_hospital: 0,
    
    // Medical Information
    reason_for_visit: '',
    symptoms: '',
    current_medications: '',
    allergies: '',
    previous_visit: false,
    
    // Payment Information
    payment_method: 'card',
    emergency_contact: '',
    
    // Additional Notes
    additional_notes: ''
  });

  const [errors, setErrors] = useState({});
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [lastBookedAppointment, setLastBookedAppointment] = useState(null);

  useEffect(() => {
    // Check if doctor data was passed from DoctorSearch
    if (location.state?.doctor) {
      setDoctor(location.state.doctor);
      setLoading(false);
    } else {
      fetchDoctorDetails();
    }
    
    // Auto-fill patient data if logged in
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    if (userData.email) {
      setFormData(prev => ({
        ...prev,
        patient_name: userData.name || '',
        patient_email: userData.email || '',
        patient_phone: userData.phone || ''
      }));
    }
  }, [doctorId]);

  const fetchDoctorDetails = async () => {
    setLoading(true);
    try {
      // If doctor not in state, fetch by ID
      const mockDoctor = {
        id: doctorId,
        name: "Dr. Sarah Johnson",
        specialty: "Cardiologist",
        rating: 4.8,
        experience: 12,
        photo: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&h=300&fit=crop&crop=face",
        consultation_fee: 1500,
        location: "Bangalore",
        hospitals: [
          {
            hospital_name: "Heart Care Center",
            hospital_address: "Downtown Medical District, Bangalore",
            hospital_phone: "+91 80 1234 5678",
            timings: "Mon-Sat: 9:00 AM - 6:00 PM"
          }
        ]
      };
      
      setDoctor(mockDoctor);
    } catch (error) {
      console.error('Error fetching doctor details:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateStep = (stepNumber) => {
    const newErrors = {};

    if (stepNumber === 1) {
      if (!formData.patient_name.trim()) newErrors.patient_name = 'Name is required';
      if (!formData.patient_email.trim()) newErrors.patient_email = 'Email is required';
      if (!formData.patient_phone.trim()) newErrors.patient_phone = 'Phone is required';
      if (!formData.patient_age) newErrors.patient_age = 'Age is required';
      if (!formData.gender) newErrors.gender = 'Gender is required';
    }

    if (stepNumber === 2) {
      if (!formData.consultation_type) newErrors.consultation_type = 'Consultation type is required';
      if (!formData.selected_date) newErrors.selected_date = 'Date is required';
      if (!formData.selected_time) newErrors.selected_time = 'Time slot is required';
    }

    if (stepNumber === 3) {
      if (!formData.reason_for_visit.trim()) newErrors.reason_for_visit = 'Reason for visit is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1);
      setErrors({});
    }
  };

  const handlePrevious = () => {
    setStep(step - 1);
    setErrors({});
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Generate Google Meet link for video consultations
  const generateMeetLink = () => {
    const meetId = `${Math.random().toString(36).substring(2, 15)}-${Math.random().toString(36).substring(2, 15)}`;
    return `https://meet.google.com/${meetId}`;
  };

  const generatePDFTicket = (appointmentData) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(49, 130, 206);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text('Appointment Ticket', 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.text('Healthcare Management System', 105, 30, { align: 'center' });
    
    // Reset color
    doc.setTextColor(0, 0, 0);
    
    // Ticket Number
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text(`Ticket #: ${appointmentData.appointment_id}`, 20, 55);
    doc.text(`Booking Date: ${new Date().toLocaleDateString('en-IN')}`, 20, 62);
    
    // Doctor Details
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Doctor Information', 20, 75);
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text(`Name: ${doctor.name}`, 25, 85);
    doc.text(`Specialization: ${doctor.specialization || doctor.specialty}`, 25, 92);
    doc.text(`Experience: ${doctor.experience} years`, 25, 99);
    doc.text(`Rating: ${doctor.rating} \u2b50`, 25, 106);
    
    // Hospital/Location Details
    const hospital = doctor.hospitals?.[appointmentData.selected_hospital || 0];
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Location Information', 20, 120);
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    if (hospital) {
      doc.text(`Hospital: ${hospital.hospital_name}`, 25, 130);
      doc.text(`Address: ${hospital.hospital_address}`, 25, 137);
      doc.text(`Phone: ${hospital.hospital_phone}`, 25, 144);
      doc.text(`Timings: ${hospital.timings}`, 25, 151);
    } else {
      doc.text(`Location: ${appointmentData.location || 'Video/Phone Consultation'}`, 25, 130);
    }
    
    // Appointment Details
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Appointment Details', 20, 165);
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text(`Date: ${appointmentData.appointment_date}`, 25, 175);
    doc.text(`Time: ${appointmentData.selected_time}`, 25, 182);
    doc.text(`Type: ${appointmentData.consultation_type}`, 25, 189);
    doc.text(`Status: ${appointmentData.status || 'Pending Confirmation'}`, 25, 196);
    doc.text(`Consultation Fee: \u20b9${appointmentData.appointment_fee}`, 25, 203);
    
    // Add Google Meet link for video consultations
    if (appointmentData.consultation_type === 'video' && appointmentData.meet_link) {
      doc.setFontSize(10);
      doc.setTextColor(49, 130, 206);
      doc.text('Video Consultation Link:', 25, 213);
      doc.setFontSize(9);
      doc.text(appointmentData.meet_link, 25, 220);
      doc.setTextColor(0, 0, 0);
    }
    
    // Patient Details
    const patientY = appointmentData.consultation_type === 'video' && appointmentData.meet_link ? 230 : 210;
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Patient Information', 20, patientY);
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text(`Name: ${appointmentData.patient_name}`, 25, patientY + 10);
    doc.text(`Phone: ${appointmentData.patient_phone}`, 25, patientY + 17);
    doc.text(`Email: ${appointmentData.patient_email}`, 25, patientY + 24);
    
    // Instructions
    const instructionsY = appointmentData.consultation_type === 'video' && appointmentData.meet_link ? 260 : 245;
    doc.setFillColor(240, 240, 240);
    doc.rect(15, instructionsY, 180, 35, 'F');
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('Important Instructions:', 20, instructionsY + 8);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    if (appointmentData.consultation_type === 'video') {
      doc.text('\u2022 Join the video consultation 5 minutes before the scheduled time', 20, instructionsY + 15);
      doc.text('\u2022 Ensure you have a stable internet connection', 20, instructionsY + 21);
      doc.text('\u2022 Keep your medical records ready for discussion', 20, instructionsY + 27);
    } else {
      doc.text('\u2022 Please arrive 15 minutes before your appointment time', 20, instructionsY + 15);
      doc.text('\u2022 Bring this ticket and a valid ID for verification', 20, instructionsY + 21);
      doc.text('\u2022 Carry all relevant medical records and prescriptions', 20, instructionsY + 27);
    }
    
    // Footer
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('This is a computer-generated ticket and does not require a signature.', 105, 285, { align: 'center' });
    
    // Save PDF
    doc.save(`appointment_ticket_${appointmentData.appointment_id}.pdf`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(4)) return;

    setLoading(true);
    try {
      // Mock API call for booking appointment
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Generate Google Meet link for video consultations
      const meetLink = formData.consultation_type === 'video' ? generateMeetLink() : null;
      
      // Save appointment to localStorage (mock)
      const appointmentData = {
        appointment_id: `apt_${Date.now()}`,
        id: `apt_${Date.now()}`,
        doctor_id: doctorId,
        doctor_name: doctor.name,
        doctor_specialty: doctor.specialization || doctor.specialty,
        doctor_image: doctor.photo || doctor.image,
        doctor_rating: doctor.rating,
        ...formData,
        appointment_date: formData.selected_date,
        appointment_time: `${formData.selected_date}T${formData.selected_time}:00Z`,
        appointment_type: formData.consultation_type,
        reason_for_visit: formData.reason_for_visit,
        status: 'pending',
        booked_at: new Date().toISOString(),
        appointment_fee: doctor.consultation_fee || doctor.consultationFees?.[formData.consultation_type] || 1500,
        location: doctor.consultation_modes?.includes('online') && formData.consultation_type === 'video' ? 'Video Call' : doctor.hospitals?.[formData.selected_hospital || 0]?.hospital_name || doctor.location,
        clinic_address: doctor.hospitals?.[formData.selected_hospital || 0]?.hospital_address || doctor.location,
        meet_link: meetLink
      };
      
      const existingAppointments = JSON.parse(localStorage.getItem('appointments') || '[]');
      existingAppointments.push(appointmentData);
      localStorage.setItem('appointments', JSON.stringify(existingAppointments));
      
      // Store appointment data for download button
      setLastBookedAppointment(appointmentData);
      
      // Generate PDF ticket automatically
      generatePDFTicket(appointmentData);
      
      setShowConfirmation(true);
    } catch (error) {
      console.error('Error booking appointment:', error);
      alert('Failed to book appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getConsultationIcon = (type) => {
    switch (type) {
      case 'video': return <Video className="w-5 h-5" />;
      case 'in-person': 
      case 'inPerson': return <Building2 className="w-5 h-5" />;
      case 'phone': return <Phone className="w-5 h-5" />;
      default: return <MessageSquare className="w-5 h-5" />;
    }
  };

  const formatConsultationType = (type) => {
    switch (type) {
      case 'video': return 'Video Consultation';
      case 'in-person':
      case 'inPerson': return 'In-Person Visit';
      case 'phone': return 'Phone Consultation';
      default: return 'Consultation';
    }
  };

  if (loading && !doctor) {
    return (
      <div className="booking-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading appointment booking...</p>
        </div>
      </div>
    );
  }

  if (showConfirmation) {
    return (
      <div className="booking-container">
        <div className="confirmation-page">
          <div className="confirmation-content">
            <div className="success-icon">
              <CheckCircle className="w-16 h-16 text-green-500" />
            </div>
            <h1>Appointment Confirmed!</h1>
            <p>Your appointment has been successfully booked.</p>
            
            <div className="appointment-summary">
              <h3>Appointment Details</h3>
              <div className="summary-grid">
                <div className="summary-item">
                  <User className="w-5 h-5" />
                  <div>
                    <span className="label">Doctor</span>
                    <span className="value">{doctor.name}</span>
                  </div>
                </div>
                <div className="summary-item">
                  <Calendar className="w-5 h-5" />
                  <div>
                    <span className="label">Date & Time</span>
                    <span className="value">
                      {new Date(formData.selected_date).toLocaleDateString('en-IN')} at {formData.selected_time}
                    </span>
                  </div>
                </div>
                <div className="summary-item">
                  {getConsultationIcon(formData.consultation_type)}
                  <div>
                    <span className="label">Type</span>
                    <span className="value">{formatConsultationType(formData.consultation_type)}</span>
                  </div>
                </div>
                <div className="summary-item">
                  <CreditCard className="w-5 h-5" />
                  <div>
                    <span className="label">Fee</span>
                    <span className="value">₹{doctor.consultation_fee || doctor.consultationFees?.[formData.consultation_type] || 1500}</span>
                  </div>
                </div>
                {formData.consultation_type === 'in-person' && doctor.hospitals?.[0] && (
                  <div className="summary-item">
                    <MapPin className="w-5 h-5" />
                    <div>
                      <span className="label">Location</span>
                      <span className="value">{doctor.hospitals[0].hospital_name}</span>
                      <span className="sublabel">{doctor.hospitals[0].hospital_address}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="pdf-download-section">
              <div className="download-message">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <p>Your appointment ticket has been generated successfully!</p>
              </div>
              <button 
                onClick={() => lastBookedAppointment && generatePDFTicket(lastBookedAppointment)}
                className="btn-download-ticket"
              >
                <Download className="w-5 h-5" />
                Download Appointment Ticket
              </button>
              <p className="download-note">Please bring this ticket during your hospital visit for easy entry.</p>
            </div>

            <div className="confirmation-actions">
              <button 
                onClick={() => navigate('/user-dashboard')}
                className="btn-primary"
              >
                Go to Dashboard
              </button>
              <button 
                onClick={() => navigate('/appointments')}
                className="btn-secondary"
              >
                View All Appointments
              </button>
              <button 
                onClick={() => navigate('/doctor-search')}
                className="btn-secondary"
              >
                Book Another Appointment
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-container">
      {/* Header */}
      <div className="booking-header">
        <button onClick={() => navigate(-1)} className="btn-back">
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>
        <div className="progress-indicator">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${(step / 4) * 100}%` }}
            ></div>
          </div>
          <span className="progress-text">Step {step} of 4</span>
        </div>
      </div>

      {/* Doctor Info Summary */}
      {doctor && (
        <div className="doctor-summary">
          <div className="doctor-info">
            <div className="doctor-avatar">
              <img src={doctor.image} alt={doctor.name} />
            </div>
            <div className="doctor-details">
              <h2>{doctor.name}</h2>
              <p>{doctor.specialty}</p>
              <div className="doctor-rating">
                <Star className="w-4 h-4 filled" />
                <span>{doctor.rating}</span>
              </div>
            </div>
          </div>
          {formData.selectedDate && formData.selectedTime && (
            <div className="appointment-info">
              <div className="appointment-detail">
                <Calendar className="w-5 h-5" />
                <span>{new Date(formData.selectedDate).toLocaleDateString()}</span>
              </div>
              <div className="appointment-detail">
                <Clock className="w-5 h-5" />
                <span>{formData.selectedTime}</span>
              </div>
              <div className="appointment-detail">
                {getConsultationIcon(formData.consultationType)}
                <span>{formatConsultationType(formData.consultationType)}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Content */}
      <div className="booking-content">
        <div className="booking-form">
          <form onSubmit={handleSubmit}>
            {/* Step 1: Personal Information */}
            {step === 1 && (
              <div className="form-step">
                <h3>Personal Information</h3>
                <p>Please provide your basic information for the appointment.</p>

                <div className="form-grid">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      value={formData.patient_name}
                      onChange={(e) => handleInputChange('patient_name', e.target.value)}
                      className={errors.patient_name ? 'error' : ''}
                      placeholder="Enter your full name"
                    />
                    {errors.patient_name && <span className="error-text">{errors.patient_name}</span>}
                  </div>

                  <div className="form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      value={formData.patient_email}
                      onChange={(e) => handleInputChange('patient_email', e.target.value)}
                      className={errors.patient_email ? 'error' : ''}
                      placeholder="Enter your email"
                    />
                    {errors.patient_email && <span className="error-text">{errors.patient_email}</span>}
                  </div>

                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      type="tel"
                      value={formData.patient_phone}
                      onChange={(e) => handleInputChange('patient_phone', e.target.value)}
                      className={errors.patient_phone ? 'error' : ''}
                      placeholder="Enter your phone number"
                    />
                    {errors.patient_phone && <span className="error-text">{errors.patient_phone}</span>}
                  </div>

                  <div className="form-group">
                    <label>Age *</label>
                    <input
                      type="number"
                      value={formData.patient_age}
                      onChange={(e) => handleInputChange('patient_age', e.target.value)}
                      className={errors.patient_age ? 'error' : ''}
                      placeholder="Enter your age"
                      min="1"
                      max="120"
                    />
                    {errors.patient_age && <span className="error-text">{errors.patient_age}</span>}
                  </div>

                  <div className="form-group">
                    <label>Gender *</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => handleInputChange('gender', e.target.value)}
                      className={errors.gender ? 'error' : ''}
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                      <option value="prefer-not-to-say">Prefer not to say</option>
                    </select>
                    {errors.gender && <span className="error-text">{errors.gender}</span>}
                  </div>

                  <div className="form-group">
                    <label>Emergency Contact</label>
                    <input
                      type="tel"
                      value={formData.emergency_contact}
                      onChange={(e) => handleInputChange('emergency_contact', e.target.value)}
                      placeholder="Emergency contact number"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Appointment Schedule */}
            {step === 2 && (
              <div className="form-step">
                <h3>Appointment Schedule</h3>
                <p>Choose your preferred consultation type, date, and time.</p>

                <div className="form-group">
                  <label>Consultation Type *</label>
                  <div className="consultation-options">
                    <div
                      className={`consultation-option ${formData.consultation_type === 'video' ? 'selected' : ''}`}
                      onClick={() => handleInputChange('consultation_type', 'video')}
                    >
                      <Video className="w-6 h-6" />
                      <div>
                        <span className="option-title">Video Consultation</span>
                        <span className="option-price">
                          ₹{doctor?.consultation_fee || 1500}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`consultation-option ${formData.consultation_type === 'in-person' ? 'selected' : ''}`}
                      onClick={() => handleInputChange('consultation_type', 'in-person')}
                    >
                      <Building2 className="w-6 h-6" />
                      <div>
                        <span className="option-title">In-Person Visit</span>
                        <span className="option-price">
                          ₹{doctor?.consultation_fee || 1500}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`consultation-option ${formData.consultation_type === 'phone' ? 'selected' : ''}`}
                      onClick={() => handleInputChange('consultation_type', 'phone')}
                    >
                      <Phone className="w-6 h-6" />
                      <div>
                        <span className="option-title">Phone Consultation</span>
                        <span className="option-price">
                          ₹{doctor?.consultation_fee || 1500}
                        </span>
                      </div>
                    </div>
                  </div>
                  {errors.consultation_type && <span className="error-text">{errors.consultation_type}</span>}
                </div>

                {/* Hospital Selection for In-Person */}
                {formData.consultation_type === 'in-person' && doctor?.hospitals && doctor.hospitals.length > 0 && (
                  <div className="form-group">
                    <label>Select Hospital *</label>
                    <div className="hospital-selection">
                      {doctor.hospitals.map((hospital, index) => (
                        <div
                          key={index}
                          className={`hospital-option ${formData.selected_hospital === index ? 'selected' : ''}`}
                          onClick={() => handleInputChange('selected_hospital', index)}
                        >
                          <Building2 className="w-5 h-5" />
                          <div className="hospital-info">
                            <div className="hospital-name">{hospital.hospital_name}</div>
                            <div className="hospital-address">{hospital.hospital_address}</div>
                            <div className="hospital-timings">
                              <Clock className="w-4 h-4" />
                              {hospital.timings}
                            </div>
                            <a 
                              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hospital.hospital_address)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="view-map-link"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MapPin className="w-4 h-4" />
                              View on Google Maps
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="form-grid">
                  <div className="form-group">
                    <label>Preferred Date *</label>
                    <input
                      type="date"
                      value={formData.selected_date}
                      onChange={(e) => handleInputChange('selected_date', e.target.value)}
                      className={errors.selected_date ? 'error' : ''}
                      min={new Date().toISOString().split('T')[0]}
                    />
                    {errors.selected_date && <span className="error-text">{errors.selected_date}</span>}
                  </div>

                  <div className="form-group">
                    <label>Available Time Slots *</label>
                    <div className="time-slots">
                      {formData.selected_date ? (
                        <>
                          {['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'].map((time) => (
                            <button
                              key={time}
                              type="button"
                              className={`time-slot ${formData.selected_time === time ? 'selected' : ''}`}
                              onClick={() => handleInputChange('selected_time', time)}
                            >
                              <Clock className="w-4 h-4" />
                              {time}
                            </button>
                          ))}
                        </>
                      ) : (
                        <p className="no-slots">Please select a date first</p>
                      )}
                    </div>
                    {errors.selected_time && <span className="error-text">{errors.selected_time}</span>}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Medical Information */}
            {step === 3 && (
              <div className="form-step">
                <h3>Medical Information</h3>
                <p>Please provide details about your health condition and medical history.</p>

                <div className="form-group">
                  <label>Reason for Visit *</label>
                  <textarea
                    value={formData.reason_for_visit}
                    onChange={(e) => handleInputChange('reason_for_visit', e.target.value)}
                    className={errors.reason_for_visit ? 'error' : ''}
                    placeholder="Please describe the main reason for your visit"
                    rows={3}
                  />
                  {errors.reason_for_visit && <span className="error-text">{errors.reason_for_visit}</span>}
                </div>

                <div className="form-group">
                  <label>Current Symptoms</label>
                  <textarea
                    value={formData.symptoms}
                    onChange={(e) => handleInputChange('symptoms', e.target.value)}
                    placeholder="Describe any symptoms you're experiencing"
                    rows={3}
                  />
                </div>

                <div className="form-group">
                  <label>Current Medications</label>
                  <textarea
                    value={formData.current_medications}
                    onChange={(e) => handleInputChange('current_medications', e.target.value)}
                    placeholder="List any medications you're currently taking"
                    rows={2}
                  />
                </div>

                <div className="form-group">
                  <label>Known Allergies</label>
                  <textarea
                    value={formData.allergies}
                    onChange={(e) => handleInputChange('allergies', e.target.value)}
                    placeholder="List any known allergies"
                    rows={2}
                  />
                </div>

                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.previous_visit}
                      onChange={(e) => handleInputChange('previous_visit', e.target.checked)}
                    />
                    I have visited this doctor before
                  </label>
                </div>

                <div className="form-group">
                  <label>Additional Notes</label>
                  <textarea
                    value={formData.additional_notes}
                    onChange={(e) => handleInputChange('additional_notes', e.target.value)}
                    placeholder="Any additional information you'd like to share"
                    rows={3}
                  />
                </div>
              </div>
            )}

            {/* Step 4: Review and Payment */}
            {step === 4 && (
              <div className="form-step">
                <h3>Review and Payment</h3>
                <p>Please review your appointment details and complete the booking.</p>

                <div className="appointment-review">
                  <div className="review-section">
                    <h4>Appointment Details</h4>
                    <div className="review-grid">
                      <div className="review-item">
                        <span className="label">Date:</span>
                        <span className="value">{new Date(formData.selected_date).toLocaleDateString()}</span>
                      </div>
                      <div className="review-item">
                        <span className="label">Time:</span>
                        <span className="value">{formData.selected_time}</span>
                      </div>
                      <div className="review-item">
                        <span className="label">Type:</span>
                        <span className="value">{formatConsultationType(formData.consultation_type)}</span>
                      </div>
                      <div className="review-item">
                        <span className="label">Fee:</span>
                        <span className="value fee">₹{doctor?.consultation_fee || 1500}</span>
                      </div>
                      {formData.consultation_type === 'in-person' && doctor?.hospitals?.[formData.selected_hospital] && (
                        <>
                          <div className="review-item">
                            <span className="label">Hospital:</span>
                            <span className="value">{doctor.hospitals[formData.selected_hospital].hospital_name}</span>
                          </div>
                          <div className="review-item">
                            <span className="label">Location:</span>
                            <span className="value">{doctor.hospitals[formData.selected_hospital].hospital_address}</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="review-section">
                    <h4>Patient Information</h4>
                    <div className="review-grid">
                      <div className="review-item">
                        <span className="label">Name:</span>
                        <span className="value">{formData.patient_name}</span>
                      </div>
                      <div className="review-item">
                        <span className="label">Email:</span>
                        <span className="value">{formData.patient_email}</span>
                      </div>
                      <div className="review-item">
                        <span className="label">Phone:</span>
                        <span className="value">{formData.patient_phone}</span>
                      </div>
                    </div>
                  </div>

                  <div className="payment-section">
                    <h4>Payment Method</h4>
                    <div className="payment-options">
                      <label className="payment-option">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="card"
                          checked={formData.payment_method === 'card'}
                          onChange={(e) => handleInputChange('payment_method', e.target.value)}
                        />
                        <CreditCard className="w-5 h-5" />
                        Credit/Debit Card
                      </label>
                      <label className="payment-option">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="wallet"
                          checked={formData.payment_method === 'wallet'}
                          onChange={(e) => handleInputChange('payment_method', e.target.value)}
                        />
                        <CreditCard className="w-5 h-5" />
                        Digital Wallet
                      </label>
                      {formData.consultation_type === 'in-person' && (
                        <label className="payment-option">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value="cash"
                            checked={formData.payment_method === 'cash'}
                            onChange={(e) => handleInputChange('payment_method', e.target.value)}
                          />
                          <CreditCard className="w-5 h-5" />
                          Cash on Visit
                        </label>
                      )}
                    </div>
                  </div>

                  <div className="terms-section">
                    <label className="checkbox-label">
                      <input type="checkbox" required />
                      I agree to the Terms of Service and Privacy Policy
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="form-actions">
              {step > 1 && (
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="btn-secondary"
                  disabled={loading}
                >
                  Previous
                </button>
              )}
              
              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-primary"
                  disabled={loading}
                >
                  Next
                </button>
              ) : (
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="loading-spinner-small"></div>
                      Booking Appointment...
                    </>
                  ) : (
                    `Confirm Booking - ₹${doctor?.consultation_fee || 1500}`
                  )}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AppointmentBooking;