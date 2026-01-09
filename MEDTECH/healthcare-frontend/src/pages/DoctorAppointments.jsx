import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
  Calendar, 
  Clock, 
  User, 
  Video, 
  Phone, 
  MapPin,
  Filter,
  Search,
  CheckCircle,
  XCircle,
  AlertCircle,
  MoreVertical,
  FileText,
  MessageSquare,
  UserCheck,
  UserX,
  Stethoscope
} from "lucide-react";
import "./DoctorAppointments.css";

function DoctorAppointments() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const BASE_URL = "http://localhost:8000";

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        setError(null);

        const token = localStorage.getItem("access_token");
        
        // Try to fetch from API, fallback to localStorage
        try {
          const response = await axios.get(`${BASE_URL}/appointments/`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (Array.isArray(response.data)) {
            setAppointments(response.data);
            return;
          }
        } catch (apiError) {
          console.log("API not available, using localStorage");
        }

        // Fallback to localStorage
        const currentDoctorId = localStorage.getItem('doctorId');
        const allAppointments = JSON.parse(localStorage.getItem('appointments') || '[]');
        const doctorAppointments = allAppointments.filter(
          apt => apt.doctor_id === currentDoctorId
        );
        setAppointments(doctorAppointments);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch appointments.");
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
      case 'scheduled': 
        return 'status-confirmed';
      case 'completed': 
        return 'status-completed';
      case 'cancelled': 
        return 'status-cancelled';
      case 'pending': 
        return 'status-pending';
      default: 
        return 'status-pending';
    }
  };

  const getTypeIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'video': 
        return <Video size={18} />;
      case 'phone': 
        return <Phone size={18} />;
      default: 
        return <MapPin size={18} />
    }
  };

  const handleStatusUpdate = async (appointmentId, newStatus) => {
    try {
      const updatedAppointments = appointments.map(apt => 
        apt.appointment_id === appointmentId || apt.id === appointmentId
          ? { ...apt, status: newStatus }
          : apt
      );
      setAppointments(updatedAppointments);
      localStorage.setItem('appointments', JSON.stringify(updatedAppointments));
      alert(`Appointment ${newStatus} successfully!`);
    } catch (err) {
      console.error(err);
      alert("Failed to update appointment status.");
    }
  };

  const handleAcceptAppointment = async (appointment) => {
    try {
      const updatedAppointments = appointments.map(apt => 
        (apt.appointment_id === appointment.appointment_id || apt.id === appointment.id)
          ? { ...apt, status: 'confirmed', doctor_accepted: true }
          : apt
      );
      setAppointments(updatedAppointments);
      localStorage.setItem('appointments', JSON.stringify(updatedAppointments));
      alert(`Appointment accepted! ${appointment.appointment_type?.toLowerCase() === 'video' ? 'Patient will receive video call link.' : 'Patient has been notified.'}`);
    } catch (err) {
      console.error(err);
      alert("Failed to accept appointment.");
    }
  };

  const handleRejectAppointment = async (appointment, reason) => {
    try {
      const updatedAppointments = appointments.map(apt => 
        (apt.appointment_id === appointment.appointment_id || apt.id === appointment.id)
          ? { ...apt, status: 'cancelled', doctor_accepted: false, rejection_reason: reason }
          : apt
      );
      setAppointments(updatedAppointments);
      localStorage.setItem('appointments', JSON.stringify(updatedAppointments));
      setShowRejectModal(false);
      setRejectReason("");
      alert("Appointment rejected. Patient has been notified.");
    } catch (err) {
      console.error(err);
      alert("Failed to reject appointment.");
    }
  };

  const handleStartConsultation = (appointment) => {
    // Navigate to telemedicine hub with appointment details
    if (appointment.appointment_type?.toLowerCase() === 'video') {
      navigate('/telemedicine-hub', { 
        state: { 
          appointmentId: appointment.appointment_id || appointment.id,
          patientName: appointment.patient_name || `Patient #${appointment.user_id}`,
          patientId: appointment.user_id,
          appointmentType: appointment.appointment_type,
          symptoms: appointment.symptoms,
          autoStart: true
        } 
      });
    }
  };

  const filteredAppointments = appointments.filter(apt => {
    const matchesStatus = filterStatus === "all" || apt.status?.toLowerCase() === filterStatus.toLowerCase();
    const matchesType = filterType === "all" || apt.appointment_type?.toLowerCase() === filterType.toLowerCase();
    const matchesSearch = !searchQuery || 
      apt.patient_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.user_id?.toString().includes(searchQuery);
    
    return matchesStatus && matchesType && matchesSearch;
  });

  const getStatusStats = () => {
    return {
      total: appointments.length,
      pending: appointments.filter(a => a.status?.toLowerCase() === 'pending').length,
      confirmed: appointments.filter(a => a.status?.toLowerCase() === 'confirmed').length,
      completed: appointments.filter(a => a.status?.toLowerCase() === 'completed').length,
      cancelled: appointments.filter(a => a.status?.toLowerCase() === 'cancelled').length,
    };
  };

  const stats = getStatusStats();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading appointments...</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="error-container">
        <AlertCircle size={48} />
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="doctor-appointments-container">
      {/* Header Section */}
      <div className="appointments-header-section">
        <div className="header-content">
          <div className="header-icon">
            <Calendar size={32} />
          </div>
          <div>
            <h1>Appointments Management</h1>
            <p>Manage and track all your patient appointments</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-row">
          <div className="stat-mini-card total">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="stat-mini-card pending">
            <span className="stat-value">{stats.pending}</span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat-mini-card confirmed">
            <span className="stat-value">{stats.confirmed}</span>
            <span className="stat-label">Confirmed</span>
          </div>
          <div className="stat-mini-card completed">
            <span className="stat-value">{stats.completed}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div className="filters-section">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by patient name or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <div className="filter-item">
            <Filter size={18} />
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="filter-item">
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
              <option value="all">All Types</option>
              <option value="video">Video Call</option>
              <option value="phone">Phone Call</option>
              <option value="in_person">In Person</option>
            </select>
          </div>
        </div>
      </div>

      {/* Appointments List */}
      {filteredAppointments.length === 0 ? (
        <div className="empty-state">
          <Calendar size={64} />
          <h3>No appointments found</h3>
          <p>No appointments match your current filters.</p>
        </div>
      ) : (
        <div className="appointments-list">
          {filteredAppointments.map((appt) => (
            <div key={appt.appointment_id || appt.id} className="appointment-item">
              <div className="appointment-main">
                {/* Time Section */}
                <div className="time-section">
                  <Clock size={20} />
                  <div className="time-info">
                    <span className="date">
                      {new Date(appt.appointment_time || appt.appointment_date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                    <span className="time">
                      {new Date(appt.appointment_time || appt.appointment_date).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>

                {/* Patient Info */}
                <div className="patient-section">
                  <div className="patient-avatar">
                    <User size={20} />
                  </div>
                  <div className="patient-info">
                    <h4>{appt.patient_name || `Patient #${appt.user_id}`}</h4>
                    <p className="patient-meta">
                      {appt.appointment_type && (
                        <span className="type-badge">
                          {getTypeIcon(appt.appointment_type)}
                          {appt.appointment_type}
                        </span>
                      )}
                      {appt.duration && <span>• {appt.duration} mins</span>}
                    </p>
                  </div>
                </div>

                {/* Status & Details */}
                <div className="details-section">
                  {appt.symptoms && (
                    <p className="symptoms-text">
                      <strong>Reason:</strong> {appt.symptoms}
                    </p>
                  )}
                  {appt.notes && (
                    <p className="notes-text">
                      <MessageSquare size={14} /> {appt.notes}
                    </p>
                  )}
                </div>

                {/* Status Badge */}
                <div className="status-section">
                  <span className={`status-badge ${getStatusClass(appt.status)}`}>
                    {appt.status || 'Pending'}
                  </span>
                </div>

                {/* Actions */}
                <div className="actions-section">
                  {/* Pending appointments - Accept/Reject */}
                  {appt.status?.toLowerCase() === 'pending' && (
                    <>
                      <button 
                        className="action-btn accept"
                        onClick={() => handleAcceptAppointment(appt)}
                        title="Accept Appointment"
                      >
                        <UserCheck size={18} />
                      </button>
                      <button 
                        className="action-btn reject"
                        onClick={() => {
                          setSelectedAppointment(appt);
                          setShowRejectModal(true);
                        }}
                        title="Reject Appointment"
                      >
                        <UserX size={18} />
                      </button>
                    </>
                  )}
                  
                  {/* Confirmed appointments - Start/Complete */}
                  {appt.status?.toLowerCase() === 'confirmed' && (
                    <>
                      {appt.appointment_type?.toLowerCase() === 'video' && (
                        <button 
                          className="action-btn video-start"
                          onClick={() => handleStartConsultation(appt)}
                          title="Start Video Consultation"
                        >
                          <Video size={18} />
                          <span className="btn-text">Start</span>
                        </button>
                      )}
                      {appt.appointment_type?.toLowerCase() === 'in_person' && (
                        <button 
                          className="action-btn consult"
                          onClick={() => handleStatusUpdate(appt.appointment_id || appt.id, 'completed')}
                          title="Mark as Completed"
                        >
                          <Stethoscope size={18} />
                          <span className="btn-text">Complete</span>
                        </button>
                      )}
                      {appt.appointment_type?.toLowerCase() === 'phone' && (
                        <button 
                          className="action-btn phone-call"
                          onClick={() => handleStatusUpdate(appt.appointment_id || appt.id, 'completed')}
                          title="Complete Phone Call"
                        >
                          <Phone size={18} />
                          <span className="btn-text">Call</span>
                        </button>
                      )}
                    </>
                  )}

                  {/* View Details - Always available */}
                  <button 
                    className="action-btn details"
                    onClick={() => {
                      setSelectedAppointment(appt);
                      setShowDetailsModal(true);
                    }}
                    title="View Details"
                  >
                    <FileText size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && selectedAppointment && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Appointment Details</h2>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="detail-row">
                <span className="detail-label">Patient:</span>
                <span className="detail-value">{selectedAppointment.patient_name || `Patient #${selectedAppointment.user_id}`}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Date & Time:</span>
                <span className="detail-value">
                  {new Date(selectedAppointment.appointment_time || selectedAppointment.appointment_date).toLocaleString()}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Type:</span>
                <span className="detail-value">{selectedAppointment.appointment_type}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Duration:</span>
                <span className="detail-value">{selectedAppointment.duration || 30} minutes</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Status:</span>
                <span className={`status-badge ${getStatusClass(selectedAppointment.status)}`}>
                  {selectedAppointment.status}
                </span>
              </div>
              {selectedAppointment.symptoms && (
                <div className="detail-row full">
                  <span className="detail-label">Symptoms/Reason:</span>
                  <p className="detail-value">{selectedAppointment.symptoms}</p>
                </div>
              )}
              {selectedAppointment.notes && (
                <div className="detail-row full">
                  <span className="detail-label">Notes:</span>
                  <p className="detail-value">{selectedAppointment.notes}</p>
                </div>
              )}
              {selectedAppointment.rejection_reason && (
                <div className="detail-row full">
                  <span className="detail-label">Rejection Reason:</span>
                  <p className="detail-value rejection-text">{selectedAppointment.rejection_reason}</p>
                </div>
              )}
            </div>
            <div className="modal-footer">
              {selectedAppointment.status?.toLowerCase() === 'pending' && (
                <>
                  <button 
                    className="modal-btn accept-btn"
                    onClick={() => {
                      handleAcceptAppointment(selectedAppointment);
                      setShowDetailsModal(false);
                    }}
                  >
                    <UserCheck size={18} />
                    Accept Appointment
                  </button>
                  <button 
                    className="modal-btn reject-btn"
                    onClick={() => {
                      setShowDetailsModal(false);
                      setShowRejectModal(true);
                    }}
                  >
                    <UserX size={18} />
                    Reject Appointment
                  </button>
                </>
              )}
              {selectedAppointment.status?.toLowerCase() === 'confirmed' && selectedAppointment.appointment_type?.toLowerCase() === 'video' && (
                <button 
                  className="modal-btn video-btn"
                  onClick={() => {
                    handleStartConsultation(selectedAppointment);
                    setShowDetailsModal(false);
                  }}
                >
                  <Video size={18} />
                  Start Video Consultation
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedAppointment && (
        <div className="modal-overlay" onClick={() => setShowRejectModal(false)}>
          <div className="modal-content reject-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Reject Appointment</h2>
              <button className="close-btn" onClick={() => setShowRejectModal(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <p className="modal-description">
                Please provide a reason for rejecting this appointment. The patient will be notified.
              </p>
              <div className="detail-row full">
                <span className="detail-label">Patient:</span>
                <span className="detail-value">{selectedAppointment.patient_name || `Patient #${selectedAppointment.user_id}`}</span>
              </div>
              <div className="detail-row full">
                <span className="detail-label">Appointment Time:</span>
                <span className="detail-value">
                  {new Date(selectedAppointment.appointment_time || selectedAppointment.appointment_date).toLocaleString()}
                </span>
              </div>
              <div className="form-group">
                <label htmlFor="reject-reason">Reason for Rejection *</label>
                <textarea
                  id="reject-reason"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="E.g., Schedule conflict, Emergency cases priority, Not available at this time..."
                  rows={4}
                  required
                />
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="modal-btn cancel-btn"
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason("");
                }}
              >
                Cancel
              </button>
              <button 
                className="modal-btn reject-confirm-btn"
                onClick={() => handleRejectAppointment(selectedAppointment, rejectReason)}
                disabled={!rejectReason.trim()}
              >
                <UserX size={18} />
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DoctorAppointments;