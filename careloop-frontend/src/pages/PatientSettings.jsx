import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Header from '../components/Header';
import Breadcrumbs from '../components/Breadcrumbs';
import Button from '../components/Button';
import { getCaregivers, addCaregiver, removeCaregiver, updateCaregiverPermissions } from '../services/api';
import { useHealthData } from '../context/HealthDataContext';
import './PatientSettings.css';

const PatientSettings = () => {
  const navigate = useNavigate();
  const { patientInfo, user } = useHealthData();
  const [caregivers, setCaregivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteData, setInviteData] = useState({
    name: '',
    email: '',
    phone: '',
    relationship: '',
    permissions: {
      viewVitals: true,
      editVitals: false,
      viewAlerts: true,
      acknowledgeAlerts: true,
      viewHistory: true,
      emergencyControl: false,
      receiveNotifications: true,
    }
  });

  useEffect(() => {
    loadCaregivers();
  }, []);

  const loadCaregivers = async () => {
    try {
      setLoading(true);
      const data = await getCaregivers(user?.id || patientInfo?.id);
      setCaregivers(data);
    } catch (error) {
      console.error('Error loading caregivers:', error);
      toast.error('Failed to load caregivers');
    } finally {
      setLoading(false);
    }
  };

  const handleInviteChange = (e) => {
    const { name, value } = e.target;
    setInviteData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePermissionChange = (permission) => {
    setInviteData(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [permission]: !prev.permissions[permission]
      }
    }));
  };

  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      const inviteCode = Math.random().toString(36).substring(2, 10).toUpperCase();
      
      const caregiverData = {
        ...inviteData,
        patientId: user?.id || patientInfo?.id,
        patientName: patientInfo.name,
        inviteCode,
        status: 'pending',
        invitedAt: new Date().toISOString()
      };

      await addCaregiver(patientInfo.id, caregiverData);
      
      toast.success(`✅ Invitation sent! Share code: ${inviteCode}`);
      
      setShowInviteForm(false);
      setInviteData({
        name: '',
        email: '',
        phone: '',
        relationship: '',
        permissions: {
          viewVitals: true,
          editVitals: false,
          viewAlerts: true,
          acknowledgeAlerts: true,
          viewHistory: true,
          emergencyControl: false,
          receiveNotifications: true,
        }
      });
      
      loadCaregivers();
    } catch (error) {
      console.error('Error sending invitation:', error);
      toast.error('❌ Failed to send invitation');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveCaregiver = async (caregiverId) => {
    if (!window.confirm('Are you sure you want to remove this caregiver?')) {
      return;
    }

    try {
      setLoading(true);
      await removeCaregiver(patientInfo.id, caregiverId);
      toast.success('✅ Caregiver removed successfully');
      loadCaregivers();
    } catch (error) {
      console.error('Error removing caregiver:', error);
      toast.error('❌ Failed to remove caregiver');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePermissions = async (caregiverId, permissions) => {
    try {
      await updateCaregiverPermissions(patientInfo.id, caregiverId, permissions);
      toast.success('✅ Permissions updated');
      loadCaregivers();
    } catch (error) {
      console.error('Error updating permissions:', error);
      toast.error('❌ Failed to update permissions');
    }
  };

  const getPermissionLabel = (permission) => {
    const labels = {
      viewVitals: 'View Vitals',
      editVitals: 'Edit Vitals',
      viewAlerts: 'View Alerts',
      acknowledgeAlerts: 'Acknowledge Alerts',
      viewHistory: 'View History',
      emergencyControl: 'Emergency Control',
      receiveNotifications: 'Receive Notifications'
    };
    return labels[permission] || permission;
  };

  return (
    <>
      <Header />
      <Breadcrumbs />
      <div className="patient-settings-container">
        <div className="top-actions">
          <Button variant="ghost" onClick={() => navigate('/')} icon="←">
            Back
          </Button>
          <h1 className="page-title">Caregiver Management</h1>
        </div>

        <div className="settings-card">
          <div className="card-header">
            <h2>👥 Your Caregivers</h2>
            <Button onClick={() => setShowInviteForm(!showInviteForm)} variant="primary">
              {showInviteForm ? 'Cancel' : '+ Invite Caregiver'}
            </Button>
          </div>

          {showInviteForm && (
            <form className="invite-form" onSubmit={handleInviteSubmit}>
              <h3>Invite New Caregiver</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={inviteData.name}
                    onChange={handleInviteChange}
                    required
                    placeholder="John Doe"
                  />
                </div>

                <div className="form-group">
                  <label>Relationship *</label>
                  <select
                    name="relationship"
                    value={inviteData.relationship}
                    onChange={handleInviteChange}
                    required
                  >
                    <option value="">Select...</option>
                    <option value="spouse">Spouse</option>
                    <option value="child">Child</option>
                    <option value="parent">Parent</option>
                    <option value="sibling">Sibling</option>
                    <option value="friend">Friend</option>
                    <option value="professional">Professional Caregiver</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={inviteData.email}
                    onChange={handleInviteChange}
                    required
                    placeholder="caregiver@example.com"
                  />
                </div>

                <div className="form-group">
                  <label>Phone (Optional)</label>
                  <input
                    type="tel"
                    name="phone"
                    value={inviteData.phone}
                    onChange={handleInviteChange}
                    placeholder="+1 234 567 8900"
                  />
                </div>
              </div>

              <div className="permissions-section">
                <h4>Permissions</h4>
                <div className="permissions-grid">
                  {Object.keys(inviteData.permissions).map(permission => (
                    <label key={permission} className="permission-item">
                      <input
                        type="checkbox"
                        checked={inviteData.permissions[permission]}
                        onChange={() => handlePermissionChange(permission)}
                      />
                      <span>{getPermissionLabel(permission)}</span>
                    </label>
                  ))}
                </div>
                <p className="permission-note">
                  ⚠️ <strong>Emergency Control</strong> allows the caregiver to call ambulance and access emergency features.
                </p>
              </div>

              <div className="form-actions">
                <Button type="button" variant="ghost" onClick={() => setShowInviteForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" loading={loading}>
                  Send Invitation
                </Button>
              </div>
            </form>
          )}

          {loading && !showInviteForm ? (
            <div className="loading-state">Loading caregivers...</div>
          ) : caregivers.length === 0 ? (
            <div className="empty-state">
              <p>👤 No caregivers added yet</p>
              <p className="empty-hint">Invite family members or professional caregivers to help monitor your health.</p>
            </div>
          ) : (
            <div className="caregivers-list">
              {caregivers.map(caregiver => (
                <div key={caregiver.id} className="caregiver-card">
                  <div className="caregiver-info">
                    <div className="caregiver-avatar">
                      {caregiver.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="caregiver-details">
                      <h3>{caregiver.name}</h3>
                      <p className="relationship">{caregiver.relationship}</p>
                      <p className="contact-info">
                        📧 {caregiver.email}
                        {caregiver.phone && <> • 📱 {caregiver.phone}</>}
                      </p>
                      <span className={`status-badge ${caregiver.status}`}>
                        {caregiver.status === 'active' ? '✅ Active' : 
                         caregiver.status === 'pending' ? '⏳ Pending' : '❌ Inactive'}
                      </span>
                    </div>
                  </div>

                  <div className="caregiver-permissions">
                    <h4>Permissions:</h4>
                    <div className="permissions-list">
                      {Object.entries(caregiver.permissions || {}).map(([key, value]) => (
                        value && (
                          <span key={key} className="permission-badge">
                            ✓ {getPermissionLabel(key)}
                          </span>
                        )
                      ))}
                    </div>
                  </div>

                  <div className="caregiver-actions">
                    <Button
                      variant="ghost"
                      size="small"
                      onClick={() => handleRemoveCaregiver(caregiver.id)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="info-card">
          <h3>ℹ️ How It Works</h3>
          <ul>
            <li><strong>Invite:</strong> Send an invitation code via email or SMS</li>
            <li><strong>Accept:</strong> Caregiver accepts using the code</li>
            <li><strong>Monitor:</strong> They can view your vitals and receive alerts based on permissions</li>
            <li><strong>Control:</strong> Manage permissions anytime from this page</li>
          </ul>
        </div>
      </div>
    </>
  );
};

export default PatientSettings;
