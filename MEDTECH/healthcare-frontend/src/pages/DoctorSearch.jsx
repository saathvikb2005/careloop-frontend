import React, { useState, useEffect } from 'react';
import { Search, MapPin, Star, Clock, DollarSign, Filter, ChevronDown, User, Shield, Heart, Brain, Bone, Eye, Ear, Building2, Phone, Video, Download, Calendar } from 'lucide-react';
import { apiService } from '../utils/apiService';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import './DoctorSearch.css';

const DoctorSearch = () => {
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    specialty: '',
    location: '',
    consultationMode: '',
    rating: '',
    availability: '',
    language: '',
    priceRange: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  
  const navigate = useNavigate();

  // Specialization icons mapping
  const specialtyIcons = {
    'General Medicine': User,
    'Cardiology': Heart,
    'Neurology': Brain,
    'Orthopedics': Bone,
    'Ophthalmology': Eye,
    'ENT': Ear,
    'Dermatology': Shield,
    'Pediatrics': User,
    'Psychiatry': Brain
  };

  const specialties = [
    'General Medicine', 'Cardiology', 'Neurology', 'Orthopedics', 
    'Ophthalmology', 'ENT', 'Dermatology', 'Pediatrics', 'Psychiatry'
  ];

  const consultationModes = ['Online', 'Offline', 'Both'];
  const languages = ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Marathi'];
  const locations = ['Bangalore', 'Mumbai', 'Delhi', 'Chennai', 'Hyderabad', 'Kolkata', 'Pune', 'Ahmedabad'];

  useEffect(() => {
    loadDoctors();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [doctors, searchQuery, filters]);

  const loadDoctors = async () => {
    try {
      setLoading(true);
      
      // Mock data with snake_case and hospital details
      const mockDoctors = [
        {
          id: 'dr_001',
          name: 'Dr. Rajesh Kumar',
          specialization: 'Cardiology',
          photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&h=300&fit=crop',
          rating: 4.8,
          review_count: 245,
          experience: 15,
          consultation_fee: 1500,
          location: 'Bangalore',
          bio: 'Specialized in interventional cardiology with extensive experience in complex cardiac procedures',
          languages: ['English', 'Hindi', 'Kannada'],
          consultation_modes: ['online', 'offline'],
          available_today: true,
          next_available: 'Today, 3:00 PM',
          is_verified: true,
          hospitals: [
            {
              hospital_name: 'Apollo Hospital',
              hospital_address: 'Bannerghatta Road, Bangalore - 560076',
              hospital_phone: '+91 80 2692 2222',
              timings: 'Mon-Sat: 9:00 AM - 5:00 PM'
            },
            {
              hospital_name: 'Fortis Hospital',
              hospital_address: 'Cunningham Road, Bangalore - 560052',
              hospital_phone: '+91 80 6621 4444',
              timings: 'Mon-Fri: 10:00 AM - 4:00 PM'
            }
          ]
        },
        {
          id: 'dr_002',
          name: 'Dr. Priya Sharma',
          specialization: 'Dermatology',
          photo: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=300&h=300&fit=crop',
          rating: 4.9,
          review_count: 312,
          experience: 12,
          consultation_fee: 1200,
          location: 'Mumbai',
          bio: 'Expert in cosmetic dermatology and advanced skin treatments',
          languages: ['English', 'Hindi', 'Marathi'],
          consultation_modes: ['online', 'offline'],
          available_today: false,
          next_available: 'Tomorrow, 11:00 AM',
          is_verified: true,
          hospitals: [
            {
              hospital_name: 'Lilavati Hospital',
              hospital_address: 'Bandra West, Mumbai - 400050',
              hospital_phone: '+91 22 2640 5000',
              timings: 'Mon-Sat: 10:00 AM - 6:00 PM'
            }
          ]
        },
        {
          id: 'dr_003',
          name: 'Dr. Anil Mehta',
          specialization: 'Orthopedics',
          photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&h=300&fit=crop',
          rating: 4.7,
          review_count: 189,
          experience: 18,
          consultation_fee: 1800,
          location: 'Delhi',
          bio: 'Specializing in joint replacement and sports injury management',
          languages: ['English', 'Hindi'],
          consultation_modes: ['offline'],
          available_today: true,
          next_available: 'Today, 2:00 PM',
          is_verified: true,
          hospitals: [
            {
              hospital_name: 'Max Super Specialty Hospital',
              hospital_address: 'Saket, New Delhi - 110017',
              hospital_phone: '+91 11 2651 5050',
              timings: 'Mon-Sat: 9:00 AM - 4:00 PM'
            }
          ]
        },
        {
          id: 'dr_004',
          name: 'Dr. Meera Reddy',
          specialization: 'Pediatrics',
          photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&h=300&fit=crop',
          rating: 4.9,
          review_count: 421,
          experience: 10,
          consultation_fee: 1000,
          location: 'Hyderabad',
          bio: 'Compassionate pediatrician with expertise in child development and immunization',
          languages: ['English', 'Hindi', 'Telugu'],
          consultation_modes: ['online', 'offline'],
          available_today: true,
          next_available: 'Today, 4:30 PM',
          is_verified: true,
          hospitals: [
            {
              hospital_name: 'Rainbow Children Hospital',
              hospital_address: 'Banjara Hills, Hyderabad - 500034',
              hospital_phone: '+91 40 4455 0000',
              timings: 'Mon-Sun: 8:00 AM - 8:00 PM'
            }
          ]
        },
        {
          id: 'dr_005',
          name: 'Dr. Suresh Patel',
          specialization: 'Neurology',
          photo: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&h=300&fit=crop',
          rating: 4.8,
          review_count: 278,
          experience: 20,
          consultation_fee: 2000,
          location: 'Chennai',
          bio: 'Leading neurologist specializing in stroke management and epilepsy treatment',
          languages: ['English', 'Tamil', 'Hindi'],
          consultation_modes: ['online', 'offline'],
          available_today: false,
          next_available: 'Dec 12, 10:00 AM',
          is_verified: true,
          hospitals: [
            {
              hospital_name: 'Apollo Hospitals',
              hospital_address: 'Greams Road, Chennai - 600006',
              hospital_phone: '+91 44 2829 3333',
              timings: 'Mon-Sat: 9:00 AM - 5:00 PM'
            },
            {
              hospital_name: 'MIOT International',
              hospital_address: 'Manapakkam, Chennai - 600089',
              hospital_phone: '+91 44 4200 2288',
              timings: 'Tue-Sat: 11:00 AM - 3:00 PM'
            }
          ]
        }
      ];
      
      setDoctors(mockDoctors);
    } catch (error) {
      console.error('Error loading doctors:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...doctors];

    // Text search
    if (searchQuery.trim()) {
      filtered = filtered.filter(doctor =>
        doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doctor.specialization.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doctor.bio?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Specialty filter
    if (filters.specialty) {
      filtered = filtered.filter(doctor => doctor.specialization === filters.specialty);
    }

    // Location filter
    if (filters.location) {
      filtered = filtered.filter(doctor => 
        doctor.location?.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    // Consultation mode filter
    if (filters.consultationMode) {
      if (filters.consultationMode === 'Online') {
        filtered = filtered.filter(doctor => doctor.consultation_modes?.includes('online'));
      } else if (filters.consultationMode === 'Offline') {
        filtered = filtered.filter(doctor => doctor.consultation_modes?.includes('offline'));
      }
    }

    // Rating filter
    if (filters.rating) {
      const minRating = parseFloat(filters.rating);
      filtered = filtered.filter(doctor => (doctor.rating || 0) >= minRating);
    }

    // Availability filter
    if (filters.availability === 'today') {
      filtered = filtered.filter(doctor => doctor.available_today);
    } else if (filters.availability === 'thisWeek') {
      filtered = filtered.filter(doctor => doctor.available_this_week);
    }

    // Language filter
    if (filters.language) {
      filtered = filtered.filter(doctor => 
        doctor.languages?.includes(filters.language)
      );
    }

    // Price range filter
    if (filters.priceRange) {
      const [min, max] = filters.priceRange.split('-').map(Number);
      filtered = filtered.filter(doctor => {
        const fee = doctor.consultation_fee || 0;
        return fee >= min && (max ? fee <= max : true);
      });
    }

    setFilteredDoctors(filtered);
  };

  const handleFilterChange = (filterKey, value) => {
    setFilters(prev => ({
      ...prev,
      [filterKey]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      specialty: '',
      location: '',
      consultationMode: '',
      rating: '',
      availability: '',
      language: '',
      priceRange: ''
    });
    setSearchQuery('');
  };

  const generatePDFTicket = (doctor, bookingDetails) => {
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
    doc.text(`Ticket #: ${bookingDetails.ticket_number}`, 20, 55);
    doc.text(`Booking Date: ${new Date().toLocaleDateString('en-IN')}`, 20, 62);
    
    // Doctor Details
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Doctor Information', 20, 75);
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text(`Name: ${doctor.name}`, 25, 85);
    doc.text(`Specialization: ${doctor.specialization}`, 25, 92);
    doc.text(`Experience: ${doctor.experience} years`, 25, 99);
    doc.text(`Rating: ${doctor.rating} ⭐ (${doctor.review_count} reviews)`, 25, 106);
    
    // Hospital Details
    const hospital = bookingDetails.selected_hospital;
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Hospital Information', 20, 120);
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text(`Hospital: ${hospital.hospital_name}`, 25, 130);
    doc.text(`Address: ${hospital.hospital_address}`, 25, 137);
    doc.text(`Phone: ${hospital.hospital_phone}`, 25, 144);
    doc.text(`Timings: ${hospital.timings}`, 25, 151);
    
    // Appointment Details
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Appointment Details', 20, 165);
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text(`Date: ${bookingDetails.appointment_date}`, 25, 175);
    doc.text(`Time: ${bookingDetails.appointment_time}`, 25, 182);
    doc.text(`Type: ${bookingDetails.consultation_type}`, 25, 189);
    doc.text(`Consultation Fee: ₹${doctor.consultation_fee}`, 25, 196);
    
    // Patient Details
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Patient Information', 20, 210);
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text(`Name: ${bookingDetails.patient_name}`, 25, 220);
    doc.text(`Phone: ${bookingDetails.patient_phone}`, 25, 227);
    
    // Instructions
    doc.setFillColor(240, 240, 240);
    doc.rect(15, 240, 180, 35, 'F');
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('Important Instructions:', 20, 248);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    doc.text('• Please arrive 15 minutes before your appointment time', 20, 255);
    doc.text('• Bring this ticket and a valid ID for verification', 20, 261);
    doc.text('• Carry all relevant medical records and prescriptions', 20, 267);
    
    // Footer
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('This is a computer-generated ticket and does not require a signature.', 105, 285, { align: 'center' });
    
    // Save PDF
    doc.save(`appointment_ticket_${bookingDetails.ticket_number}.pdf`);
  };

  const handleBookAppointment = (doctor, consultationType) => {
    // Navigate to booking page with doctor and consultation type
    navigate(`/book-appointment/${doctor.id}`, {
      state: {
        doctor,
        consultation_type: consultationType
      }
    });
  };

  const handleDoctorSelect = (doctorId) => {
    navigate(`/doctors/${doctorId}`);
  };

  const renderDoctorCard = (doctor) => {
    const SpecialtyIcon = specialtyIcons[doctor.specialization] || User;
    
    return (
      <div key={doctor.id} className="doctor-card">
        <div className="doctor-card-header">
          <div className="doctor-avatar">
            {doctor.photo ? (
              <img src={doctor.photo} alt={doctor.name} />
            ) : (
              <User size={40} />
            )}
            {doctor.is_verified && (
              <div className="verification-badge" title="Verified Doctor">
                <Shield size={16} />
              </div>
            )}
          </div>
          <div className="doctor-info">
            <h3 className="doctor-name">{doctor.name}</h3>
            <div className="doctor-specialty">
              <SpecialtyIcon size={16} />
              <span>{doctor.specialization}</span>
            </div>
            <div className="doctor-location">
              <MapPin size={14} />
              <span>{doctor.location || 'Multiple Locations'}</span>
            </div>
          </div>
        </div>

        <div className="doctor-card-body">
          <div className="doctor-stats">
            <div className="stat">
              <Star size={14} className="star-icon" />
              <span>{doctor.rating || 'New'}</span>
              <span className="rating-count">({doctor.review_count || 0} reviews)</span>
            </div>
            <div className="stat">
              <Clock size={14} />
              <span>{doctor.experience || 0}+ years</span>
            </div>
            <div className="stat">
              <span className="rupee-icon">₹</span>
              <span>{doctor.consultation_fee || 'Free'}</span>
            </div>
          </div>

          <div className="consultation-modes">
            {doctor.consultation_modes?.includes('online') && (
              <span className="mode-badge online">
                <Video size={12} />
                Online
              </span>
            )}
            {doctor.consultation_modes?.includes('offline') && (
              <span className="mode-badge offline">
                <Building2 size={12} />
                In-Clinic
              </span>
            )}
          </div>

          {doctor.bio && (
            <p className="doctor-bio">{doctor.bio}</p>
          )}

          <div className="availability-info">
            {doctor.available_today && (
              <span className="availability-badge today">
                <Calendar size={12} />
                Available Today
              </span>
            )}
            {doctor.next_available && (
              <span className="next-available">Next: {doctor.next_available}</span>
            )}
          </div>

          {/* Hospital Information */}
          <div className="hospitals-section">
            <h4>
              <Building2 size={14} />
              Hospital Affiliations ({doctor.hospitals?.length || 0})
            </h4>
            <div className="hospitals-list">
              {doctor.hospitals?.map((hospital, index) => (
                <div key={index} className="hospital-item">
                  <div className="hospital-name">{hospital.hospital_name}</div>
                  <div className="hospital-details">
                    <MapPin size={12} />
                    <span>{hospital.hospital_address}</span>
                  </div>
                  <div className="hospital-details">
                    <Phone size={12} />
                    <span>{hospital.hospital_phone}</span>
                  </div>
                  <div className="hospital-details">
                    <Clock size={12} />
                    <span>{hospital.timings}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div className="languages-section">
            <span className="section-label">Languages:</span>
            <div className="languages-list">
              {doctor.languages?.map((lang, idx) => (
                <span key={idx} className="language-tag">{lang}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="doctor-card-footer">
          {doctor.consultation_modes?.includes('online') && (
            <button 
              className="btn-book-online"
              onClick={(e) => {
                e.stopPropagation();
                handleBookAppointment(doctor, 'video');
              }}
            >
              <Video size={16} />
              Book Online
            </button>
          )}
          {doctor.consultation_modes?.includes('offline') && (
            <button 
              className="btn-book-clinic"
              onClick={(e) => {
                e.stopPropagation();
                handleBookAppointment(doctor, 'in-person');
              }}
            >
              <Building2 size={16} />
              Book Clinic Visit
            </button>
          )}
          <button 
            className="btn-view-profile"
            onClick={(e) => {
              e.stopPropagation();
              handleDoctorSelect(doctor.id);
            }}
          >
            View Full Profile
          </button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="doctor-search-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Finding the best doctors for you...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="doctor-search-container">
      <div className="search-header">
        <h1>Find Your Doctor</h1>
        <p>Search from {doctors.length} verified healthcare professionals</p>
      </div>

      {/* Search Bar */}
      <div className="search-bar-container">
        <div className="search-input-wrapper">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Search by doctor name, specialty, or condition..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
        <button 
          className={`filter-toggle ${showFilters ? 'active' : ''}`}
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter size={20} />
          Filters
          <ChevronDown size={16} />
        </button>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="filters-panel">
          <div className="filters-grid">
            <div className="filter-group">
              <label>Specialty</label>
              <select 
                value={filters.specialty} 
                onChange={(e) => handleFilterChange('specialty', e.target.value)}
              >
                <option value="">All Specialties</option>
                {specialties.map(specialty => (
                  <option key={specialty} value={specialty}>{specialty}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Location</label>
              <select 
                value={filters.location} 
                onChange={(e) => handleFilterChange('location', e.target.value)}
              >
                <option value="">All Locations</option>
                {locations.map(location => (
                  <option key={location} value={location}>{location}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Consultation Mode</label>
              <select 
                value={filters.consultationMode} 
                onChange={(e) => handleFilterChange('consultationMode', e.target.value)}
              >
                <option value="">All Modes</option>
                {consultationModes.map(mode => (
                  <option key={mode} value={mode}>{mode}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Minimum Rating</label>
              <select 
                value={filters.rating} 
                onChange={(e) => handleFilterChange('rating', e.target.value)}
              >
                <option value="">Any Rating</option>
                <option value="4.5">4.5+ Stars</option>
                <option value="4.0">4.0+ Stars</option>
                <option value="3.5">3.5+ Stars</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Availability</label>
              <select 
                value={filters.availability} 
                onChange={(e) => handleFilterChange('availability', e.target.value)}
              >
                <option value="">Any Time</option>
                <option value="today">Available Today</option>
                <option value="thisWeek">Available This Week</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Language</label>
              <select 
                value={filters.language} 
                onChange={(e) => handleFilterChange('language', e.target.value)}
              >
                <option value="">Any Language</option>
                {languages.map(language => (
                  <option key={language} value={language}>{language}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Price Range</label>
              <select 
                value={filters.priceRange} 
                onChange={(e) => handleFilterChange('priceRange', e.target.value)}
              >
                <option value="">Any Price</option>
                <option value="0-800">₹0 - ₹800</option>
                <option value="801-1500">₹801 - ₹1500</option>
                <option value="1501-2500">₹1501 - ₹2500</option>
                <option value="2501-">₹2501+</option>
              </select>
            </div>
          </div>
          
          <div className="filters-actions">
            <button className="btn-clear-filters" onClick={clearFilters}>
              Clear All Filters
            </button>
          </div>
        </div>
      )}

      {/* Results */}
      <div className="search-results">
        <div className="results-header">
          <h2>
            {filteredDoctors.length} Doctor{filteredDoctors.length !== 1 ? 's' : ''} Found
          </h2>
          {(searchQuery || Object.values(filters).some(f => f)) && (
            <button className="btn-clear-search" onClick={clearFilters}>
              Clear Search
            </button>
          )}
        </div>

        {filteredDoctors.length === 0 ? (
          <div className="no-results">
            <div className="no-results-icon">
              <Search size={48} />
            </div>
            <h3>No doctors found</h3>
            <p>Try adjusting your search criteria or filters</p>
            <button className="btn-clear-filters" onClick={clearFilters}>
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="doctors-grid">
            {filteredDoctors.map(renderDoctorCard)}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorSearch;