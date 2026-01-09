import React, { useState, useEffect } from 'react';
import {
  Video,
  MessageSquare,
  Upload,
  Download,
  FileText,
  Calendar,
  Clock,
  User,
  Image,
  File,
  X,
  Shield,
  CheckCircle,
  Eye,
  Bell
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './TelemedicineHub.css';

const TelemedicineHub = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('consultations');
  const [activeConsultation, setActiveConsultation] = useState(null);
  const [isVideoCallActive, setIsVideoCallActive] = useState(false);
  const [videoSettings, setVideoSettings] = useState({
    camera: true,
    microphone: true,
    speaker: true,
    screenShare: false
  });
  
  const [consultations, setConsultations] = useState([]);
  const [doctorComments, setDoctorComments] = useState([]);
  const [documents, setDocuments] = useState([]);
  
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [selectedConsultationId, setSelectedConsultationId] = useState(null);

  useEffect(() => {
    loadTelemedicineData();
  }, []);

  const loadTelemedicineData = () => {
    // Load only video consultations from appointments
    const allAppointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const videoConsultations = allAppointments.filter(
      apt => apt.appointment_type === 'video' || apt.consultation_type === 'video'
    ).map(apt => ({
      id: apt.id || apt.appointment_id,
      doctor_id: apt.doctor_id,
      doctor_name: apt.doctor_name,
      doctor_specialty: apt.doctor_specialty,
      patient_name: apt.patient_name,
      scheduled_time: apt.appointment_time,
      status: apt.status,
      type: 'video',
      duration: 30,
      meet_link: apt.meet_link,
      appointment_date: apt.appointment_date,
      selected_time: apt.selected_time,
      notes: apt.reason_for_visit || 'Video consultation'
    }));
    setConsultations(videoConsultations);

    // Load doctor comments
    const savedComments = JSON.parse(localStorage.getItem('doctorComments') || '[]');
    setDoctorComments(savedComments);

    // Load medical reports/documents from doctors
    const savedDocuments = JSON.parse(localStorage.getItem('telemedicineDocuments') || '[]');
    setDocuments(savedDocuments);
  };

  const startVideoCall = (consultation) => {
    if (consultation.meet_link) {
      window.open(consultation.meet_link, '_blank');
    } else {
      alert('Meeting link not available for this consultation');
    }
  };

  const handleNewBooking = () => {
    navigate('/doctors/search');
  };

  const viewDoctorComments = (consultationId) => {
    setSelectedConsultationId(consultationId);
    setShowCommentsModal(true);
  };

  const saveDocumentToMedicalRecords = (document) => {
    // Save to health records (EnhancedHealthRecords uses 'healthRecords' key)
    const healthRecords = JSON.parse(localStorage.getItem('healthRecords') || '[]');
    
    const newRecord = {
      id: Date.now() + Math.random(),
      title: document.name || 'Telemedicine Document',
      type: 'consultation',
      date: document.uploaded_at || new Date().toISOString().split('T')[0],
      provider: document.doctor_name || 'Telemedicine Doctor',
      facility: 'Telemedicine Platform',
      category: 'Consultation',
      description: document.description || 'Medical document from video consultation',
      attachments: [document.name],
      tags: ['telemedicine', 'consultation', 'doctor-uploaded'],
      isPrivate: false,
      sharedWith: [],
      size: document.size || '0 MB',
      telemedicine_id: document.id // Track original telemedicine document
    };
    
    // Check if this document is already saved (prevent duplicates)
    const exists = healthRecords.some(record => record.telemedicine_id === document.id);
    
    if (!exists) {
      healthRecords.push(newRecord);
      localStorage.setItem('healthRecords', JSON.stringify(healthRecords));
      console.log('Document saved to Health Records:', newRecord);
    }
  };

  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files);
    const fileObjects = files.map(file => ({
      id: Date.now() + Math.random(),
      name: file.name,
      type: file.type,
      size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
      file: file
    }));
    setSelectedFiles(fileObjects);
  };

  const uploadDocument = (consultationId, description = '') => {
    if (selectedFiles.length === 0) return;

    const consultation = consultations.find(c => c.id === consultationId);
    
    const newDocuments = selectedFiles.map(file => ({
      id: `doc_${Date.now()}_${Math.random()}`,
      consultation_id: consultationId,
      appointment_id: consultationId,
      name: file.name,
      type: file.type,
      size: file.size,
      uploaded_by: 'Patient',
      doctor_name: consultation?.doctor_name || 'Unknown',
      doctor_specialty: consultation?.doctor_specialty || '',
      uploaded_at: new Date().toISOString(),
      url: '#',
      description: description || 'Patient uploaded document'
    }));

    const updatedDocuments = [...documents, ...newDocuments];
    setDocuments(updatedDocuments);
    localStorage.setItem('telemedicineDocuments', JSON.stringify(updatedDocuments));

    // Also save to medical records
    newDocuments.forEach(doc => saveDocumentToMedicalRecords(doc));

    setShowUploadModal(false);
    setSelectedFiles([]);
    alert('Document uploaded successfully and saved to Health Records!');
  };

  const getConsultationStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'scheduled': return 'text-blue-600 bg-blue-100';
      case 'upcoming': return 'text-yellow-600 bg-yellow-100';
      case 'completed': return 'text-gray-600 bg-gray-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };



  const renderConsultations = () => (
    <div className="consultations-section">
      <div className="section-header">
        <h3>Online Video Consultations</h3>
        <button className="btn-primary" onClick={handleNewBooking}>
          <Calendar size={16} />
          Book New Consultation
        </button>
      </div>

      {consultations.length === 0 ? (
        <div className="empty-state">
          <Video size={64} className="empty-icon" />
          <h3>No Video Consultations Yet</h3>
          <p>Book your first online consultation with a doctor</p>
          <button className="btn-primary" onClick={handleNewBooking}>
            <Calendar size={16} />
            Find a Doctor
          </button>
        </div>
      ) : (
        <div className="consultations-grid">
          {consultations.map(consultation => (
            <div key={consultation.id} className="consultation-card">
              <div className="consultation-header">
                <div className="doctor-info">
                  <div className="doctor-avatar">
                    <User size={32} />
                  </div>
                  <div>
                    <h4>{consultation.doctor_name}</h4>
                    <p>{consultation.doctor_specialty}</p>
                  </div>
                </div>
                <span className={`status-badge ${getConsultationStatusColor(consultation.status)}`}>
                  {consultation.status}
                </span>
              </div>

              <div className="consultation-details">
                <div className="detail-item">
                  <Calendar size={16} />
                  <span>{consultation.appointment_date || new Date(consultation.scheduled_time).toLocaleDateString()}</span>
                </div>
                <div className="detail-item">
                  <Clock size={16} />
                  <span>{consultation.selected_time || new Date(consultation.scheduled_time).toLocaleTimeString()}</span>
                </div>
                <div className="detail-item">
                  <Video size={16} />
                  <span>Video Call ({consultation.duration} min)</span>
                </div>
              </div>

              <div className="consultation-notes">
                <p><strong>Reason:</strong> {consultation.notes}</p>
              </div>

              <div className="consultation-actions">
                {consultation.status === 'confirmed' && consultation.meet_link && (
                  <button 
                    className="btn-primary"
                    onClick={() => startVideoCall(consultation)}
                  >
                    <Video size={16} />
                    Join Video Call
                  </button>
                )}
                <button 
                  className="btn-secondary"
                  onClick={() => viewDoctorComments(consultation.id)}
                >
                  <MessageSquare size={16} />
                  View Comments
                </button>
                <button 
                  className="btn-secondary"
                  onClick={() => {
                    setSelectedConsultationId(consultation.id);
                    setShowUploadModal(true);
                  }}
                >
                  <Upload size={16} />
                  Upload Files
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderMessages = () => {
    const commentsWithConsultations = doctorComments.map(comment => {
      const consultation = consultations.find(c => c.id === comment.consultation_id);
      return { ...comment, consultation };
    }).filter(c => c.consultation);

    return (
      <div className="messages-section">
        <div className="section-header">
          <h3>Doctor Comments & Prescriptions</h3>
          <p className="section-subtitle">View medical advice and prescriptions from your doctors</p>
        </div>

        {commentsWithConsultations.length === 0 ? (
          <div className="empty-state">
            <MessageSquare size={64} className="empty-icon" />
            <h3>No Comments Yet</h3>
            <p>Your doctors will add comments and prescriptions after consultations</p>
          </div>
        ) : (
          <div className="comments-list">
            {commentsWithConsultations.map(item => (
              <div key={item.id} className="comment-card">
                <div className="comment-header">
                  <div className="doctor-info">
                    <div className="doctor-avatar">
                      <User size={24} />
                    </div>
                    <div>
                      <h4>{item.consultation.doctor_name}</h4>
                      <p>{item.consultation.doctor_specialty}</p>
                    </div>
                  </div>
                  <span className="comment-date">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>

                <div className="comment-content">
                  <div className="comment-section">
                    <h5><MessageSquare size={14} /> Doctor's Notes:</h5>
                    <p>{item.comments}</p>
                  </div>

                  {item.prescription && (
                    <div className="comment-section prescription">
                      <h5><FileText size={14} /> Prescription:</h5>
                      <p>{item.prescription}</p>
                    </div>
                  )}

                  {item.medications && item.medications.length > 0 && (
                    <div className="comment-section medications">
                      <h5><Shield size={14} /> Medications:</h5>
                      <ul>
                        {item.medications.map((med, idx) => (
                          <li key={idx}>{med}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {item.follow_up_date && (
                    <div className="comment-section follow-up">
                      <h5><Calendar size={14} /> Follow-up Required:</h5>
                      <p>{new Date(item.follow_up_date).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderDocuments = () => (
    <div className="documents-section">
      <div className="section-header">
        <h3>Medical Reports & Documents</h3>
        <p className="section-subtitle">Reports provided by doctors after video consultations</p>
      </div>

      {documents.length === 0 ? (
        <div className="empty-state">
          <FileText size={64} className="empty-icon" />
          <h3>No Documents Yet</h3>
          <p>Your doctors will share reports and documents after consultations</p>
        </div>
      ) : (
        <div className="documents-grid">
          {documents.map(document => {
            const consultation = consultations.find(c => c.id === document.consultation_id);
            return (
              <div key={document.id} className="document-card">
                <div className="document-icon">
                  {document.type?.includes('image') ? (
                    <Image size={32} className="doc-icon-blue" />
                  ) : document.type?.includes('pdf') ? (
                    <FileText size={32} className="doc-icon-red" />
                  ) : (
                    <File size={32} className="doc-icon-gray" />
                  )}
                </div>

                <div className="document-info">
                  <h4>{document.name}</h4>
                  <p className="doc-size">{document.size}</p>
                  
                  <div className="doc-meta">
                    <div className="doc-meta-item">
                      <User size={12} />
                      <span><strong>Doctor:</strong> {document.doctor_name || 'Unknown'}</span>
                    </div>
                    {document.doctor_specialty && (
                      <div className="doc-meta-item">
                        <Shield size={12} />
                        <span>{document.doctor_specialty}</span>
                      </div>
                    )}
                    <div className="doc-meta-item">
                      <Calendar size={12} />
                      <span>{new Date(document.uploaded_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {document.description && (
                    <p className="doc-description">{document.description}</p>
                  )}
                </div>

                <div className="document-actions">
                  <button className="btn-icon" title="View" onClick={() => alert('View functionality - File: ' + document.name)}>
                    <Eye size={16} />
                  </button>
                  <button className="btn-icon" title="Download" onClick={() => alert('Download: ' + document.name)}>
                    <Download size={16} />
                  </button>
                  <button 
                    className="btn-icon" 
                    title="Save to Medical Records"
                    onClick={() => saveDocumentToMedicalRecords(document)}
                  >
                    <CheckCircle size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="telemedicine-hub-container">
      <div className="telemedicine-header">
        <div className="header-content">
          <div className="header-icon">
            <Video size={32} className="header-video-icon" />
          </div>
          <div>
            <h1>Telemedicine Hub</h1>
            <p>Manage your online video consultations, view doctor comments, and access medical reports</p>
          </div>
        </div>
      </div>

      <div className="telemedicine-tabs">
        <button
          className={`tab-button ${activeTab === 'consultations' ? 'active' : ''}`}
          onClick={() => setActiveTab('consultations')}
        >
          <Video size={18} />
          Consultations
          {consultations.length > 0 && (
            <span className="tab-badge">{consultations.length}</span>
          )}
        </button>
        <button
          className={`tab-button ${activeTab === 'comments' ? 'active' : ''}`}
          onClick={() => setActiveTab('comments')}
        >
          <MessageSquare size={18} />
          Doctor Comments
          {doctorComments.length > 0 && (
            <span className="tab-badge">{doctorComments.length}</span>
          )}
        </button>
        <button
          className={`tab-button ${activeTab === 'documents' ? 'active' : ''}`}
          onClick={() => setActiveTab('documents')}
        >
          <FileText size={18} />
          Reports
          {documents.length > 0 && (
            <span className="tab-badge">{documents.length}</span>
          )}
        </button>
      </div>

      <div className="telemedicine-content">
        {activeTab === 'consultations' && renderConsultations()}
        {activeTab === 'comments' && renderMessages()}
        {activeTab === 'documents' && renderDocuments()}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="modal-overlay" onClick={() => setShowUploadModal(false)}>
          <div className="upload-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Upload Documents</h3>
              <button className="close-btn" onClick={() => setShowUploadModal(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-content">
              {selectedFiles.length === 0 ? (
                <div className="upload-zone">
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={handleFileUpload}
                    style={{ display: 'none' }}
                    id="modal-file-upload"
                  />
                  <label htmlFor="modal-file-upload" className="upload-area">
                    <Upload size={48} />
                    <h4>Drop files here or click to upload</h4>
                    <p>Supported formats: PDF, JPG, PNG, DOC</p>
                  </label>
                </div>
              ) : (
                <div className="selected-files">
                  <h4>Selected Files:</h4>
                  {selectedFiles.map(file => (
                    <div key={file.id} className="file-item">
                      <div className="file-info">
                        <FileText size={20} />
                        <span>{file.name}</span>
                        <span className="file-size">{file.size}</span>
                      </div>
                      <button
                        className="remove-file"
                        onClick={() => setSelectedFiles(files => files.filter(f => f.id !== file.id))}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                  
                  <div className="file-description">
                    <label>Description (optional):</label>
                    <textarea
                      id="file-desc"
                      placeholder="Add a description for these files..."
                      rows={3}
                    />
                  </div>
                </div>
              )}
            </div>

            {selectedFiles.length > 0 && (
              <div className="modal-actions">
                <button className="btn-secondary" onClick={() => {
                  setShowUploadModal(false);
                  setSelectedFiles([]);
                }}>
                  Cancel
                </button>
                <button className="btn-primary" onClick={() => {
                  const desc = document.getElementById('file-desc')?.value || '';
                  uploadDocument(selectedConsultationId, desc);
                }}>
                  <Upload size={16} />
                  Upload Files
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Doctor Comments Modal */}
      {showCommentsModal && (
        <div className="modal-overlay" onClick={() => setShowCommentsModal(false)}>
          <div className="comments-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Doctor Comments & Prescriptions</h3>
              <button className="close-btn" onClick={() => setShowCommentsModal(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-content">
              {(() => {
                const consultation = consultations.find(c => c.id === selectedConsultationId);
                const comments = doctorComments.filter(c => c.consultation_id === selectedConsultationId);

                if (!consultation) {
                  return <p>Consultation not found</p>;
                }

                return (
                  <div className="consultation-comments">
                    <div className="consultation-info-header">
                      <User size={24} />
                      <div>
                        <h4>{consultation.doctor_name}</h4>
                        <p>{consultation.doctor_specialty}</p>
                        <p className="consult-date">{consultation.appointment_date} at {consultation.selected_time}</p>
                      </div>
                    </div>

                    {comments.length === 0 ? (
                      <div className="no-comments">
                        <MessageSquare size={48} />
                        <p>No comments or prescriptions yet from this consultation</p>
                        <small>The doctor will add comments after the consultation</small>
                      </div>
                    ) : (
                      <div className="comments-content">
                        {comments.map(comment => (
                          <div key={comment.id} className="comment-item">
                            <div className="comment-meta">
                              <Calendar size={14} />
                              <span>{new Date(comment.created_at).toLocaleDateString()}</span>
                            </div>

                            <div className="comment-body">
                              <div className="comment-section">
                                <h5><MessageSquare size={14} /> Notes:</h5>
                                <p>{comment.comments}</p>
                              </div>

                              {comment.prescription && (
                                <div className="comment-section">
                                  <h5><FileText size={14} /> Prescription:</h5>
                                  <p>{comment.prescription}</p>
                                </div>
                              )}

                              {comment.medications && comment.medications.length > 0 && (
                                <div className="comment-section">
                                  <h5><Shield size={14} /> Medications:</h5>
                                  <ul>
                                    {comment.medications.map((med, idx) => (
                                      <li key={idx}>{med}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {comment.follow_up_date && (
                                <div className="comment-section">
                                  <h5><Bell size={14} /> Follow-up:</h5>
                                  <p>{new Date(comment.follow_up_date).toLocaleDateString()}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="modal-actions">
              <button className="btn-primary" onClick={() => setShowCommentsModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TelemedicineHub;