// src/pages/Appointments.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  Video, 
  MapPin, 
  User, 
  Phone, 
  Mail, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Plus, 
  Edit, 
  Trash2,
  CreditCard
} from 'lucide-react';
import './Appointments.css';
import PaymentGateway from '../components/PaymentGateway';

const Appointments = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [bookingData, setBookingData] = useState({
    doctorId: '',
    date: '',
    time: '',
    type: 'in-person',
    reason: '',
    notes: ''
  });
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAppointment, setPaymentAppointment] = useState(null);

  useEffect(() => {
    loadAppointments();
    loadDoctors();
  }, []);

  const loadAppointments = async () => {
    // Mock data - replace with API call
    setAppointments([
      {
        id: 1,
        doctor: {
          id: 1,
          name: 'Dr. Rajesh Kumar',
          specialization: 'Cardiologist',
          image: null,
          phone: '+91 98765 43210',
          email: 'dr.rajesh@example.com'
        },
        date: '2024-02-15',
        time: '10:00 AM',
        type: 'in-person',
        status: 'confirmed',
        reason: 'Regular checkup',
        location: 'Apollo Hospital, Bangalore',
        payment: {
          amount: 500,
          status: 'paid'
        }
      },
      {
        id: 2,
        doctor: {
          id: 2,
          name: 'Dr. Priya Sharma',
          specialization: 'Dermatologist',
          image: null,
          phone: '+91 98765 43211',
          email: 'dr.priya@example.com'
        },
        date: '2024-02-20',
        time: '2:30 PM',
        type: 'video',
        status: 'pending',
        reason: 'Skin consultation',
        location: 'Online',
        payment: {
          amount: 400,
          status: 'pending'
        }
      }
    ]);
  };

  const loadDoctors = async () => {
    // Mock data
    setDoctors([
      { id: 1, name: 'Dr. Rajesh Kumar', specialization: 'Cardiologist', fee: 500 },
      { id: 2, name: 'Dr. Priya Sharma', specialization: 'Dermatologist', fee: 400 },
      { id: 3, name: 'Dr. Amit Patel', specialization: 'General Physician', fee: 300 }
    ]);
  };

  const handleBookAppointment = async () => {
    try {
      const newAppointment = {
        id: Date.now(),
        doctor: doctors.find(d => d.id === parseInt(bookingData.doctorId)),
        date: bookingData.date,
        time: bookingData.time,
        type: bookingData.type,
        status: 'pending',
        reason: bookingData.reason,
        location: bookingData.type === 'video' ? 'Online' : 'Hospital',
        payment: {
          amount: doctors.find(d => d.id === parseInt(bookingData.doctorId))?.fee || 0,
          status: 'pending'
        },
        notes: bookingData.notes
      };

      setAppointments([...appointments, newAppointment]);
      setShowBookingModal(false);
      setBookingData({ doctorId: '', date: '', time: '', type: 'in-person', reason: '', notes: '' });
      alert('Appointment booked successfully!');
    } catch (error) {
      console.error('Failed to book appointment:', error);
      alert('Failed to book appointment');
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;

    try {
      setAppointments(appointments.map(apt => 
        apt.id === appointmentId ? { ...apt, status: 'cancelled' } : apt
      ));
      alert('Appointment cancelled successfully');
    } catch (error) {
      console.error('Failed to cancel appointment:', error);
    }
  };

  const handleRescheduleAppointment = (appointment) => {
    setSelectedAppointment(appointment);
    setBookingData({
      doctorId: appointment.doctor.id,
      date: appointment.date,
      time: appointment.time,
      type: appointment.type,
      reason: appointment.reason,
      notes: appointment.notes || ''
    });
    setShowEditModal(true);
  };

  const handleUpdateAppointment = async () => {
    try {
      setAppointments(appointments.map(apt => 
        apt.id === selectedAppointment.id 
          ? { 
              ...apt, 
              date: bookingData.date,
              time: bookingData.time,
              type: bookingData.type,
              reason: bookingData.reason,
              notes: bookingData.notes,
              status: 'pending'
            }
          : apt
      ));
      setShowEditModal(false);
      setSelectedAppointment(null);
      alert('Appointment rescheduled successfully!');
    } catch (error) {
      console.error('Failed to reschedule appointment:', error);
    }
  };

  const handlePayNow = (appointment) => {
    setPaymentAppointment(appointment);
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = (paymentData) => {
    setAppointments(appointments.map(apt =>
      apt.id === paymentAppointment.id
        ? { ...apt, payment: { ...apt.payment, status: 'paid' }, status: 'confirmed' }
        : apt
    ));
    setShowPaymentModal(false);
    alert('Payment successful! Appointment confirmed.');
  };

  const filteredAppointments = appointments.filter(apt => {
    if (activeFilter === 'all') return true;
    return apt.status === activeFilter;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed': return <CheckCircle size={20} color="#27ae60" />;
      case 'pending': return <Clock size={20} color="#f39c12" />;
      case 'cancelled': return <XCircle size={20} color="#e74c3c" />;
      case 'completed': return <CheckCircle size={20} color="#3498db" />;
      default: return <AlertCircle size={20} color="#95a5a6" />;
    }
  };

  return (
    <div className="appointments-page">
      <div className="page-header">
        <div>
          <h1>My Appointments</h1>
          <p>Manage your healthcare appointments</p>
        </div>
        <button className="book-appointment-btn" onClick={() => navigate('/doctors/search')}>
          <Plus size={20} />
          Find Doctor & Book
        </button>
      </div>

      {/* Filters */}
      <div className="appointment-filters">
        <button 
          className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
          onClick={() => setActiveFilter('all')}
        >
          All ({appointments.length})
        </button>
        <button 
          className={`filter-btn ${activeFilter === 'confirmed' ? 'active' : ''}`}
          onClick={() => setActiveFilter('confirmed')}
        >
          Confirmed ({appointments.filter(a => a.status === 'confirmed').length})
        </button>
        <button 
          className={`filter-btn ${activeFilter === 'pending' ? 'active' : ''}`}
          onClick={() => setActiveFilter('pending')}
        >
          Pending ({appointments.filter(a => a.status === 'pending').length})
        </button>
        <button 
          className={`filter-btn ${activeFilter === 'cancelled' ? 'active' : ''}`}
          onClick={() => setActiveFilter('cancelled')}
        >
          Cancelled ({appointments.filter(a => a.status === 'cancelled').length})
        </button>
      </div>

      {/* Appointments List */}
      <div className="appointments-list">
        {filteredAppointments.length === 0 ? (
          <div className="empty-state">
            <Calendar size={64} color="#bdc3c7" />
            <h3>No appointments found</h3>
            <p>Book your first appointment to get started</p>
          </div>
        ) : (
          filteredAppointments.map(appointment => (
            <div key={appointment.id} className={`appointment-card status-${appointment.status}`}>
              <div className="appointment-header">
                <div className="doctor-info">
                  <div className="doctor-avatar">
                    <User size={32} />
                  </div>
                  <div>
                    <h3>{appointment.doctor.name}</h3>
                    <p className="specialization">{appointment.doctor.specialization}</p>
                  </div>
                </div>
                <div className="status-badge">
                  {getStatusIcon(appointment.status)}
                  <span>{appointment.status}</span>
                </div>
              </div>

              <div className="appointment-details">
                <div className="detail-row">
                  <Calendar size={18} />
                  <span>{new Date(appointment.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="detail-row">
                  <Clock size={18} />
                  <span>{appointment.time}</span>
                </div>
                <div className="detail-row">
                  {appointment.type === 'video' ? <Video size={18} /> : <MapPin size={18} />}
                  <span>{appointment.type === 'video' ? 'Video Consultation' : 'In-person Visit'}</span>
                </div>
                <div className="detail-row">
                  <MapPin size={18} />
                  <span>{appointment.location}</span>
                </div>
              </div>

              <div className="appointment-reason">
                <strong>Reason:</strong> {appointment.reason}
              </div>

              <div className="appointment-footer">
                <div className="payment-info">
                  <span className="amount">₹{appointment.payment.amount}</span>
                  <span className={`payment-status ${appointment.payment.status}`}>
                    {appointment.payment.status}
                  </span>
                </div>

                <div className="appointment-actions">
                  {appointment.payment.status === 'pending' && (
                    <button 
                      className="action-btn pay-btn"
                      onClick={() => handlePayNow(appointment)}
                    >
                      <CreditCard size={18} />
                      Pay Now
                    </button>
                  )}
                  {appointment.status === 'pending' || appointment.status === 'confirmed' ? (
                    <>
                      {appointment.type === 'video' && appointment.status === 'confirmed' && (
                        <button className="action-btn video-btn">
                          <Video size={18} />
                          Join Call
                        </button>
                      )}
                      <button 
                        className="action-btn reschedule-btn"
                        onClick={() => handleRescheduleAppointment(appointment)}
                      >
                        <Edit size={18} />
                        Reschedule
                      </button>
                      <button 
                        className="action-btn cancel-btn"
                        onClick={() => handleCancelAppointment(appointment.id)}
                      >
                        <Trash2 size={18} />
                        Cancel
                      </button>
                    </>
                  ) : null}
                  
                  <button className="action-btn contact-btn">
                    <Phone size={18} />
                    Contact
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="modal-overlay" onClick={() => setShowBookingModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Book New Appointment</h2>
            
            <div className="booking-form">
              <div className="form-field">
                <label>Select Doctor</label>
                <select
                  value={bookingData.doctorId}
                  onChange={(e) => setBookingData({...bookingData, doctorId: e.target.value})}
                  required
                >
                  <option value="">Choose a doctor...</option>
                  {doctors.map(doctor => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.name} - {doctor.specialization} (₹{doctor.fee})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label>Date</label>
                  <input
                    type="date"
                    value={bookingData.date}
                    onChange={(e) => setBookingData({...bookingData, date: e.target.value})}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Time</label>
                  <input
                    type="time"
                    value={bookingData.time}
                    onChange={(e) => setBookingData({...bookingData, time: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Appointment Type</label>
                <div className="radio-group">
                  <label>
                    <input
                      type="radio"
                      value="in-person"
                      checked={bookingData.type === 'in-person'}
                      onChange={(e) => setBookingData({...bookingData, type: e.target.value})}
                    />
                    In-person Visit
                  </label>
                  <label>
                    <input
                      type="radio"
                      value="video"
                      checked={bookingData.type === 'video'}
                      onChange={(e) => setBookingData({...bookingData, type: e.target.value})}
                    />
                    Video Consultation
                  </label>
                </div>
              </div>

              <div className="form-field">
                <label>Reason for Visit</label>
                <input
                  type="text"
                  value={bookingData.reason}
                  onChange={(e) => setBookingData({...bookingData, reason: e.target.value})}
                  placeholder="e.g., Regular checkup, Follow-up..."
                  required
                />
              </div>

              <div className="form-field">
                <label>Additional Notes</label>
                <textarea
                  value={bookingData.notes}
                  onChange={(e) => setBookingData({...bookingData, notes: e.target.value})}
                  placeholder="Any symptoms or additional information..."
                  rows="3"
                />
              </div>

              <div className="modal-actions">
                <button className="cancel-btn" onClick={() => setShowBookingModal(false)}>
                  Cancel
                </button>
                <button 
                  className="submit-btn"
                  onClick={handleBookAppointment}
                  disabled={!bookingData.doctorId || !bookingData.date || !bookingData.time || !bookingData.reason}
                >
                  Book Appointment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit/Reschedule Modal */}
      {showEditModal && selectedAppointment && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Reschedule Appointment</h2>
            
            <div className="booking-form">
              <div className="form-row">
                <div className="form-field">
                  <label>New Date</label>
                  <input
                    type="date"
                    value={bookingData.date}
                    onChange={(e) => setBookingData({...bookingData, date: e.target.value})}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className="form-field">
                  <label>New Time</label>
                  <input
                    type="time"
                    value={bookingData.time}
                    onChange={(e) => setBookingData({...bookingData, time: e.target.value})}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button className="cancel-btn" onClick={() => setShowEditModal(false)}>
                  Cancel
                </button>
                <button className="submit-btn" onClick={handleUpdateAppointment}>
                  Update Appointment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && paymentAppointment && (
        <div className="modal-overlay" onClick={() => setShowPaymentModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <PaymentGateway
              amount={paymentAppointment.payment.amount}
              appointmentId={paymentAppointment.id}
              onSuccess={handlePaymentSuccess}
              onFailure={(error) => {
                console.error('Payment failed:', error);
                alert('Payment failed. Please try again.');
              }}
              onClose={() => setShowPaymentModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
