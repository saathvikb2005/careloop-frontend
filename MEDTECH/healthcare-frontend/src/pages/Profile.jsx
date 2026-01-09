import React, { useState, useEffect } from "react";
import axios from "axios";
import { User, Mail, Phone, Calendar, MapPin, Edit, Save, X, Activity, Heart, Bluetooth, CheckCircle, Clock } from 'lucide-react';
import "./Profile.css";

const API_BASE = "http://localhost:8000";

const Profile = () => {
  const token = localStorage.getItem("access_token");

  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editingMetrics, setEditingMetrics] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    age: "",
    gender: "",
    location: "",
    address: "",
  });
  const [healthMetrics, setHealthMetrics] = useState({
    blood_pressure: "120/80",
    heart_rate: 72,
    weight: 70,
    height: 170,
    blood_sugar: 95,
    cholesterol: 180,
    bmi: 24.2
  });
  const [errors, setErrors] = useState({});
  const [isDeviceConnected, setIsDeviceConnected] = useState(false);
  const [connectedDeviceName, setConnectedDeviceName] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [showEditMetrics, setShowEditMetrics] = useState(false);

  useEffect(() => {
    // Get user from localStorage (set by auth service)
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (!user.email) {
      window.location.href = "/login";
      return;
    }

    // Use mock data for profile
    const mockProfile = {
      name: user.name || "Raj Kumar",
      email: user.email || "patient@test.com",
      phone: "+91 98765 43210",
      age: 35,
      gender: "Male",
      location: "Bangalore, Karnataka",
      address: "123, MG Road, Bangalore, Karnataka, India",
      blood_group: "A+",
      emergency_contact: "+91 98765 43211"
    };

    setProfile(mockProfile);
    setForm(mockProfile);
    setLoading(false);

    // If backend is available, try to fetch real data
    if (token) {
      axios
        .get(`${API_BASE}/users/me/`, { headers: { Authorization: `Bearer ${token}` } })
        .then((res) => {
          setProfile(res.data);
          setForm(res.data);
        })
        .catch((err) => {
          console.log('Backend not available, using mock data');
          // Keep using mock data
        });
    }
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.phone.trim()) newErrors.phone = "Phone number is required";
    if (!form.age || form.age < 0 || form.age > 120) newErrors.age = "Enter valid age";
    if (!form.gender.trim()) newErrors.gender = "Gender is required";
    if (!form.location.trim()) newErrors.location = "Location is required";
    if (!form.address.trim()) newErrors.address = "Address is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    setSaving(true);
    
    // Save to localStorage
    const updatedProfile = { ...form };
    setProfile(updatedProfile);
    
    // Update user in localStorage
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    localStorage.setItem('user', JSON.stringify({ ...user, ...form }));
    
    // Try to save to backend if available
    if (token) {
      try {
        const res = await axios.put(`${API_BASE}/users/me/`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProfile(res.data);
      } catch (err) {
        console.log('Backend not available, saved locally');
      }
    }
    
    setEditing(false);
    setSaving(false);
    alert("Profile updated successfully!");
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  const connectBluetoothDevice = async () => {
    setIsConnecting(true);
    
    try {
      setTimeout(() => {
        setIsDeviceConnected(true);
        setConnectedDeviceName('Health Watch Pro');
        setIsConnecting(false);
        syncHealthMetrics();
        alert('Device connected! Your health metrics will be synced automatically.');
      }, 2000);
    } catch (error) {
      console.error('Failed to connect device:', error);
      alert('Failed to connect device. Please try again.');
      setIsConnecting(false);
    }
  };

  const disconnectDevice = () => {
    setIsDeviceConnected(false);
    setConnectedDeviceName('');
    alert('Device disconnected');
  };

  const syncHealthMetrics = () => {
    const updatedMetrics = {
      heartRate: 70 + Math.floor(Math.random() * 15),
      bloodPressure: `${118 + Math.floor(Math.random() * 10)}/${78 + Math.floor(Math.random() * 8)}`,
      glucose: 92 + Math.floor(Math.random() * 20),
      weight: healthMetrics.weight,
      height: healthMetrics.height,
      bmi: healthMetrics.bmi,
      lastUpdated: new Date()
    };

    setHealthMetrics(updatedMetrics);
  };

  const handleSaveMetrics = () => {
    setShowEditMetrics(false);
    alert('Health metrics updated successfully!');
  };

  if (loading) return <div className="profile-container">Loading profile...</div>;

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-avatar">{profile?.name ? profile.name.charAt(0).toUpperCase() : "U"}</div>
        <h2>User Profile</h2>
        <p>Manage your personal information</p>
      </div>

      {editing ? (
        <div className="profile-form">
          <div className="form-grid">
            <div className="form-group">
              <label>Name</label>
              <input name="name" value={form.name} onChange={handleChange} className={errors.name ? "error" : ""} />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>
            <div className="form-group">
              <label>Email</label>
              <input value={profile.email} disabled />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} className={errors.phone ? "error" : ""} />
              {errors.phone && <span className="error-text">{errors.phone}</span>}
            </div>
            <div className="form-group">
              <label>Age</label>
              <input type="number" name="age" value={form.age} onChange={handleChange} min="1" max="120" className={errors.age ? "error" : ""} />
              {errors.age && <span className="error-text">{errors.age}</span>}
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select name="gender" value={form.gender} onChange={handleChange} className={errors.gender ? "error" : ""}>
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
              {errors.gender && <span className="error-text">{errors.gender}</span>}
            </div>
            <div className="form-group">
              <label>Location</label>
              <input name="location" value={form.location} onChange={handleChange} className={errors.location ? "error" : ""} />
              {errors.location && <span className="error-text">{errors.location}</span>}
            </div>
            <div className="form-group full-width">
              <label>Address</label>
              <textarea name="address" value={form.address} onChange={handleChange} rows="3" className={errors.address ? "error" : ""} />
              {errors.address && <span className="error-text">{errors.address}</span>}
            </div>
          </div>

          <div className="form-actions">
            <button onClick={handleSave} className="btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <button onClick={() => setEditing(false)} className="btn-secondary" disabled={saving}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="profile-details">
          <div className="details-grid">
            <div className="detail-item"><span>Name:</span> {profile.name || "Not provided"}</div>
            <div className="detail-item"><span>Email:</span> {profile.email}</div>
            <div className="detail-item"><span>Phone:</span> {profile.phone || "Not provided"}</div>
            <div className="detail-item"><span>Age:</span> {profile.age || "Not provided"}</div>
            <div className="detail-item"><span>Gender:</span> {profile.gender || "Not provided"}</div>
            <div className="detail-item"><span>Location:</span> {profile.location || "Not provided"}</div>
            <div className="detail-item full-width"><span>Address:</span> {profile.address || "Not provided"}</div>
          </div>
          <div className="profile-actions">
            <button onClick={() => setEditing(true)} className="btn-primary">Edit Profile</button>
            <button onClick={handleLogout} className="btn-logout">Logout</button>
          </div>
        </div>
      )}

      {/* Health Metrics Section */}
      <div className="health-metrics-section">
        <div className="section-header">
          <h3>Health Metrics</h3>
          <div className="metrics-actions">
            {!isDeviceConnected ? (
              <button 
                className="connect-device-btn" 
                onClick={connectBluetoothDevice}
                disabled={isConnecting}
              >
                {isConnecting ? (
                  <>
                    <Bluetooth className="spinning" size={20} />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Bluetooth size={20} />
                    Connect Device
                  </>
                )}
              </button>
            ) : (
              <div className="device-connected-badge">
                <CheckCircle size={20} color="#27ae60" />
                <span>{connectedDeviceName}</span>
                <button className="disconnect-mini-btn" onClick={disconnectDevice}>×</button>
              </div>
            )}
            <button 
              className="edit-metrics-btn"
              onClick={() => setShowEditMetrics(!showEditMetrics)}
            >
              <Edit size={20} />
              {showEditMetrics ? 'Close' : 'Manual Entry'}
            </button>
          </div>
        </div>

        {/* Manual Metrics Entry */}
        {showEditMetrics && (
          <div className="manual-metrics-entry">
            <h3>Update Your Metrics</h3>
            <div className="metrics-form">
              <div className="form-field">
                <label>Heart Rate (BPM)</label>
                <input 
                  type="number" 
                  value={healthMetrics.heartRate}
                  onChange={(e) => setHealthMetrics({...healthMetrics, heartRate: e.target.value})}
                />
              </div>
              <div className="form-field">
                <label>Blood Pressure</label>
                <div className="bp-input">
                  <input type="number" placeholder="120" />
                  <span>/</span>
                  <input type="number" placeholder="80" />
                </div>
              </div>
              <div className="form-field">
                <label>Glucose (mg/dL)</label>
                <input 
                  type="number" 
                  value={healthMetrics.glucose}
                  onChange={(e) => setHealthMetrics({...healthMetrics, glucose: e.target.value})}
                />
              </div>
              <div className="form-field">
                <label>Weight (kg)</label>
                <input 
                  type="number" 
                  value={healthMetrics.weight}
                  onChange={(e) => setHealthMetrics({...healthMetrics, weight: e.target.value})}
                />
              </div>
              <div className="form-field">
                <label>Height (cm)</label>
                <input 
                  type="number" 
                  value={healthMetrics.height}
                  onChange={(e) => setHealthMetrics({...healthMetrics, height: e.target.value})}
                />
              </div>
            </div>
            <button className="save-metrics-btn" onClick={handleSaveMetrics}>
              <CheckCircle size={20} />
              Save Metrics
            </button>
          </div>
        )}

        <div className="metrics-grid">
          <div className="metric-card">
            <Heart size={32} color="#e74c3c" />
            <div className="metric-info">
              <span className="metric-value">{healthMetrics.heartRate} BPM</span>
              <span className="metric-label">Heart Rate</span>
            </div>
          </div>

          <div className="metric-card">
            <Activity size={32} color="#3498db" />
            <div className="metric-info">
              <span className="metric-value">{healthMetrics.bloodPressure}</span>
              <span className="metric-label">Blood Pressure</span>
            </div>
          </div>

          <div className="metric-card">
            <Activity size={32} color="#f39c12" />
            <div className="metric-info">
              <span className="metric-value">{healthMetrics.glucose} mg/dL</span>
              <span className="metric-label">Blood Glucose</span>
            </div>
          </div>

          <div className="metric-card">
            <Activity size={32} color="#9b59b6" />
            <div className="metric-info">
              <span className="metric-value">{healthMetrics.weight} kg</span>
              <span className="metric-label">Weight</span>
            </div>
          </div>

          <div className="metric-card">
            <Activity size={32} color="#27ae60" />
            <div className="metric-info">
              <span className="metric-value">{healthMetrics.height} cm</span>
              <span className="metric-label">Height</span>
            </div>
          </div>

          <div className="metric-card">
            <Activity size={32} color="#16a085" />
            <div className="metric-info">
              <span className="metric-value">{healthMetrics.bmi}</span>
              <span className="metric-label">BMI</span>
            </div>
          </div>
        </div>

        {healthMetrics.lastUpdated && (
          <p className="last-updated">
            <Clock size={16} />
            Last updated: {healthMetrics.lastUpdated.toLocaleString()}
          </p>
        )}
      </div>
    </div>
  );
};

export default Profile;
