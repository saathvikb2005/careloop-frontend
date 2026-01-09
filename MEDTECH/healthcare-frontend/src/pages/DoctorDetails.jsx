import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Star, MapPin, Clock, Phone, Mail, Globe, 
  Calendar, DollarSign, Shield, Award, BookOpen, 
  Languages, Heart, User, Video, Building
} from 'lucide-react';
import { apiService } from '../utils/apiService';
import './DoctorDetails.css';

const DoctorDetails = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [reviews, setReviews] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    loadDoctorProfile();
    loadReviews();
    loadAvailableSlots();
  }, [doctorId]);

  const loadDoctorProfile = async () => {
    try {
      setLoading(true);
      const response = await apiService.getDoctorById(doctorId);
      setDoctor(response.doctor);
    } catch (error) {
      console.error('Error loading doctor profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      // Mock reviews for now
      setReviews([
        {
          patient_name: 'Sarah Johnson',
          rating: 5,
          date: '2 weeks ago',
          comment: 'Excellent doctor! Very knowledgeable and caring. The online consultation was smooth and efficient.'
        },
        {
          patient_name: 'Michael Chen',
          rating: 4,
          date: '1 month ago',
          comment: 'Good experience overall. Doctor was professional and provided clear explanations.'
        }
      ]);
    } catch (error) {
      console.error('Error loading reviews:', error);
    }
  };

  const loadAvailableSlots = async () => {
    try {
      // Mock availability slots
      const mockSlots = [
        { time: '09:00 AM', type: 'online', available: true },
        { time: '10:30 AM', type: 'offline', available: true },
        { time: '02:00 PM', type: 'online', available: true },
        { time: '03:30 PM', type: 'free', available: true },
        { time: '04:00 PM', type: 'offline', available: true }
      ];
      setAvailableSlots(mockSlots);
    } catch (error) {
      console.error('Error loading availability:', error);
    }
  };

  const handleBookAppointment = (slot, consultationType) => {
    navigate('/book-appointment', {
      state: {
        doctor_id: doctor.id,
        doctor_name: doctor.name,
        slot,
        consultation_type: consultationType
      }
    });
  };

  const renderStarRating = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} size={16} className="star filled" />);
    }

    if (hasHalfStar) {
      stars.push(<Star key="half" size={16} className="star half" />);
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} size={16} className="star empty" />);
    }

    return stars;
  };

  const renderOverviewTab = () => (
    <div className="tab-content">
      {/* About Section */}
      <div className="section">
        <h3>About Dr. {doctor.name}</h3>
        <p>{doctor.bio || 'Experienced healthcare professional dedicated to providing quality medical care.'}</p>
      </div>

      {/* Education & Qualifications */}
      <div className="section">
        <h3><BookOpen size={20} /> Education & Qualifications</h3>
        <div className="qualifications-list">
          {doctor.qualifications ? doctor.qualifications.split(',').map((qual, index) => (
            <div key={index} className="qualification-item">
              <Award size={16} />
              <span>{qual.trim()}</span>
            </div>
          )) : (
            <div className="qualification-item">
              <Award size={16} />
              <span>MD - {doctor.specialization}</span>
            </div>
          )}
        </div>
      </div>

      {/* Experience */}
      <div className="section">
        <h3><Clock size={20} /> Professional Experience</h3>
        <div className="experience-info">
          <div className="experience-item">
            <span className="experience-years">{doctor.experience || 5}+</span>
            <span className="experience-label">Years of Experience</span>
          </div>
          <div className="experience-item">
            <span className="experience-years">{Math.floor((doctor.experience || 5) * 200)}+</span>
            <span className="experience-label">Patients Served</span>
          </div>
        </div>
      </div>

      {/* Specializations */}
      <div className="section">
        <h3><Heart size={20} /> Specializations</h3>
        <div className="specializations">
          <span className="specialization-badge">{doctor.specialization}</span>
        </div>
      </div>

      {/* Languages */}
      <div className="section">
        <h3><Languages size={20} /> Languages Spoken</h3>
        <div className="languages-list">
          <span className="language-badge">English</span>
          <span className="language-badge">Spanish</span>
        </div>
      </div>
    </div>
  );

  const renderReviewsTab = () => (
    <div className="tab-content">
      <div className="reviews-summary">
        <div className="rating-overview">
          <div className="overall-rating">
            <span className="rating-number">{doctor.rating || 4.5}</span>
            <div className="stars">
              {renderStarRating(doctor.rating || 4.5)}
            </div>
            <span className="review-count">({reviews.length} reviews)</span>
          </div>
        </div>
      </div>

      <div className="reviews-list">
        {reviews.length > 0 ? reviews.map((review, index) => (
          <div key={index} className="review-item">
            <div className="review-header">
              <div className="reviewer-info">
                <User size={32} className="reviewer-avatar" />
                <div>
                  <h4>{review.patient_name}</h4>
                  <div className="review-stars">
                    {renderStarRating(review.rating)}
                  </div>
                </div>
              </div>
              <span className="review-date">{review.date}</span>
            </div>
            <p className="review-text">{review.comment}</p>
          </div>
        )) : (
          <div className="no-reviews">
            <p>No reviews yet. Be the first to leave a review!</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderAvailabilityTab = () => (
    <div className="tab-content">
      <div className="availability-section">
        <h3>Available Appointment Slots</h3>
        
        {/* Date Selector */}
        <div className="date-selector">
          <input
            type="date"
            value={selectedDate.toISOString().split('T')[0]}
            onChange={(e) => {
              const newDate = new Date(e.target.value);
              setSelectedDate(newDate);
              loadAvailableSlots();
            }}
            min={new Date().toISOString().split('T')[0]}
          />
        </div>

        {/* Consultation Types */}
        <div className="consultation-types">
          <div className="consultation-type">
            <h4><Video size={20} /> Online Consultation</h4>
            <p className="consultation-fee">${doctor.consultationFee || 100}</p>
            <div className="time-slots">
              {availableSlots.filter(slot => slot.type === 'online').map((slot, index) => (
                <button
                  key={index}
                  className="time-slot"
                  onClick={() => handleBookAppointment(slot, 'online')}
                >
                  {slot.time}
                </button>
              ))}
            </div>
          </div>

          <div className="consultation-type">
            <h4><Building size={20} /> In-Clinic Consultation</h4>
            <p className="consultation-fee">${doctor.consultationFee || 100}</p>
            <div className="time-slots">
              {availableSlots.filter(slot => slot.type === 'offline').map((slot, index) => (
                <button
                  key={index}
                  className="time-slot"
                  onClick={() => handleBookAppointment(slot, 'offline')}
                >
                  {slot.time}
                </button>
              ))}
            </div>
          </div>

          <div className="consultation-type">
            <h4><Heart size={20} /> Free Consultation</h4>
            <p className="consultation-fee">Free</p>
            <div className="time-slots">
              {availableSlots.filter(slot => slot.type === 'free').map((slot, index) => (
                <button
                  key={index}
                  className="time-slot"
                  onClick={() => handleBookAppointment(slot, 'free')}
                >
                  {slot.time}
                </button>
              ))}
            </div>
          </div>
        </div>

        {availableSlots.length === 0 && (
          <div className="no-slots">
            <p>No available slots for the selected date. Please choose another date.</p>
          </div>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="doctor-details-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading doctor profile...</p>
        </div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="doctor-details-container">
        <div className="error-state">
          <h2>Doctor not found</h2>
          <p>The requested doctor profile could not be found.</p>
          <button onClick={() => navigate('/doctor-search')} className="btn-back">
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="doctor-details-container">
      {/* Header */}
      <div className="profile-header">
        <button className="btn-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} />
          Back
        </button>

        <div className="doctor-header-info">
          <div className="doctor-avatar-large">
            {doctor.photo ? (
              <img src={doctor.photo} alt={doctor.name} />
            ) : (
              <User size={64} />
            )}
            <div className="verification-badge-large">
              <Shield size={20} />
            </div>
          </div>

          <div className="doctor-details">
            <h1>Dr. {doctor.name}</h1>
            <p className="specialization">{doctor.specialization}</p>
            
            <div className="rating-info">
              <div className="stars">
                {renderStarRating(doctor.rating || 4.5)}
              </div>
              <span className="rating-text">
                {doctor.rating || 4.5} ({reviews.length} reviews)
              </span>
            </div>

            <div className="contact-info">
              <div className="contact-item">
                <MapPin size={16} />
                <span>{doctor.location || 'Multiple Locations'}</span>
              </div>
              <div className="contact-item">
                <Clock size={16} />
                <span>{doctor.experience || 5}+ years experience</span>
              </div>
              <div className="contact-item">
                <DollarSign size={16} />
                <span>${doctor.consultationFee || 100} consultation fee</span>
              </div>
            </div>

            <div className="consultation-modes">
              <span className="mode-badge online">
                <Video size={14} />
                Online
              </span>
              <span className="mode-badge offline">
                <Building size={14} />
                In-Clinic
              </span>
              <span className="mode-badge free">
                <Heart size={14} />
                Free Consultation
              </span>
            </div>
          </div>

          <div className="quick-actions">
            <button 
              className="btn-book-now"
              onClick={() => setActiveTab('availability')}
            >
              <Calendar size={20} />
              Book Appointment
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="profile-navigation">
        <button
          className={`nav-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`nav-tab ${activeTab === 'availability' ? 'active' : ''}`}
          onClick={() => setActiveTab('availability')}
        >
          Availability
        </button>
        <button
          className={`nav-tab ${activeTab === 'reviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('reviews')}
        >
          Reviews ({reviews.length})
        </button>
      </div>

      {/* Tab Content */}
      <div className="profile-content">
        {activeTab === 'overview' && renderOverviewTab()}
        {activeTab === 'availability' && renderAvailabilityTab()}
        {activeTab === 'reviews' && renderReviewsTab()}
      </div>
    </div>
  );
};

export default DoctorDetails;