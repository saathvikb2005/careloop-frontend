import React, { useState, useEffect } from 'react';
import { Search, Filter, User, Calendar, Phone, Mail, FileText, Eye, Edit, Plus, Clock, Activity } from 'lucide-react';
import PrescriptionWriter from './PrescriptionWriter';
import './DoctorPatients.css';

const DoctorPatients = () => {
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showPatientDetails, setShowPatientDetails] = useState(false);
  const [showPrescriptionWriter, setShowPrescriptionWriter] = useState(false);
  const [showAddNotes, setShowAddNotes] = useState(false);
  const [clinicalNote, setClinicalNote] = useState('');

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    filterPatients();
  }, [searchTerm, patients]);

  const loadPatients = async () => {
    // Mock data - replace with API call
    setPatients([
      {
        id: 1,
        name: 'Rajesh Kumar',
        age: 45,
        gender: 'Male',
        phone: '+91 98765 43210',
        email: 'rajesh@example.com',
        bloodGroup: 'O+',
        lastVisit: '2024-01-15',
        nextAppointment: '2024-02-20',
        conditions: ['Diabetes', 'Hypertension'],
        allergies: ['Penicillin'],
        medications: [
          { name: 'Metformin 500mg', frequency: '1-0-1' },
          { name: 'Lisinopril 10mg', frequency: '1-0-0' }
        ],
        vitals: {
          bp: '130/85',
          glucose: 125,
          weight: 75,
          height: 170
        },
        visits: 12,
        status: 'active'
      },
      {
        id: 2,
        name: 'Priya Sharma',
        age: 32,
        gender: 'Female',
        phone: '+91 98765 43211',
        email: 'priya@example.com',
        bloodGroup: 'A+',
        lastVisit: '2024-01-20',
        nextAppointment: '2024-02-15',
        conditions: ['Thyroid'],
        allergies: [],
        medications: [
          { name: 'Levothyroxine 50mcg', frequency: '1-0-0' }
        ],
        vitals: {
          bp: '120/80',
          glucose: 95,
          weight: 58,
          height: 162
        },
        visits: 8,
        status: 'active'
      }
    ]);
  };

  const filterPatients = () => {
    if (!searchTerm) {
      setFilteredPatients(patients);
      return;
    }

    const filtered = patients.filter(patient =>
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.phone.includes(searchTerm) ||
      patient.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredPatients(filtered);
  };

  const handleViewPatient = (patient) => {
    setSelectedPatient(patient);
    setShowPatientDetails(true);
  };

  const handleWritePrescription = (patient) => {
    setSelectedPatient(patient);
    setShowPrescriptionWriter(true);
  };

  const handleAddClinicalNote = async () => {
    try {
      // Save clinical note
      const note = {
        patientId: selectedPatient.id,
        note: clinicalNote,
        date: new Date().toISOString(),
        doctorId: localStorage.getItem('userId')
      };

      console.log('Saving clinical note:', note);
      alert('Clinical note added successfully!');
      setClinicalNote('');
      setShowAddNotes(false);
    } catch (error) {
      console.error('Failed to add note:', error);
    }
  };

  return (
    <div className="doctor-patients-page">
      <div className="page-header">
        <div>
          <h1>My Patients</h1>
          <p>Manage your patient records and consultations</p>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="search-filter-bar">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search patients by name, phone, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="filter-btn">
          <Filter size={20} />
          Filters
        </button>
      </div>

      {/* Patient Statistics */}
      <div className="stats-grid">
        <div className="stat-card">
          <User size={32} color="#3498db" />
          <div>
            <h3>{patients.length}</h3>
            <p>Total Patients</p>
          </div>
        </div>
        <div className="stat-card">
          <Activity size={32} color="#27ae60" />
          <div>
            <h3>{patients.filter(p => p.status === 'active').length}</h3>
            <p>Active Patients</p>
          </div>
        </div>
        <div className="stat-card">
          <Calendar size={32} color="#f39c12" />
          <div>
            <h3>{patients.filter(p => p.nextAppointment).length}</h3>
            <p>Upcoming Appointments</p>
          </div>
        </div>
      </div>

      {/* Patients List */}
      <div className="patients-list">
        {filteredPatients.length === 0 ? (
          <div className="empty-state">
            <User size={64} color="#bdc3c7" />
            <h3>No patients found</h3>
            <p>Try adjusting your search criteria</p>
          </div>
        ) : (
          filteredPatients.map(patient => (
            <div key={patient.id} className="patient-card">
              <div className="patient-header">
                <div className="patient-info">
                  <div className="patient-avatar">
                    <User size={32} />
                  </div>
                  <div>
                    <h3>{patient.name}</h3>
                    <p>{patient.age} years • {patient.gender} • {patient.bloodGroup}</p>
                  </div>
                </div>
                <span className={`status-badge ${patient.status}`}>
                  {patient.status}
                </span>
              </div>

              <div className="patient-details">
                <div className="detail-item">
                  <Phone size={16} />
                  <span>{patient.phone}</span>
                </div>
                <div className="detail-item">
                  <Mail size={16} />
                  <span>{patient.email}</span>
                </div>
                <div className="detail-item">
                  <Calendar size={16} />
                  <span>Last Visit: {new Date(patient.lastVisit).toLocaleDateString()}</span>
                </div>
                <div className="detail-item">
                  <Clock size={16} />
                  <span>{patient.visits} total visits</span>
                </div>
              </div>

              {patient.conditions.length > 0 && (
                <div className="conditions-section">
                  <strong>Conditions:</strong>
                  <div className="condition-tags">
                    {patient.conditions.map((condition, idx) => (
                      <span key={idx} className="condition-tag">{condition}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className="patient-actions">
                <button 
                  className="action-btn view"
                  onClick={() => handleViewPatient(patient)}
                >
                  <Eye size={18} />
                  View Details
                </button>
                <button 
                  className="action-btn prescription"
                  onClick={() => handleWritePrescription(patient)}
                >
                  <FileText size={18} />
                  Write Prescription
                </button>
                <button 
                  className="action-btn notes"
                  onClick={() => {
                    setSelectedPatient(patient);
                    setShowAddNotes(true);
                  }}
                >
                  <Plus size={18} />
                  Add Notes
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Patient Details Modal */}
      {showPatientDetails && selectedPatient && (
        <div className="modal-overlay" onClick={() => setShowPatientDetails(false)}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <h2>Patient Details - {selectedPatient.name}</h2>

            <div className="patient-full-details">
              {/* Personal Information */}
              <div className="details-section">
                <h3>Personal Information</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <strong>Age:</strong>
                    <span>{selectedPatient.age} years</span>
                  </div>
                  <div className="info-item">
                    <strong>Gender:</strong>
                    <span>{selectedPatient.gender}</span>
                  </div>
                  <div className="info-item">
                    <strong>Blood Group:</strong>
                    <span>{selectedPatient.bloodGroup}</span>
                  </div>
                  <div className="info-item">
                    <strong>Phone:</strong>
                    <span>{selectedPatient.phone}</span>
                  </div>
                  <div className="info-item">
                    <strong>Email:</strong>
                    <span>{selectedPatient.email}</span>
                  </div>
                </div>
              </div>

              {/* Medical History */}
              <div className="details-section">
                <h3>Medical History</h3>
                <div className="medical-info">
                  <div>
                    <strong>Conditions:</strong>
                    <ul>
                      {selectedPatient.conditions.map((condition, idx) => (
                        <li key={idx}>{condition}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <strong>Allergies:</strong>
                    <ul>
                      {selectedPatient.allergies.length > 0 ? (
                        selectedPatient.allergies.map((allergy, idx) => (
                          <li key={idx} className="allergy-item">{allergy}</li>
                        ))
                      ) : (
                        <li>None reported</li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Current Medications */}
              <div className="details-section">
                <h3>Current Medications</h3>
                <div className="medications-table">
                  {selectedPatient.medications.map((med, idx) => (
                    <div key={idx} className="medication-row">
                      <span className="med-name">{med.name}</span>
                      <span className="med-frequency">{med.frequency}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Vital Signs */}
              <div className="details-section">
                <h3>Latest Vital Signs</h3>
                <div className="vitals-grid">
                  <div className="vital-item">
                    <strong>Blood Pressure:</strong>
                    <span>{selectedPatient.vitals.bp} mmHg</span>
                  </div>
                  <div className="vital-item">
                    <strong>Blood Glucose:</strong>
                    <span>{selectedPatient.vitals.glucose} mg/dL</span>
                  </div>
                  <div className="vital-item">
                    <strong>Weight:</strong>
                    <span>{selectedPatient.vitals.weight} kg</span>
                  </div>
                  <div className="vital-item">
                    <strong>Height:</strong>
                    <span>{selectedPatient.vitals.height} cm</span>
                  </div>
                </div>
              </div>

              {/* Visit History */}
              <div className="details-section">
                <h3>Visit History</h3>
                <p>Last Visit: {new Date(selectedPatient.lastVisit).toLocaleDateString()}</p>
                <p>Total Visits: {selectedPatient.visits}</p>
                {selectedPatient.nextAppointment && (
                  <p>Next Appointment: {new Date(selectedPatient.nextAppointment).toLocaleDateString()}</p>
                )}
              </div>
            </div>

            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowPatientDetails(false)}>
                Close
              </button>
              <button 
                className="submit-btn"
                onClick={() => {
                  setShowPatientDetails(false);
                  handleWritePrescription(selectedPatient);
                }}
              >
                Write Prescription
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prescription Writer Modal */}
      {showPrescriptionWriter && selectedPatient && (
        <div className="modal-overlay" onClick={() => setShowPrescriptionWriter(false)}>
          <div className="modal-content extra-large" onClick={(e) => e.stopPropagation()}>
            <PrescriptionWriter
              patientId={selectedPatient.id}
              onSave={() => {
                setShowPrescriptionWriter(false);
                alert('Prescription saved successfully!');
              }}
              onClose={() => setShowPrescriptionWriter(false)}
            />
          </div>
        </div>
      )}

      {/* Add Clinical Notes Modal */}
      {showAddNotes && selectedPatient && (
        <div className="modal-overlay" onClick={() => setShowAddNotes(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Add Clinical Note - {selectedPatient.name}</h2>
            
            <div className="notes-form">
              <textarea
                value={clinicalNote}
                onChange={(e) => setClinicalNote(e.target.value)}
                placeholder="Enter clinical observations, diagnosis, treatment plan..."
                rows="10"
              />
              
              <div className="modal-actions">
                <button className="cancel-btn" onClick={() => setShowAddNotes(false)}>
                  Cancel
                </button>
                <button 
                  className="submit-btn"
                  onClick={handleAddClinicalNote}
                  disabled={!clinicalNote.trim()}
                >
                  Save Note
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorPatients;