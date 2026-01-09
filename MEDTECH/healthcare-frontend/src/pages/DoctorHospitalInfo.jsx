import React, { useEffect, useState } from "react";
import { Building, MapPin, Phone, Mail, Clock, Users, Award, Star } from "lucide-react";
import "./DoctorHospitalInfo.css";

function DoctorHospitalInfo() {
  const [doctor, setDoctor] = useState(null);
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(true);
  const [platformSettings, setPlatformSettings] = useState({
    platformFeePercentage: 10,
    paymentDueDate: 1, // 1st of each month
    gracePeriod: 7, // 7 days grace period
    lateFee: 50,
    processingFee: 2.9, // 2.9% processing fee
    fixedFee: 0.30, // $0.30 fixed fee
    taxRate: 8.5 // 8.5% tax rate
  });

  useEffect(() => {
    loadDoctorInfo();
  }, []);

  const loadDoctorInfo = () => {
    setLoading(true);

    // Get current user/doctor info
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    // Load platform settings
    const savedSettings = localStorage.getItem('platformSettings');
    if (savedSettings) {
      setPlatformSettings(JSON.parse(savedSettings));
    }
    
    // Set doctor info
    const doctorInfo = {
      name: currentUser.name || "Dr. Sarah Smith",
      email: currentUser.email || "doctor@test.com",
      phone: currentUser.phone || "+1-234-567-8902",
      specialization: currentUser.specialization || "Cardiology",
      experience: currentUser.experience || 12,
      license_number: currentUser.license_number || "MD123456",
      education: currentUser.education || "Harvard Medical School",
      certifications: currentUser.certifications || ["Board Certified Cardiologist", "Internal Medicine"],
      consultation_fee: currentUser.consultation_fee || 150,
      availability: currentUser.availability || "Mon-Fri 9AM-5PM",
      rating: currentUser.rating || 4.8
    };
    
    setDoctor(doctorInfo);

    // Set hospital info (from mockData or default)
    const hospitalInfo = {
      name: currentUser.hospital_affiliation || "City General Hospital",
      address: "123 Medical Plaza, Healthcare District",
      city: "Medical City",
      state: "HC",
      zip: "12345",
      phone: "+1-234-567-9000",
      email: "info@citygeneralhospital.com",
      website: "www.citygeneralhospital.com",
      departments: ["Cardiology", "Neurology", "Pediatrics", "Emergency", "Surgery"],
      facilities: ["24/7 Emergency", "ICU", "Operating Rooms", "Laboratory", "Pharmacy"],
      rating: 4.5,
      total_doctors: 150,
      total_beds: 300
    };
    
    setHospital(hospitalInfo);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading information...</p>
      </div>
    );
  }

  return (
    <div className="hospital-info-container">
      {/* Header Section */}
      <div className="header-section">
        <div className="header-content">
          <Building size={28} />
          <h1>Hospital Info</h1>
        </div>
        <p className="header-subtitle">Manage hospital affiliations and details.</p>
      </div>
      
      {/* Doctor Information Card */}
      {doctor && (
        <div className="info-section doctor-info">
          <div className="section-header">
            <Award size={28} />
            <h2>Doctor Information</h2>
          </div>
          
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">
                <Users size={16} />
                Full Name
              </span>
              <span className="info-value">{doctor.name}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">
                <Mail size={16} />
                Email
              </span>
              <span className="info-value">{doctor.email}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">
                <Phone size={16} />
                Phone
              </span>
              <span className="info-value">{doctor.phone}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">
                <Award size={16} />
                Specialization
              </span>
              <span className="info-value specialization">{doctor.specialization}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">
                <Clock size={16} />
                Experience
              </span>
              <span className="info-value experience-value">
                {doctor.experience} years
              </span>
            </div>
            
            <div className="info-item">
              <span className="info-label">License</span>
              <span className="info-value">{doctor.license_number}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">Education</span>
              <span className="info-value">{doctor.education}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">Consultation Fee</span>
              <span className="info-value fee-value">
                ${doctor.consultation_fee}
              </span>
            </div>
            
            <div className="info-item">
              <span className="info-label">
                <Clock size={16} />
                Availability
              </span>
              <span className="info-value">{doctor.availability}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">
                <Star size={16} />
                Rating
              </span>
              <span className="info-value rating">
                {doctor.rating} ⭐
              </span>
            </div>
          </div>
          
          {doctor.certifications && doctor.certifications.length > 0 && (
            <div className="certifications-section">
              <h3>Certifications</h3>
              <div className="certifications-list">
                {doctor.certifications.map((cert, idx) => (
                  <span key={idx} className="certification-badge">{cert}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Hospital Information Card */}
      {hospital && (
        <div className="info-section hospital-info">
          <div className="section-header">
            <Building size={28} />
            <h2>Hospital Information</h2>
          </div>
          
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">
                <Building size={16} />
                Hospital Name
              </span>
              <span className="info-value hospital-name">{hospital.name}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">
                <MapPin size={16} />
                Address
              </span>
              <span className="info-value">{hospital.address}, {hospital.city}, {hospital.state} {hospital.zip}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">
                <Phone size={16} />
                Contact Number
              </span>
              <span className="info-value">{hospital.phone}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">
                <Mail size={16} />
                Email
              </span>
              <span className="info-value">{hospital.email}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">Website</span>
              <span className="info-value website">{hospital.website}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">
                <Users size={16} />
                Total Doctors
              </span>
              <span className="info-value">{hospital.total_doctors}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">Total Beds</span>
              <span className="info-value">{hospital.total_beds}</span>
            </div>
            
            <div className="info-item">
              <span className="info-label">
                <Star size={16} />
                Rating
              </span>
              <span className="info-value rating">
                {hospital.rating} ⭐
              </span>
            </div>
          </div>
          
          {hospital.departments && hospital.departments.length > 0 && (
            <div className="departments-section">
              <h3>Departments</h3>
              <div className="departments-list">
                {hospital.departments.map((dept, idx) => (
                  <span key={idx} className="department-badge">{dept}</span>
                ))}
              </div>
            </div>
          )}
          
          {hospital.facilities && hospital.facilities.length > 0 && (
            <div className="facilities-section">
              <h3>Facilities</h3>
              <div className="facilities-list">
                {hospital.facilities.map((facility, idx) => (
                  <span key={idx} className="facility-badge">{facility}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Platform Fee Settings Card */}
      <div className="info-section platform-settings">
        <div className="section-header">
          <Building size={28} />
          <h2>Platform Fee Settings</h2>
        </div>
        
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Platform Fee Percentage</span>
            <span className="info-value fee-value">
              {platformSettings.platformFeePercentage}% per transaction
            </span>
          </div>
          
          <div className="info-item">
            <span className="info-label">Payment Due Date</span>
            <span className="info-value">
              Day {platformSettings.paymentDueDate} of each month
            </span>
          </div>
          
          <div className="info-item">
            <span className="info-label">Grace Period</span>
            <span className="info-value">
              {platformSettings.gracePeriod} days
            </span>
          </div>
          
          <div className="info-item">
            <span className="info-label">Late Fee</span>
            <span className="info-value fee-value">
              ${platformSettings.lateFee}
            </span>
          </div>
          
          <div className="info-item">
            <span className="info-label">Processing Fee</span>
            <span className="info-value">
              {platformSettings.processingFee}% + ${platformSettings.fixedFee}
            </span>
          </div>
          
          <div className="info-item">
            <span className="info-label">Tax Rate</span>
            <span className="info-value">
              {platformSettings.taxRate}%
            </span>
          </div>
        </div>
        
        <div className="fee-structure-details">
          <h3>Fee Structure Breakdown</h3>
          <div className="fee-breakdown">
            <div className="fee-item">
              <span className="fee-label">Platform Fee:</span>
              <span className="fee-description">Covers hospital listing, booking system, patient management, analytics, and 24/7 support</span>
            </div>
            <div className="fee-item">
              <span className="fee-label">Processing Fee:</span>
              <span className="fee-description">Third-party payment processing charges</span>
            </div>
            <div className="fee-item">
              <span className="fee-label">Late Fee:</span>
              <span className="fee-description">Applied after grace period if payment is overdue</span>
            </div>
            <div className="fee-item">
              <span className="fee-label">Grace Period:</span>
              <span className="fee-description">Additional days provided after due date before late fee applies</span>
            </div>
          </div>
        </div>
        
        <div className="payment-schedule">
          <h3>Payment Schedule</h3>
          <div className="schedule-info">
            <p><strong>Monthly Payment Due:</strong> Day {platformSettings.paymentDueDate} of each month</p>
            <p><strong>Grace Period Ends:</strong> Day {platformSettings.paymentDueDate + platformSettings.gracePeriod} of each month</p>
            <p><strong>Late Fee Applied After:</strong> Day {platformSettings.paymentDueDate + platformSettings.gracePeriod + 1} of each month</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DoctorHospitalInfo;