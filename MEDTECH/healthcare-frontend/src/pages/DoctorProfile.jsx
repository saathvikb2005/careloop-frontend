import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { enhancedAuthService } from "../utils/enhancedAuthService";
import "./DoctorProfile.css"; // Import the CSS file
import { User } from 'lucide-react';

function DoctorProfile() {
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [updateLoading, setUpdateLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctorProfile = () => {
      try {
        setLoading(true);
        
        // Get current user from localStorage
        const authStatus = enhancedAuthService.getAuthStatus();
        
        if (!authStatus.isAuthenticated || !authStatus.user) {
          setError("Please log in to view your profile.");
          setLoading(false);
          return;
        }

        // Create doctor profile from current user
        const doctorData = {
          id: authStatus.user.id || 2,
          name: authStatus.user.name || "Dr. Sarah Smith",
          email: authStatus.user.email || "sarah.smith@hospital.com",
          specialty: authStatus.user.specialty || "Cardiology",
          phone: authStatus.user.phone || "+1 (555) 123-4567",
          experience: authStatus.user.experience || "10 years",
          education: authStatus.user.education || "MD from Harvard Medical School",
          license: authStatus.user.license || "MD12345",
          bio: authStatus.user.bio || "Experienced cardiologist dedicated to providing excellent patient care.",
        };

        setDoctor(doctorData);
        setFormData(doctorData);
        setError(null);
      } catch (err) {
        console.error(err);
        setError("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctorProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = () => {
    try {
      setUpdateLoading(true);
      
      // Update localStorage with new profile data
      const authStatus = enhancedAuthService.getAuthStatus();
      if (authStatus.user) {
        const updatedUser = {
          ...authStatus.user,
          name: formData.name,
          email: formData.email,
          specialty: formData.specialty,
          phone: formData.phone,
          experience: formData.experience,
          education: formData.education,
          license: formData.license,
          bio: formData.bio,
        };
        
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        setDoctor(formData);
        setEditMode(false);
        alert("Profile updated successfully!");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to update profile.");
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleLogout = () => {
    enhancedAuthService.logout();
    navigate("/login");
  };

  if (loading) return <p className="loading-text">Loading profile...</p>;
  if (error) return <p className="error-text">{error}</p>;
  if (!doctor) return <p className="error-text">No profile data available.</p>;

  return (
    <div className="profile-container">
      <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
        <header style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <User size={28} />
          <h1>Doctor Profile</h1>
        </header>
        <p>View and edit your profile and credentials.</p>
      </div>
      
      <h2 className="profile-header">My Profile</h2>
      
      <div className="profile-card">
        {editMode ? (
          <form className="edit-form" onSubmit={(e) => e.preventDefault()}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name || ""}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your full name"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email || ""}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="text"
                name="phone"
                value={formData.phone || ""}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your phone number"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Specialization</label>
              <input
                type="text"
                name="specialization"
                value={formData.specialization || ""}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your specialization"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Experience (Years)</label>
              <input
                type="number"
                name="experience_years"
                value={formData.experience_years || ""}
                onChange={handleChange}
                className="form-input"
                placeholder="Years of experience"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Qualifications</label>
              <input
                type="text"
                name="qualifications"
                value={formData.qualifications || ""}
                onChange={handleChange}
                className="form-input"
                placeholder="Your qualifications"
              />
            </div>

            <div className="form-group">
              <label className="form-label">License Number</label>
              <input
                type="text"
                name="license_number"
                value={formData.license_number || ""}
                onChange={handleChange}
                className="form-input"
                placeholder="Medical license number"
              />
            </div>

            <div className="form-group full-width">
              <label className="form-label">Bio</label>
              <textarea
                name="bio"
                value={formData.bio || ""}
                onChange={handleChange}
                className="form-textarea"
                placeholder="Tell us about yourself and your expertise..."
              />
            </div>

            <div className="form-group">
              <label className="form-label">Consultation Fee ($)</label>
              <input
                type="number"
                name="consultation_fee"
                value={formData.consultation_fee || ""}
                onChange={handleChange}
                className="form-input"
                placeholder="Consultation fee"
              />
            </div>

            <div className="form-group full-width">
              <label className="form-label">Availability</label>
              <input
                type="text"
                name="availability"
                value={formData.availability || ""}
                onChange={handleChange}
                className="form-input"
                placeholder="Your working hours and availability"
              />
            </div>

            <div className="button-group">
              <button 
                onClick={handleUpdate} 
                disabled={updateLoading}
                className="btn btn-primary"
              >
                {updateLoading ? "Updating..." : "Save Changes"}
              </button>
              <button 
                onClick={() => setEditMode(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="profile-view">
              <div className="profile-field">
                <span className="field-label">Full Name</span>
                <span className="field-value">{doctor.name}</span>
              </div>

              <div className="profile-field">
                <span className="field-label">Email Address</span>
                <span className="field-value">{doctor.email}</span>
              </div>

              <div className="profile-field">
                <span className="field-label">Phone Number</span>
                <span className="field-value">{doctor.phone}</span>
              </div>

              <div className="profile-field">
                <span className="field-label">Specialization</span>
                <span className="field-value">{doctor.specialization}</span>
              </div>

              <div className="profile-field experience-field">
                <span className="field-label">Experience</span>
                <span className="field-value experience-value">
                  {doctor.experience_years} years
                </span>
              </div>

              <div className="profile-field">
                <span className="field-label">Qualifications</span>
                <span className="field-value">{doctor.qualifications}</span>
              </div>

              <div className="profile-field">
                <span className="field-label">License Number</span>
                <span className="field-value">{doctor.license_number}</span>
              </div>

              <div className="profile-field bio-field">
                <span className="field-label">Bio</span>
                <span className="field-value">{doctor.bio}</span>
              </div>

              <div className="profile-field fee-field">
                <span className="field-label">Consultation Fee</span>
                <span className="field-value fee-value">
                  ${doctor.consultation_fee}
                </span>
              </div>

              <div className="profile-field">
                <span className="field-label">Availability</span>
                <span className="field-value">{doctor.availability}</span>
              </div>
            </div>

            <div className="button-group">
              <button 
                onClick={() => setEditMode(true)}
                className="btn btn-primary"
              >
                Edit Profile
              </button>
              <button 
                onClick={handleLogout}
                className="btn btn-danger"
              >
                Logout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default DoctorProfile;