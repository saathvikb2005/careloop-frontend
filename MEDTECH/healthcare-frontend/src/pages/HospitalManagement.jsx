import React, { useState, useEffect } from 'react';
import {
  Building2,
  Plus,
  Edit,
  Eye,
  MapPin,
  Phone,
  Mail,
  Globe,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  DollarSign,
  Calendar,
  Star,
  Upload,
  Camera,
  FileText,
  Shield,
  Award,
  Activity,
  TrendingUp,
  Search,
  Filter,
  MoreVertical,
  X,
  Save,
  Trash2,
  Copy,
  Share2,
  Download,
  Settings,
  CreditCard,
  Receipt,
  BarChart3,
  PieChart,
  Target,
  Zap,
  Heart,
  Stethoscope,
  Bed,
  Ambulance,
  MicroscopeIcon as Lab
} from 'lucide-react';
import './HospitalManagement.css';

const HospitalManagement = () => {
  const [activeTab, setActiveTab] = useState('my-hospitals');
  const [hospitals, setHospitals] = useState([]);
  const [pendingHospitals, setPendingHospitals] = useState([]);
  const [currentUser, setCurrentUser] = useState({});
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [revenueSettings, setRevenueSettings] = useState({
    monthlyPercentage: 10,
    paymentDueDate: 1, // 1st of each month
    gracePeriod: 7, // 7 days grace period
    lateFee: 50
  });

  const [newHospital, setNewHospital] = useState({
    name: '',
    description: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
    phone: '',
    email: '',
    website: '',
    googleMapsLink: '',
    latitude: '',
    longitude: '',
    type: 'general',
    services: [],
    facilities: [],
    emergencyServices: false,
    beds: '',
    founded: '',
    accreditation: [],
    images: [],
    documents: [],
    operatingHours: {
      monday: { open: '08:00', close: '18:00', closed: false },
      tuesday: { open: '08:00', close: '18:00', closed: false },
      wednesday: { open: '08:00', close: '18:00', closed: false },
      thursday: { open: '08:00', close: '18:00', closed: false },
      friday: { open: '08:00', close: '18:00', closed: false },
      saturday: { open: '09:00', close: '14:00', closed: false },
      sunday: { open: '10:00', close: '16:00', closed: false }
    },
    insurance: [],
    specialties: []
  });

  const hospitalTypes = [
    { value: 'general', label: 'General Hospital' },
    { value: 'specialty', label: 'Specialty Hospital' },
    { value: 'teaching', label: 'Teaching Hospital' },
    { value: 'research', label: 'Research Hospital' },
    { value: 'rehabilitation', label: 'Rehabilitation Center' },
    { value: 'psychiatric', label: 'Psychiatric Hospital' },
    { value: 'pediatric', label: 'Pediatric Hospital' },
    { value: 'maternity', label: 'Maternity Hospital' },
    { value: 'cardiac', label: 'Cardiac Center' },
    { value: 'cancer', label: 'Cancer Center' },
    { value: 'trauma', label: 'Trauma Center' },
    { value: 'emergency', label: 'Emergency Care Center' }
  ];

  const availableServices = [
    'Emergency Care', 'Surgery', 'Cardiology', 'Neurology', 'Orthopedics',
    'Pediatrics', 'Obstetrics & Gynecology', 'Oncology', 'Radiology',
    'Laboratory Services', 'Pharmacy', 'Physical Therapy', 'Mental Health',
    'Dental Care', 'Ophthalmology', 'Dermatology', 'Urology', 'ENT',
    'Gastroenterology', 'Pulmonology', 'Endocrinology', 'Nephrology',
    'Rheumatology', 'Infectious Diseases', 'Pathology', 'Anesthesia',
    'Critical Care', 'Rehabilitation', 'Home Healthcare', 'Ambulance Services'
  ];

  const availableFacilities = [
    'ICU', 'NICU', 'Emergency Room', 'Operating Theaters', 'MRI Scanner',
    'CT Scanner', 'X-Ray Machines', 'Ultrasound', 'Laboratory', 'Pharmacy',
    'Blood Bank', 'Dialysis Center', 'Chemotherapy Unit', 'Radiation Therapy',
    'Physiotherapy Center', 'Cafeteria', 'Parking', 'Wi-Fi', 'Chapel',
    'Gift Shop', 'ATM', 'Wheelchair Access', '24/7 Security', 'Air Conditioning',
    'Generator Backup', 'Ambulance Service', 'Helicopter Pad', 'Mortuary',
    'Medical Library', 'Conference Rooms'
  ];

  const specialties = [
    'Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Oncology',
    'Gastroenterology', 'Pulmonology', 'Endocrinology', 'Nephrology',
    'Rheumatology', 'Dermatology', 'Ophthalmology', 'ENT', 'Urology',
    'Psychiatry', 'Radiology', 'Pathology', 'Anesthesia', 'Surgery',
    'Emergency Medicine', 'Family Medicine', 'Internal Medicine'
  ];

  const accreditationOptions = [
    'Joint Commission', 'AAAHC', 'HFAP', 'DNV GL', 'ISO 9001',
    'NABH', 'JCI', 'ACHC', 'CHAP', 'CARF'
  ];

  useEffect(() => {
    loadHospitalData();
    loadUserData();
  }, []);

  const loadUserData = () => {
    // Get current user info
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setCurrentUser(user);
  };

  const loadHospitalData = () => {
    // Load hospitals from localStorage
    const savedHospitals = JSON.parse(localStorage.getItem('hospitals') || '[]');
    const savedPendingHospitals = JSON.parse(localStorage.getItem('pendingHospitals') || '[]');

    if (savedHospitals.length === 0) {
      const defaultHospitals = [
        {
          id: 1,
          name: 'Apollo Multi-Specialty Hospital',
          description: 'A comprehensive healthcare facility providing quality medical services to the community.',
          address: '154, Greams Road, Thousand Lights',
          city: 'Chennai',
          state: 'Tamil Nadu',
          zipCode: '600006',
          country: 'India',
          phone: '+91-44-2829-3333',
          email: 'info@apollohospitals.com',
          website: 'www.apollohospitals.com',
          googleMapsLink: 'https://maps.google.com/?q=Apollo+Hospital+Chennai',
          latitude: '13.0569',
          longitude: '80.2425',
          type: 'general',
          status: 'approved',
          createdBy: 'doctor@test.com',
          createdAt: '2024-01-15',
          approvedAt: '2024-01-20',
          approvedBy: 'admin@test.com',
          services: ['Emergency Care', 'Surgery', 'Cardiology', 'Pediatrics', 'Laboratory Services'],
          facilities: ['ICU', 'Emergency Room', 'Operating Theaters', 'MRI Scanner', 'Laboratory'],
          emergencyServices: true,
          beds: '250',
          founded: '1985',
          accreditation: ['Joint Commission', 'NABH'],
          rating: 4.5,
          totalReviews: 1250,
          images: ['hospital1_main.jpg', 'hospital1_interior.jpg'],
          operatingHours: {
            monday: { open: '00:00', close: '23:59', closed: false },
            tuesday: { open: '00:00', close: '23:59', closed: false },
            wednesday: { open: '00:00', close: '23:59', closed: false },
            thursday: { open: '00:00', close: '23:59', closed: false },
            friday: { open: '00:00', close: '23:59', closed: false },
            saturday: { open: '00:00', close: '23:59', closed: false },
            sunday: { open: '00:00', close: '23:59', closed: false }
          },
          specialties: ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics'],
          monthlyRevenue: 9375000,
          platformFee: 937500,
          paymentStatus: 'current',
          lastPayment: '2024-11-01'
        },
        {
          id: 2,
          name: 'Fortis Escorts Heart Institute',
          description: 'Leading cardiac care facility with state-of-the-art equipment and expert cardiologists.',
          address: 'Okhla Road, Sukhdev Vihar',
          city: 'New Delhi',
          state: 'Delhi',
          zipCode: '110025',
          country: 'India',
          phone: '+91-11-4713-5000',
          email: 'contact@fortisescorts.in',
          website: 'www.fortisescorts.in',
          googleMapsLink: 'https://maps.google.com/?q=Fortis+Escorts+Heart+Institute+Delhi',
          latitude: '28.5494',
          longitude: '77.2661',
          type: 'cardiac',
          status: 'approved',
          createdBy: 'doctor@test.com',
          createdAt: '2024-02-10',
          approvedAt: '2024-02-15',
          approvedBy: 'admin@test.com',
          services: ['Cardiology', 'Cardiac Surgery', 'Emergency Care', 'Laboratory Services'],
          facilities: ['ICU', 'Cardiac Catheterization Lab', 'Operating Theaters', 'CT Scanner'],
          emergencyServices: true,
          beds: '100',
          founded: '2010',
          accreditation: ['Joint Commission', 'JCI'],
          rating: 4.8,
          totalReviews: 890,
          images: ['hospital2_main.jpg'],
          specialties: ['Cardiology', 'Cardiac Surgery'],
          monthlyRevenue: 13500000,
          platformFee: 1350000,
          paymentStatus: 'current',
          lastPayment: '2024-11-01'
        }
      ];
      setHospitals(defaultHospitals);
      localStorage.setItem('hospitals', JSON.stringify(defaultHospitals));
    } else {
      setHospitals(savedHospitals);
    }

    if (savedPendingHospitals.length === 0) {
      const defaultPendingHospitals = [
        {
          id: 3,
          name: 'Sunrise Medical Center',
          description: 'Modern healthcare facility focusing on comprehensive patient care.',
          address: '789 Health Plaza',
          city: 'Chicago',
          state: 'IL',
          zipCode: '60601',
          country: 'USA',
          phone: '+1-555-0789',
          email: 'info@sunrisemedical.com',
          website: 'www.sunrisemedical.com',
          type: 'general',
          status: 'pending',
          createdBy: 'doctor2@test.com',
          createdAt: '2024-11-25',
          services: ['Emergency Care', 'Surgery', 'Orthopedics', 'Radiology'],
          facilities: ['Emergency Room', 'Operating Theaters', 'X-Ray Machines', 'Laboratory'],
          emergencyServices: false,
          beds: '150',
          founded: '2020',
          accreditation: ['AAAHC'],
          specialties: ['Orthopedics', 'Surgery'],
          estimatedMonthlyRevenue: 95000
        }
      ];
      setPendingHospitals(defaultPendingHospitals);
      localStorage.setItem('pendingHospitals', JSON.stringify(defaultPendingHospitals));
    } else {
      setPendingHospitals(savedPendingHospitals);
    }
  };

  const handleCreateHospital = () => {
    if (!newHospital.name || !newHospital.address || !newHospital.phone) {
      alert('Please fill in all required fields (Name, Address, Phone)');
      return;
    }

    const hospital = {
      id: Date.now(),
      ...newHospital,
      status: 'pending',
      createdBy: currentUser.email,
      createdAt: new Date().toISOString().split('T')[0],
      rating: 0,
      totalReviews: 0,
      estimatedMonthlyRevenue: 0
    };

    const updatedPendingHospitals = [...pendingHospitals, hospital];
    setPendingHospitals(updatedPendingHospitals);
    localStorage.setItem('pendingHospitals', JSON.stringify(updatedPendingHospitals));

    // Reset form
    setNewHospital({
      name: '', description: '', address: '', city: '', state: '', zipCode: '',
      country: '', phone: '', email: '', website: '', type: 'general',
      services: [], facilities: [], emergencyServices: false, beds: '',
      founded: '', accreditation: [], images: [], documents: [],
      operatingHours: {
        monday: { open: '08:00', close: '18:00', closed: false },
        tuesday: { open: '08:00', close: '18:00', closed: false },
        wednesday: { open: '08:00', close: '18:00', closed: false },
        thursday: { open: '08:00', close: '18:00', closed: false },
        friday: { open: '08:00', close: '18:00', closed: false },
        saturday: { open: '09:00', close: '14:00', closed: false },
        sunday: { open: '10:00', close: '16:00', closed: false }
      },
      insurance: [], specialties: []
    });
    setShowCreateModal(false);
    
    alert('Hospital application submitted successfully! It will be reviewed by our admin team.');
  };

  const handleApproveHospital = (hospitalId) => {
    const hospital = pendingHospitals.find(h => h.id === hospitalId);
    if (hospital) {
      const approvedHospital = {
        ...hospital,
        status: 'approved',
        approvedAt: new Date().toISOString().split('T')[0],
        approvedBy: currentUser.email,
        monthlyRevenue: hospital.estimatedMonthlyRevenue || 100000,
        platformFee: (hospital.estimatedMonthlyRevenue || 100000) * (revenueSettings.monthlyPercentage / 100),
        paymentStatus: 'current',
        lastPayment: new Date().toISOString().split('T')[0]
      };

      const updatedHospitals = [...hospitals, approvedHospital];
      const updatedPendingHospitals = pendingHospitals.filter(h => h.id !== hospitalId);

      setHospitals(updatedHospitals);
      setPendingHospitals(updatedPendingHospitals);
      localStorage.setItem('hospitals', JSON.stringify(updatedHospitals));
      localStorage.setItem('pendingHospitals', JSON.stringify(updatedPendingHospitals));

      alert(`Hospital "${hospital.name}" has been approved and is now officially listed!`);
    }
  };

  const handleRejectHospital = (hospitalId, reason = '') => {
    const hospital = pendingHospitals.find(h => h.id === hospitalId);
    if (hospital) {
      const updatedPendingHospitals = pendingHospitals.map(h => 
        h.id === hospitalId 
          ? { ...h, status: 'rejected', rejectionReason: reason, rejectedAt: new Date().toISOString().split('T')[0] }
          : h
      );
      setPendingHospitals(updatedPendingHospitals);
      localStorage.setItem('pendingHospitals', JSON.stringify(updatedPendingHospitals));

      alert(`Hospital "${hospital.name}" has been rejected.`);
    }
  };

  const handleSuspendHospital = (hospitalId) => {
    const updatedHospitals = hospitals.map(h => 
      h.id === hospitalId 
        ? { ...h, status: 'suspended', suspendedAt: new Date().toISOString().split('T')[0] }
        : h
    );
    setHospitals(updatedHospitals);
    localStorage.setItem('hospitals', JSON.stringify(updatedHospitals));
  };

  const handleReactivateHospital = (hospitalId) => {
    const updatedHospitals = hospitals.map(h => 
      h.id === hospitalId 
        ? { ...h, status: 'approved', reactivatedAt: new Date().toISOString().split('T')[0] }
        : h
    );
    setHospitals(updatedHospitals);
    localStorage.setItem('hospitals', JSON.stringify(updatedHospitals));
  };

  const updateRevenueSettings = () => {
    localStorage.setItem('revenueSettings', JSON.stringify(revenueSettings));
    alert('Revenue settings updated successfully!');
  };

  const calculateTotalRevenue = () => {
    return hospitals.reduce((total, hospital) => total + (hospital.platformFee || 0), 0);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return <CheckCircle className="text-green-500" size={20} />;
      case 'pending': return <Clock className="text-yellow-500" size={20} />;
      case 'rejected': return <XCircle className="text-red-500" size={20} />;
      case 'suspended': return <AlertTriangle className="text-orange-500" size={20} />;
      default: return <Clock className="text-gray-500" size={20} />;
    }
  };

  const getPaymentStatusBadge = (status) => {
    switch (status) {
      case 'current':
        return <span className="status-badge current">Current</span>;
      case 'overdue':
        return <span className="status-badge overdue">Overdue</span>;
      case 'suspended':
        return <span className="status-badge suspended">Suspended</span>;
      default:
        return <span className="status-badge pending">Pending</span>;
    }
  };

  const isAdminUser = () => {
    return currentUser.role === 'admin';
  };

  const isOwnerOfHospital = (hospital) => {
    return hospital.createdBy === currentUser.email;
  };

  const filteredHospitals = () => {
    const allHospitals = [...hospitals, ...pendingHospitals];
    return allHospitals.filter(hospital => {
      const matchesSearch = hospital.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           hospital.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           hospital.type.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filterStatus === 'all' || hospital.status === filterStatus;
      return matchesSearch && matchesFilter;
    });
  };

  const renderCreateHospitalModal = () => (
    <div className="modal-overlay">
      <div className="create-hospital-modal">
        <div className="modal-header">
          <h3>Create New Hospital</h3>
          <button className="close-btn" onClick={() => setShowCreateModal(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-content">
          <div className="form-section">
            <h4>Basic Information</h4>
            <div className="form-grid">
              <div className="form-group">
                <label>Hospital Name *</label>
                <input
                  type="text"
                  value={newHospital.name}
                  onChange={(e) => setNewHospital({...newHospital, name: e.target.value})}
                  placeholder="Enter hospital name"
                />
              </div>
              <div className="form-group">
                <label>Hospital Type</label>
                <select
                  value={newHospital.type}
                  onChange={(e) => setNewHospital({...newHospital, type: e.target.value})}
                >
                  {hospitalTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>
              <div className="form-group full-width">
                <label>Description</label>
                <textarea
                  value={newHospital.description}
                  onChange={(e) => setNewHospital({...newHospital, description: e.target.value})}
                  placeholder="Brief description of the hospital"
                  rows="3"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h4>Contact & Location</h4>
            <div className="form-grid">
              <div className="form-group full-width">
                <label>Address *</label>
                <input
                  type="text"
                  value={newHospital.address}
                  onChange={(e) => setNewHospital({...newHospital, address: e.target.value})}
                  placeholder="Street address"
                />
              </div>
              <div className="form-group">
                <label>Google Maps Link</label>
                <input
                  type="url"
                  value={newHospital.googleMapsLink}
                  onChange={(e) => setNewHospital({...newHospital, googleMapsLink: e.target.value})}
                  placeholder="https://maps.google.com/?q=..."
                />
              </div>
              <div className="form-group">
                <label>Latitude</label>
                <input
                  type="text"
                  value={newHospital.latitude}
                  onChange={(e) => setNewHospital({...newHospital, latitude: e.target.value})}
                  placeholder="e.g., 28.6139"
                />
              </div>
              <div className="form-group">
                <label>Longitude</label>
                <input
                  type="text"
                  value={newHospital.longitude}
                  onChange={(e) => setNewHospital({...newHospital, longitude: e.target.value})}
                  placeholder="e.g., 77.2090"
                />
              </div>
              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  value={newHospital.city}
                  onChange={(e) => setNewHospital({...newHospital, city: e.target.value})}
                  placeholder="City"
                />
              </div>
              <div className="form-group">
                <label>State</label>
                <input
                  type="text"
                  value={newHospital.state}
                  onChange={(e) => setNewHospital({...newHospital, state: e.target.value})}
                  placeholder="State"
                />
              </div>
              <div className="form-group">
                <label>ZIP Code</label>
                <input
                  type="text"
                  value={newHospital.zipCode}
                  onChange={(e) => setNewHospital({...newHospital, zipCode: e.target.value})}
                  placeholder="ZIP Code"
                />
              </div>
              <div className="form-group">
                <label>Phone *</label>
                <input
                  type="tel"
                  value={newHospital.phone}
                  onChange={(e) => setNewHospital({...newHospital, phone: e.target.value})}
                  placeholder="+1-555-0123"
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={newHospital.email}
                  onChange={(e) => setNewHospital({...newHospital, email: e.target.value})}
                  placeholder="hospital@example.com"
                />
              </div>
              <div className="form-group">
                <label>Website</label>
                <input
                  type="url"
                  value={newHospital.website}
                  onChange={(e) => setNewHospital({...newHospital, website: e.target.value})}
                  placeholder="www.hospital.com"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h4>Hospital Details</h4>
            <div className="form-grid">
              <div className="form-group">
                <label>Total Beds</label>
                <input
                  type="number"
                  value={newHospital.beds}
                  onChange={(e) => setNewHospital({...newHospital, beds: e.target.value})}
                  placeholder="Number of beds"
                />
              </div>
              <div className="form-group">
                <label>Founded Year</label>
                <input
                  type="number"
                  value={newHospital.founded}
                  onChange={(e) => setNewHospital({...newHospital, founded: e.target.value})}
                  placeholder="e.g., 1985"
                />
              </div>
              <div className="form-group full-width">
                <label>
                  <input
                    type="checkbox"
                    checked={newHospital.emergencyServices}
                    onChange={(e) => setNewHospital({...newHospital, emergencyServices: e.target.checked})}
                  />
                  <span>24/7 Emergency Services Available</span>
                </label>
              </div>
            </div>
          </div>

          <div className="form-section">
            <h4>Services & Specialties</h4>
            <div className="checkbox-grid">
              <div className="checkbox-section">
                <label>Medical Services</label>
                <div className="checkbox-list">
                  {availableServices.map(service => (
                    <label key={service} className="checkbox-item">
                      <input
                        type="checkbox"
                        checked={newHospital.services.includes(service)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewHospital({...newHospital, services: [...newHospital.services, service]});
                          } else {
                            setNewHospital({...newHospital, services: newHospital.services.filter(s => s !== service)});
                          }
                        }}
                      />
                      <span>{service}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="checkbox-section">
                <label>Facilities</label>
                <div className="checkbox-list">
                  {availableFacilities.map(facility => (
                    <label key={facility} className="checkbox-item">
                      <input
                        type="checkbox"
                        checked={newHospital.facilities.includes(facility)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewHospital({...newHospital, facilities: [...newHospital.facilities, facility]});
                          } else {
                            setNewHospital({...newHospital, facilities: newHospital.facilities.filter(f => f !== facility)});
                          }
                        }}
                      />
                      <span>{facility}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="modal-actions">
            <button className="btn-secondary" onClick={() => setShowCreateModal(false)}>
              Cancel
            </button>
            <button className="btn-primary" onClick={handleCreateHospital}>
              <Building2 size={16} />
              Submit for Approval
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderHospitalCard = (hospital) => (
    <div key={hospital.id} className={`hospital-card ${hospital.status}`}>
      <div className="hospital-header">
        <div className="hospital-info">
          <div className="hospital-icon">
            <Building2 size={32} />
          </div>
          <div>
            <h3>{hospital.name}</h3>
            <p className="hospital-type">{hospitalTypes.find(t => t.value === hospital.type)?.label}</p>
            <div className="hospital-location">
              <MapPin size={14} />
              <span>{hospital.city}, {hospital.state}</span>
            </div>
          </div>
        </div>
        <div className="hospital-status">
          {getStatusIcon(hospital.status)}
          <span className={`status-text ${hospital.status}`}>
            {hospital.status.charAt(0).toUpperCase() + hospital.status.slice(1)}
          </span>
        </div>
      </div>

      <div className="hospital-details">
        <div className="detail-item">
          <Phone size={14} />
          <span>{hospital.phone}</span>
        </div>
        {hospital.email && (
          <div className="detail-item">
            <Mail size={14} />
            <span>{hospital.email}</span>
          </div>
        )}
        {hospital.beds && (
          <div className="detail-item">
            <Bed size={14} />
            <span>{hospital.beds} beds</span>
          </div>
        )}
        {hospital.emergencyServices && (
          <div className="detail-item emergency">
            <Ambulance size={14} />
            <span>24/7 Emergency</span>
          </div>
        )}
      </div>

      {hospital.rating > 0 && (
        <div className="hospital-rating">
          <Star size={16} className="filled" />
          <span>{hospital.rating}/5</span>
          <span className="review-count">({hospital.totalReviews} reviews)</span>
        </div>
      )}

      {hospital.status === 'approved' && (
        <div className="revenue-info">
          <div className="revenue-item">
            <DollarSign size={14} />
            <span>Monthly Revenue: ${hospital.monthlyRevenue?.toLocaleString()}</span>
          </div>
          <div className="revenue-item platform-fee">
            <Receipt size={14} />
            <span>Platform Fee ({revenueSettings.monthlyPercentage}%): ${hospital.platformFee?.toLocaleString()}</span>
          </div>
          <div className="payment-status">
            {getPaymentStatusBadge(hospital.paymentStatus)}
          </div>
        </div>
      )}

      <div className="hospital-actions">
        <button
          className="btn-secondary"
          onClick={() => {
            setSelectedHospital(hospital);
            setShowDetailsModal(true);
          }}
        >
          <Eye size={16} />
          View Details
        </button>

        {hospital.status === 'pending' && isAdminUser() && (
          <>
            <button
              className="btn-success"
              onClick={() => handleApproveHospital(hospital.id)}
            >
              <CheckCircle size={16} />
              Approve
            </button>
            <button
              className="btn-danger"
              onClick={() => handleRejectHospital(hospital.id)}
            >
              <XCircle size={16} />
              Reject
            </button>
          </>
        )}

        {hospital.status === 'approved' && isAdminUser() && (
          <button
            className="btn-warning"
            onClick={() => handleSuspendHospital(hospital.id)}
          >
            <AlertTriangle size={16} />
            Suspend
          </button>
        )}

        {hospital.status === 'suspended' && isAdminUser() && (
          <button
            className="btn-success"
            onClick={() => handleReactivateHospital(hospital.id)}
          >
            <CheckCircle size={16} />
            Reactivate
          </button>
        )}

        {(isOwnerOfHospital(hospital) || isAdminUser()) && (
          <button className="btn-secondary">
            <Edit size={16} />
            Edit
          </button>
        )}
      </div>

      <div className="hospital-metadata">
        <span>Created: {new Date(hospital.createdAt).toLocaleDateString()}</span>
        {hospital.approvedAt && (
          <span>Approved: {new Date(hospital.approvedAt).toLocaleDateString()}</span>
        )}
      </div>
    </div>
  );

  const renderRevenueSettings = () => (
    <div className="revenue-settings-section">
      <h3>Revenue Settings</h3>
      <div className="settings-grid">
        <div className="setting-item">
          <label>Monthly Platform Fee Percentage</label>
          <div className="input-with-suffix">
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={revenueSettings.monthlyPercentage}
              onChange={(e) => setRevenueSettings({
                ...revenueSettings, 
                monthlyPercentage: parseFloat(e.target.value)
              })}
            />
            <span>%</span>
          </div>
        </div>
        <div className="setting-item">
          <label>Payment Due Date (Day of Month)</label>
          <input
            type="number"
            min="1"
            max="28"
            value={revenueSettings.paymentDueDate}
            onChange={(e) => setRevenueSettings({
              ...revenueSettings,
              paymentDueDate: parseInt(e.target.value)
            })}
          />
        </div>
        <div className="setting-item">
          <label>Grace Period (Days)</label>
          <input
            type="number"
            min="0"
            max="30"
            value={revenueSettings.gracePeriod}
            onChange={(e) => setRevenueSettings({
              ...revenueSettings,
              gracePeriod: parseInt(e.target.value)
            })}
          />
        </div>
        <div className="setting-item">
          <label>Late Fee ($)</label>
          <input
            type="number"
            min="0"
            value={revenueSettings.lateFee}
            onChange={(e) => setRevenueSettings({
              ...revenueSettings,
              lateFee: parseFloat(e.target.value)
            })}
          />
        </div>
      </div>
      <button className="btn-primary" onClick={updateRevenueSettings}>
        <Save size={16} />
        Update Settings
      </button>
    </div>
  );

  return (
    <div className="hospital-management-container">
      <div className="hospital-header">
        <div className="header-content">
          <div className="header-icon">
            <Building2 size={32} className="text-blue-500" />
          </div>
          <div>
            <h1>Hospital Management</h1>
            <p>Create, manage, and monitor hospital partnerships with revenue tracking</p>
          </div>
        </div>
        {!isAdminUser() && (
          <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
            <Plus size={16} />
            Create Hospital
          </button>
        )}
      </div>

      <div className="hospital-stats">
        <div className="stat-card">
          <div className="stat-icon approved">
            <CheckCircle size={24} />
          </div>
          <div className="stat-content">
            <h3>{hospitals.length}</h3>
            <p>Approved Hospitals</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon pending">
            <Clock size={24} />
          </div>
          <div className="stat-content">
            <h3>{pendingHospitals.length}</h3>
            <p>Pending Approval</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon revenue">
            <DollarSign size={24} />
          </div>
          <div className="stat-content">
            <h3>${calculateTotalRevenue().toLocaleString()}</h3>
            <p>Monthly Platform Revenue</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon percentage">
            <TrendingUp size={24} />
          </div>
          <div className="stat-content">
            <h3>{revenueSettings.monthlyPercentage}%</h3>
            <p>Platform Fee Rate</p>
          </div>
        </div>
      </div>

      <div className="hospital-tabs">
        <button
          className={`tab-button ${activeTab === 'my-hospitals' ? 'active' : ''}`}
          onClick={() => setActiveTab('my-hospitals')}
        >
          <Building2 size={18} />
          All Hospitals
        </button>
        {isAdminUser() && (
          <>
            <button
              className={`tab-button ${activeTab === 'pending' ? 'active' : ''}`}
              onClick={() => setActiveTab('pending')}
            >
              <Clock size={18} />
              Pending Approval ({pendingHospitals.filter(h => h.status === 'pending').length})
            </button>
            <button
              className={`tab-button ${activeTab === 'revenue' ? 'active' : ''}`}
              onClick={() => setActiveTab('revenue')}
            >
              <DollarSign size={18} />
              Revenue Management
            </button>
            <button
              className={`tab-button ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <Settings size={18} />
              Platform Settings
            </button>
          </>
        )}
      </div>

      <div className="hospital-content">
        {(activeTab === 'my-hospitals' || activeTab === 'pending') && (
          <div className="hospitals-section">
            <div className="section-controls">
              <div className="search-filter-bar">
                <div className="search-box">
                  <Search size={20} />
                  <input
                    type="text"
                    placeholder="Search hospitals..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Status</option>
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                  <option value="rejected">Rejected</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>

            <div className="hospitals-grid">
              {activeTab === 'my-hospitals' && filteredHospitals().map(renderHospitalCard)}
              {activeTab === 'pending' && pendingHospitals.filter(h => h.status === 'pending').map(renderHospitalCard)}
            </div>
          </div>
        )}

        {activeTab === 'revenue' && isAdminUser() && (
          <div className="revenue-section">
            <div className="revenue-overview">
              <h3>Revenue Overview</h3>
              <div className="revenue-stats">
                <div className="revenue-stat-card">
                  <h4>Total Monthly Revenue</h4>
                  <p className="amount">${calculateTotalRevenue().toLocaleString()}</p>
                </div>
                <div className="revenue-stat-card">
                  <h4>Active Hospitals</h4>
                  <p className="count">{hospitals.filter(h => h.status === 'approved').length}</p>
                </div>
                <div className="revenue-stat-card">
                  <h4>Average Fee per Hospital</h4>
                  <p className="amount">
                    ${hospitals.length > 0 ? (calculateTotalRevenue() / hospitals.length).toLocaleString() : '0'}
                  </p>
                </div>
              </div>
            </div>

            <div className="hospital-revenue-list">
              <h3>Hospital Revenue Details</h3>
              <div className="revenue-table">
                <div className="table-header">
                  <span>Hospital</span>
                  <span>Monthly Revenue</span>
                  <span>Platform Fee</span>
                  <span>Payment Status</span>
                  <span>Last Payment</span>
                </div>
                {hospitals.map(hospital => (
                  <div key={hospital.id} className="table-row">
                    <div className="hospital-cell">
                      <strong>{hospital.name}</strong>
                      <span>{hospital.city}, {hospital.state}</span>
                    </div>
                    <span className="revenue-cell">${hospital.monthlyRevenue?.toLocaleString()}</span>
                    <span className="fee-cell">${hospital.platformFee?.toLocaleString()}</span>
                    <div className="status-cell">
                      {getPaymentStatusBadge(hospital.paymentStatus)}
                    </div>
                    <span className="date-cell">
                      {hospital.lastPayment ? new Date(hospital.lastPayment).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && isAdminUser() && renderRevenueSettings()}
      </div>

      {showCreateModal && renderCreateHospitalModal()}

      {showDetailsModal && selectedHospital && (
        <div className="modal-overlay">
          <div className="hospital-details-modal">
            <div className="modal-header">
              <h3>{selectedHospital.name}</h3>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="hospital-detail-content">
              <div className="detail-section">
                <h4>Basic Information</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <strong>Type:</strong>
                    <span>{hospitalTypes.find(t => t.value === selectedHospital.type)?.label}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Address:</strong>
                    <span>{selectedHospital.address}, {selectedHospital.city}, {selectedHospital.state}</span>
                  </div>
                  <div className="detail-item">
                    <strong>Phone:</strong>
                    <span>{selectedHospital.phone}</span>
                  </div>
                  {selectedHospital.website && (
                    <div className="detail-item">
                      <strong>Website:</strong>
                      <span>{selectedHospital.website}</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="detail-section">
                <h4>Services</h4>
                <div className="services-list">
                  {selectedHospital.services.map(service => (
                    <span key={service} className="service-tag">{service}</span>
                  ))}
                </div>
              </div>

              <div className="detail-section">
                <h4>Facilities</h4>
                <div className="facilities-list">
                  {selectedHospital.facilities.map(facility => (
                    <span key={facility} className="facility-tag">{facility}</span>
                  ))}
                </div>
              </div>

              {selectedHospital.description && (
                <div className="detail-section">
                  <h4>Description</h4>
                  <p>{selectedHospital.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HospitalManagement;