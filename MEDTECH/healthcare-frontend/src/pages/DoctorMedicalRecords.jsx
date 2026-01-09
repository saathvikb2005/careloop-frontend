import React, { useEffect, useState } from "react";
import { FileText, Download, Eye, Calendar, User, ClipboardList } from "lucide-react";
import "./DoctorMedicalRecords.css";

function DoctorMedicalRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = () => {
    setLoading(true);
    
    // Get current doctor ID
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const currentDoctorId = currentUser.id || localStorage.getItem('userId') || '2';
    
    // Load appointments for this doctor
    const allAppointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const doctorAppointments = allAppointments.filter(
      apt => apt.doctor_id == currentDoctorId
    );
    
    // Load health records and filter by doctor's patients
    const healthRecords = JSON.parse(localStorage.getItem('healthRecords') || '[]');
    const patientIds = [...new Set(doctorAppointments.map(apt => apt.patient_id || apt.user_id))];
    
    const patientRecords = healthRecords.filter(record => 
      patientIds.includes(record.patient_id) || 
      doctorAppointments.some(apt => 
        (apt.id || apt.appointment_id) === record.appointment_id
      )
    );
    
    setRecords(patientRecords);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="doctor-medical-records-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading medical records...</p>
        </div>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="doctor-medical-records-container">
        <div className="records-header">
          <h2>Patient Medical Records</h2>
          <p>View all medical records from your patients</p>
        </div>
        <div className="empty-state">
          <FileText size={64} className="empty-icon" />
          <h3>No Medical Records</h3>
          <p>Patient medical records will appear here once you add comments or upload reports</p>
        </div>
      </div>
    );
  }

  return (
    <div className="doctor-medical-records-container">
      <div className="records-header">
        <h2>Patient Medical Records</h2>
        <p>View all medical records from your patients</p>
      </div>

      <div className="records-grid">
        {records.map((record) => (
          <div key={record.id} className="record-card">
            <div className="record-icon">
              <FileText size={32} />
            </div>
            <div className="record-info">
              <h3>{record.title || record.document_name || 'Medical Record'}</h3>
              <div className="record-meta">
                <span>
                  <Calendar size={14} />
                  {new Date(record.date || record.created_at).toLocaleDateString()}
                </span>
                {record.doctor_name && (
                  <span>
                    <User size={14} />
                    {record.doctor_name}
                  </span>
                )}
              </div>
              {record.description && (
                <p className="record-description">{record.description}</p>
              )}
              {record.category && (
                <span className="record-category">{record.category}</span>
              )}
            </div>
            <div className="record-actions">
              <button className="btn-icon" title="View">
                <Eye size={16} />
              </button>
              <button className="btn-icon" title="Download">
                <Download size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {records.length === 0 && (
        <div className="placeholder-container">
          <ClipboardList size={64} className="placeholder-icon" />
          <h3>Medical Records</h3>
          <p>Access and update patient medical records.</p>
        </div>
      )}
    </div>
  );
}

export default DoctorMedicalRecords;
