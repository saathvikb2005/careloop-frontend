import React, { useState, useEffect } from 'react';
import { Phone, MapPin, AlertCircle, User, Clock, Heart, Ambulance, Shield } from 'lucide-react';
import './EmergencyServices.css';

const EmergencyServices = () => {
  const [location, setLocation] = useState(null);
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [nearbyHospitals, setNearbyHospitals] = useState([]);

  useEffect(() => {
    getCurrentLocation();
    loadEmergencyContacts();
    loadNearbyHospitals();
  }, []);

  const getCurrentLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  };

  const loadEmergencyContacts = () => {
    // Mock data - replace with API call
    setEmergencyContacts([
      {
        id: 1,
        name: 'Rajesh Kumar',
        relationship: 'Son',
        phone: '+91 98765 43210',
        isPrimary: true
      },
      {
        id: 2,
        name: 'Dr. Sharma',
        relationship: 'Family Doctor',
        phone: '+91 98765 43211',
        isPrimary: false
      },
      {
        id: 3,
        name: 'Priya Kumar',
        relationship: 'Daughter',
        phone: '+91 98765 43212',
        isPrimary: false
      }
    ]);
  };

  const loadNearbyHospitals = () => {
    // Mock data - replace with API call
    setNearbyHospitals([
      {
        id: 1,
        name: 'City General Hospital',
        distance: '2.3 km',
        phone: '+91 80-12345678',
        emergency: true,
        address: '123 Main Street, Bangalore'
      },
      {
        id: 2,
        name: 'Apollo Hospital',
        distance: '3.5 km',
        phone: '+91 80-23456789',
        emergency: true,
        address: '456 Ring Road, Bangalore'
      }
    ]);
  };

  const callEmergency = (number, name) => {
    if (confirm(`Call ${name}?\n${number}`)) {
      window.location.href = `tel:${number}`;
    }
  };

  const sendSOSAlert = async () => {
    if (!confirm('Send SOS Alert to all emergency contacts?')) return;

    try {
      await fetch('/api/emergency/sos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: localStorage.getItem('userId'),
          location: location,
          timestamp: new Date().toISOString()
        })
      });
      alert('SOS Alert sent to all emergency contacts!');
    } catch (error) {
      console.error('Failed to send SOS:', error);
    }
  };

  return (
    <div className="emergency-services">
      <div className="emergency-header">
        <AlertCircle size={48} className="emergency-icon" />
        <h1>Emergency Services</h1>
        <p>Quick access to emergency contacts and services</p>
      </div>

      {/* SOS Button */}
      <div className="sos-section">
        <button className="sos-button" onClick={sendSOSAlert}>
          <AlertCircle size={64} />
          <span>SOS</span>
          <p>Tap to alert all contacts</p>
        </button>
      </div>

      {/* Emergency Service Numbers - First Priority */}
      <div className="emergency-numbers-section">
        <h2>
          <Ambulance size={28} />
          Emergency Services
        </h2>
        <div className="emergency-numbers-grid">
          <div className="emergency-number-card critical">
            <div className="card-icon">
              <Ambulance size={40} />
            </div>
            <div className="card-content">
              <h3>Ambulance</h3>
              <p className="number">108</p>
              <p className="description">24/7 Emergency Ambulance</p>
            </div>
            <button 
              className="call-btn emergency"
              onClick={() => callEmergency('108', 'Ambulance')}
            >
              <Phone size={24} />
              Call Now
            </button>
          </div>

          <div className="emergency-number-card critical">
            <div className="card-icon">
              <Shield size={40} />
            </div>
            <div className="card-content">
              <h3>Police</h3>
              <p className="number">100</p>
              <p className="description">Emergency Police Services</p>
            </div>
            <button 
              className="call-btn emergency"
              onClick={() => callEmergency('100', 'Police')}
            >
              <Phone size={24} />
              Call Now
            </button>
          </div>

          <div className="emergency-number-card critical">
            <div className="card-icon">
              <Heart size={40} />
            </div>
            <div className="card-content">
              <h3>Medical Emergency</h3>
              <p className="number">102</p>
              <p className="description">Medical Emergency Helpline</p>
            </div>
            <button 
              className="call-btn emergency"
              onClick={() => callEmergency('102', 'Medical Emergency')}
            >
              <Phone size={24} />
              Call Now
            </button>
          </div>
        </div>
      </div>

      {/* Personal Emergency Contacts - Second Priority */}
      <div className="contacts-section">
        <h2>
          <User size={28} />
          Your Emergency Contacts
        </h2>
        <div className="contacts-grid">
          {emergencyContacts.map(contact => (
            <div key={contact.id} className={`contact-card ${contact.isPrimary ? 'primary' : ''}`}>
              <div className="contact-avatar">
                <User size={32} />
                {contact.isPrimary && <span className="primary-badge">Primary</span>}
              </div>
              <div className="contact-info">
                <h3>{contact.name}</h3>
                <p className="relationship">{contact.relationship}</p>
                <p className="phone-number">{contact.phone}</p>
              </div>
              <button 
                className="call-btn"
                onClick={() => callEmergency(contact.phone, contact.name)}
              >
                <Phone size={20} />
                Call
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Nearby Hospitals */}
      <div className="hospitals-section">
        <h2>
          <MapPin size={28} />
          Nearby Hospitals
        </h2>
        <div className="hospitals-list">
          {nearbyHospitals.map(hospital => (
            <div key={hospital.id} className="hospital-card">
              <div className="hospital-icon">
                <Heart size={32} color="#e74c3c" />
              </div>
              <div className="hospital-info">
                <h3>{hospital.name}</h3>
                <p className="address">{hospital.address}</p>
                <div className="hospital-details">
                  <span className="distance">
                    <MapPin size={16} />
                    {hospital.distance}
                  </span>
                  <span className="emergency-badge">24/7 Emergency</span>
                </div>
              </div>
              <div className="hospital-actions">
                <button 
                  className="call-btn"
                  onClick={() => callEmergency(hospital.phone, hospital.name)}
                >
                  <Phone size={20} />
                  Call
                </button>
                <button 
                  className="directions-btn"
                  onClick={() => window.open(`https://maps.google.com/?q=${hospital.address}`, '_blank')}
                >
                  <MapPin size={20} />
                  Directions
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Location Display */}
      {location && (
        <div className="location-section">
          <MapPin size={20} />
          <span>Your current location is being tracked for emergency services</span>
        </div>
      )}

      {/* Emergency Instructions */}
      <div className="instructions-section">
        <h3>In Case of Emergency:</h3>
        <ol className="instructions-list">
          <li>Stay calm and assess the situation</li>
          <li>Call 108 for ambulance or 102 for medical emergency</li>
          <li>If needed, use the SOS button to alert all contacts</li>
          <li>Provide clear location information</li>
          <li>Follow dispatcher instructions carefully</li>
        </ol>
      </div>
    </div>
  );
};

export default EmergencyServices;