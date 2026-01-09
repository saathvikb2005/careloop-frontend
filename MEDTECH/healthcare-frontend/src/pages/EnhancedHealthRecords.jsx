import React, { useState, useEffect } from 'react';
import { Upload, FileText, Download, Trash2, Eye, Share2, Filter, Search, Calendar, User, X } from 'lucide-react';
import './EnhancedHealthRecords.css';

const EnhancedHealthRecords = () => {
  const [records, setRecords] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [uploadData, setUploadData] = useState({
    title: '',
    category: '',
    date: '',
    description: '',
    file: null
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  const categories = [
    { value: 'lab-report', label: 'Lab Reports', icon: '🔬' },
    { value: 'prescription', label: 'Prescriptions', icon: '💊' },
    { value: 'imaging', label: 'Imaging (X-ray, MRI)', icon: '📷' },
    { value: 'discharge', label: 'Discharge Summary', icon: '📋' },
    { value: 'vaccination', label: 'Vaccination Records', icon: '💉' },
    { value: 'other', label: 'Other Documents', icon: '📄' }
  ];

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    // Mock data
    setRecords([
      {
        id: 1,
        title: 'Blood Test Report',
        category: 'lab-report',
        date: '2024-01-15',
        description: 'Complete blood count and lipid profile',
        fileUrl: '/mock-file.pdf',
        fileName: 'blood-test-jan-2024.pdf',
        fileSize: '2.3 MB',
        uploadedBy: 'Dr. Rajesh Kumar',
        uploadedDate: '2024-01-16'
      },
      {
        id: 2,
        title: 'Chest X-Ray',
        category: 'imaging',
        date: '2024-01-10',
        description: 'Routine chest X-ray examination',
        fileUrl: '/mock-xray.jpg',
        fileName: 'chest-xray.jpg',
        fileSize: '4.5 MB',
        uploadedBy: 'Self',
        uploadedDate: '2024-01-10'
      }
    ]);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('File size should not exceed 10MB');
        return;
      }
      setUploadData({ ...uploadData, file });
    }
  };

  const handleUpload = async () => {
    try {
      // In real implementation, upload to server/cloud storage
      const newRecord = {
        id: Date.now(),
        title: uploadData.title,
        category: uploadData.category,
        date: uploadData.date,
        description: uploadData.description,
        fileName: uploadData.file.name,
        fileSize: `${(uploadData.file.size / (1024 * 1024)).toFixed(2)} MB`,
        uploadedBy: 'Self',
        uploadedDate: new Date().toISOString().split('T')[0],
        fileUrl: URL.createObjectURL(uploadData.file)
      };

      setRecords([newRecord, ...records]);
      setShowUploadModal(false);
      setUploadData({ title: '', category: '', date: '', description: '', file: null });
      alert('Record uploaded successfully!');
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload record');
    }
  };

  const handleDelete = async (recordId) => {
    if (!confirm('Are you sure you want to delete this record?')) return;

    try {
      setRecords(records.filter(r => r.id !== recordId));
      alert('Record deleted successfully');
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  const handleShare = async (record) => {
    // Implement share functionality
    const shareData = {
      title: record.title,
      text: `Medical Record: ${record.title}`,
      url: record.fileUrl
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error('Share failed:', err);
      }
    } else {
      alert('Share functionality not supported. Link copied to clipboard!');
      navigator.clipboard.writeText(record.fileUrl);
    }
  };

  const handleView = (record) => {
    setSelectedRecord(record);
    setShowViewModal(true);
  };

  const handleDownload = (record) => {
    const link = document.createElement('a');
    link.href = record.fileUrl;
    link.download = record.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredRecords = records.filter(record => {
    const matchesSearch = record.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         record.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || record.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category) => {
    return categories.find(c => c.value === category)?.icon || '📄';
  };

  return (
    <div className="health-records-page">
      <div className="page-header">
        <div>
          <h1>Medical Records</h1>
          <p>Manage and organize your health documents</p>
        </div>
        <button className="upload-btn" onClick={() => setShowUploadModal(true)}>
          <Upload size={20} />
          Upload New Record
        </button>
      </div>

      {/* Search and Filter */}
      <div className="controls-bar">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search records..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-dropdown">
          <Filter size={20} />
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat.value} value={cat.value}>
                {cat.icon} {cat.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Summary */}
      <div className="category-summary">
        {categories.map(cat => (
          <div key={cat.value} className="category-card">
            <span className="category-icon">{cat.icon}</span>
            <span className="category-name">{cat.label}</span>
            <span className="category-count">
              {records.filter(r => r.category === cat.value).length}
            </span>
          </div>
        ))}
      </div>

      {/* Records Grid */}
      <div className="records-grid">
        {filteredRecords.length === 0 ? (
          <div className="empty-state">
            <FileText size={64} color="#bdc3c7" />
            <h3>No records found</h3>
            <p>Upload your first medical record to get started</p>
          </div>
        ) : (
          filteredRecords.map(record => (
            <div key={record.id} className="record-card">
              <div className="record-header">
                <span className="record-icon">{getCategoryIcon(record.category)}</span>
                <span className="record-category">
                  {categories.find(c => c.value === record.category)?.label}
                </span>
              </div>

              <div className="record-body">
                <h3>{record.title}</h3>
                <p className="record-description">{record.description}</p>
                
                <div className="record-meta">
                  <div className="meta-item">
                    <Calendar size={16} />
                    <span>{new Date(record.date).toLocaleDateString()}</span>
                  </div>
                  <div className="meta-item">
                    <User size={16} />
                    <span>{record.uploadedBy}</span>
                  </div>
                  <div className="meta-item">
                    <FileText size={16} />
                    <span>{record.fileSize}</span>
                  </div>
                </div>
              </div>

              <div className="record-actions">
                <button className="action-btn view" onClick={() => handleView(record)}>
                  <Eye size={18} />
                </button>
                <button className="action-btn download" onClick={() => handleDownload(record)}>
                  <Download size={18} />
                </button>
                <button className="action-btn share" onClick={() => handleShare(record)}>
                  <Share2 size={18} />
                </button>
                <button className="action-btn delete" onClick={() => handleDelete(record.id)}>
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="modal-overlay" onClick={() => setShowUploadModal(false)}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <h2>Upload Medical Record</h2>

            <div className="upload-form">
              <div className="form-field">
                <label>Document Title *</label>
                <input
                  type="text"
                  value={uploadData.title}
                  onChange={(e) => setUploadData({ ...uploadData, title: e.target.value })}
                  placeholder="e.g., Blood Test Results"
                  required
                />
              </div>

              <div className="form-field">
                <label>Category *</label>
                <select
                  value={uploadData.category}
                  onChange={(e) => setUploadData({ ...uploadData, category: e.target.value })}
                  required
                >
                  <option value="">Select category...</option>
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>
                      {cat.icon} {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label>Document Date *</label>
                <input
                  type="date"
                  value={uploadData.date}
                  onChange={(e) => setUploadData({ ...uploadData, date: e.target.value })}
                  max={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <div className="form-field">
                <label>Description</label>
                <textarea
                  value={uploadData.description}
                  onChange={(e) => setUploadData({ ...uploadData, description: e.target.value })}
                  placeholder="Brief description of the document..."
                  rows="3"
                />
              </div>

              <div className="form-field file-upload">
                <label>Upload File *</label>
                <div className="file-input-wrapper">
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    required
                  />
                  {uploadData.file && (
                    <div className="file-info">
                      <FileText size={20} />
                      <span>{uploadData.file.name}</span>
                      <span className="file-size">
                        ({(uploadData.file.size / (1024 * 1024)).toFixed(2)} MB)
                      </span>
                    </div>
                  )}
                </div>
                <small>Accepted formats: PDF, JPG, PNG, DOC (Max 10MB)</small>
              </div>

              <div className="modal-actions">
                <button className="cancel-btn" onClick={() => setShowUploadModal(false)}>
                  Cancel
                </button>
                <button
                  className="submit-btn"
                  onClick={handleUpload}
                  disabled={!uploadData.title || !uploadData.category || !uploadData.date || !uploadData.file}
                >
                  <Upload size={18} />
                  Upload Record
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && selectedRecord && (
        <div className="modal-overlay" onClick={() => setShowViewModal(false)}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedRecord.title}</h2>
              <button className="close-btn" onClick={() => setShowViewModal(false)}>
                <X size={24} />
              </button>
            </div>

            <div className="record-viewer">
              <div className="viewer-info">
                <div className="info-row">
                  <strong>Category:</strong>
                  <span>{categories.find(c => c.value === selectedRecord.category)?.label}</span>
                </div>
                <div className="info-row">
                  <strong>Date:</strong>
                  <span>{new Date(selectedRecord.date).toLocaleDateString()}</span>
                </div>
                <div className="info-row">
                  <strong>Uploaded by:</strong>
                  <span>{selectedRecord.uploadedBy}</span>
                </div>
                <div className="info-row">
                  <strong>Description:</strong>
                  <span>{selectedRecord.description}</span>
                </div>
              </div>

              <div className="file-preview">
                {selectedRecord.fileName.endsWith('.pdf') ? (
                  <iframe src={selectedRecord.fileUrl} title={selectedRecord.title} />
                ) : (
                  <img src={selectedRecord.fileUrl} alt={selectedRecord.title} />
                )}
              </div>

              <div className="viewer-actions">
                <button className="action-btn-large" onClick={() => handleDownload(selectedRecord)}>
                  <Download size={20} />
                  Download
                </button>
                <button className="action-btn-large" onClick={() => handleShare(selectedRecord)}>
                  <Share2 size={20} />
                  Share
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedHealthRecords;