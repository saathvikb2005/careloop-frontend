import React, { useState, useEffect } from 'react';
import { Users, Plus, Link, CheckCircle, Clock, Trash2, Eye, Bell, Phone } from 'lucide-react';
import './FamilyConnections.css';

const FamilyConnections = () => {
  const [connectedFamily, setConnectedFamily] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    relationship: 'parent',
    firstName: '',
    lastName: '',
    phoneNumber: ''
  });

  useEffect(() => {
    loadFamilyConnections();
    loadPendingRequests();
  }, []);

  const loadFamilyConnections = async () => {
    // Mock data - replace with API call
    setConnectedFamily([
      {
        id: 1,
        name: 'Rajesh Kumar',
        relationship: 'Father',
        age: 72,
        email: 'rajesh@example.com',
        phone: '+91 98765 43210',
        status: 'active',
        connectedSince: '2024-01-15',
        lastActive: new Date(),
        healthStatus: 'warning',
        chronicConditions: ['Diabetes', 'Hypertension']
      }
    ]);
  };

  const loadPendingRequests = async () => {
    // Mock data - replace with API call
    setPendingRequests([
      {
        id: 2,
        name: 'Lakshmi Devi',
        relationship: 'Mother',
        email: 'lakshmi@example.com',
        sentDate: '2024-01-20',
        status: 'pending'
      }
    ]);
  };

  const handleAddFamily = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/family/send-invitation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          caregiverId: localStorage.getItem('userId'),
          timestamp: new Date().toISOString()
        })
      });

      if (response.ok) {
        alert('Invitation sent successfully! Your family member will receive an email.');
        setShowAddForm(false);
        setFormData({ email: '', relationship: 'parent', firstName: '', lastName: '', phoneNumber: '' });
        loadPendingRequests();
      }
    } catch (error) {
      console.error('Failed to send invitation:', error);
      alert('Failed to send invitation. Please try again.');
    }
  };

  const handleRemoveConnection = async (familyId) => {
    if (!confirm('Are you sure you want to remove this connection?')) return;

    try {
      await fetch(`/api/family/remove/${familyId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });
      
      setConnectedFamily(prev => prev.filter(f => f.id !== familyId));
    } catch (error) {
      console.error('Failed to remove connection:', error);
    }
  };

  const getHealthStatusColor = (status) => {
    switch(status) {
      case 'good': return '#27ae60';
      case 'warning': return '#f39c12';
      case 'critical': return '#e74c3c';
      default: return '#95a5a6';
    }
  };

  return (
    <div className="family-connections">
      <div className="page-header">
        <div>
          <h1>Family Connections</h1>
          <p>Monitor and support your elderly family members</p>
        </div>
        <button className="add-family-btn" onClick={() => setShowAddForm(true)}>
          <Plus size={20} />
          Add Family Member
        </button>
      </div>

      {/* Add Family Form Modal */}
      {showAddForm && (
        <div className="modal-overlay" onClick={() => setShowAddForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Add Family Member</h2>
            <p className="modal-subtitle">Send an invitation to connect with your family member</p>
            
            <form onSubmit={handleAddFamily}>
              <div className="form-row">
                <div className="form-field">
                  <label>First Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    placeholder="Enter first name"
                  />
                </div>
                <div className="form-field">
                  <label>Last Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    placeholder="Enter last name"
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Email Address *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="their-email@example.com"
                />
                <small>They must have an account with this email</small>
              </div>

              <div className="form-field">
                <label>Phone Number</label>
                <input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                  placeholder="+91 98765 43210"
                />
              </div>

              <div className="form-field">
                <label>Relationship *</label>
                <select
                  value={formData.relationship}
                  onChange={(e) => setFormData({...formData, relationship: e.target.value})}
                  required
                >
                  <option value="parent">Parent</option>
                  <option value="grandparent">Grandparent</option>
                  <option value="spouse">Spouse</option>
                  <option value="sibling">Sibling</option>
                  <option value="other">Other Relative</option>
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowAddForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  <Link size={18} />
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pending Invitations */}
      {pendingRequests.length > 0 && (
        <div className="pending-section">
          <h2>
            <Clock size={24} />
            Pending Invitations ({pendingRequests.length})
          </h2>
          <div className="pending-list">
            {pendingRequests.map(request => (
              <div key={request.id} className="pending-card">
                <div className="pending-info">
                  <strong>{request.name}</strong>
                  <span className="relationship">{request.relationship}</span>
                  <span className="email">{request.email}</span>
                  <span className="date">Sent: {new Date(request.sentDate).toLocaleDateString()}</span>
                </div>
                <span className="pending-badge">Pending</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Connected Family Members */}
      <div className="connected-section">
        <h2>
          <Users size={24} />
          Connected Family Members ({connectedFamily.length})
        </h2>

        {connectedFamily.length === 0 ? (
          <div className="empty-state">
            <Users size={64} color="#bdc3c7" />
            <h3>No family members connected yet</h3>
            <p>Add family members to monitor their health and provide support</p>
            <button className="add-first-btn" onClick={() => setShowAddForm(true)}>
              <Plus size={20} />
              Add Your First Family Member
            </button>
          </div>
        ) : (
          <div className="family-grid">
            {connectedFamily.map(member => (
              <div key={member.id} className="family-card">
                <div className="card-header">
                  <div className="member-avatar">
                    <Users size={32} />
                  </div>
                  <div className="member-info">
                    <h3>{member.name}</h3>
                    <span className="relationship">{member.relationship}</span>
                    <span className="age">{member.age} years old</span>
                  </div>
                  <div 
                    className="health-indicator"
                    style={{ background: getHealthStatusColor(member.healthStatus) }}
                  />
                </div>

                <div className="card-details">
                  <div className="detail-item">
                    <Phone size={16} />
                    <span>{member.phone}</span>
                  </div>
                  <div className="detail-item">
                    <Bell size={16} />
                    <span>Last active: {member.lastActive.toLocaleString()}</span>
                  </div>
                </div>

                {member.chronicConditions && member.chronicConditions.length > 0 && (
                  <div className="conditions">
                    <strong>Conditions:</strong>
                    <div className="condition-tags">
                      {member.chronicConditions.map((condition, idx) => (
                        <span key={idx} className="condition-tag">{condition}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="card-actions">
                  <button 
                    className="action-btn view"
                    onClick={() => window.location.href = `/caregiver-portal?patient=${member.id}`}
                  >
                    <Eye size={18} />
                    View Health Dashboard
                  </button>
                  <button 
                    className="action-btn call"
                    onClick={() => window.location.href = `tel:${member.phone}`}
                  >
                    <Phone size={18} />
                    Call
                  </button>
                  <button 
                    className="action-btn remove"
                    onClick={() => handleRemoveConnection(member.id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Information Section */}
      <div className="info-section">
        <h3>How Family Connections Work</h3>
        <div className="info-grid">
          <div className="info-card">
            <div className="info-number">1</div>
            <h4>Send Invitation</h4>
            <p>Invite your family member using their registered email address</p>
          </div>
          <div className="info-card">
            <div className="info-number">2</div>
            <h4>They Accept</h4>
            <p>They receive an email and accept the connection request</p>
          </div>
          <div className="info-card">
            <div className="info-number">3</div>
            <h4>Monitor & Support</h4>
            <p>Access their health dashboard and receive alerts for any issues</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FamilyConnections;
