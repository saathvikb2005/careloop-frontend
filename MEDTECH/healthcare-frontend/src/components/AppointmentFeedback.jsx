import React, { useState } from 'react';
import PatientFeedback from './PatientFeedback';
import { Star, MessageCircle, ThumbsUp } from 'lucide-react';

const AppointmentFeedback = ({ appointment, onClose }) => {
  const [showFeedback, setShowFeedback] = useState(false);

  const handleFeedbackSubmit = (feedbackData) => {
    // Save feedback to localStorage for now
    const existingFeedback = JSON.parse(localStorage.getItem('doctorFeedback') || '[]');
    existingFeedback.push(feedbackData);
    localStorage.setItem('doctorFeedback', JSON.stringify(existingFeedback));
    
    console.log('Feedback submitted:', feedbackData);
    setShowFeedback(false);
    if (onClose) onClose();
  };

  if (showFeedback) {
    return (
      <PatientFeedback
        doctorId={appointment.doctorId}
        appointmentId={appointment.id}
        onClose={() => setShowFeedback(false)}
        onSubmit={handleFeedbackSubmit}
      />
    );
  }

  return (
    <div className="appointment-feedback-prompt">
      <div className="feedback-prompt-container">
        <div className="feedback-header">
          <div className="feedback-icon">
            <Star size={32} color="#FFD700" />
          </div>
          <h3>How was your appointment?</h3>
          <p>Your feedback helps improve healthcare services</p>
        </div>

        <div className="appointment-details">
          <h4>Appointment Details</h4>
          <div className="appointment-info">
            <p><strong>Doctor:</strong> {appointment.doctorName}</p>
            <p><strong>Date:</strong> {appointment.date}</p>
            <p><strong>Time:</strong> {appointment.time}</p>
            <p><strong>Type:</strong> {appointment.type}</p>
          </div>
        </div>

        <div className="feedback-actions">
          <button 
            className="btn-primary feedback-btn"
            onClick={() => setShowFeedback(true)}
          >
            <MessageCircle size={20} />
            Give Feedback
          </button>
          
          <button 
            className="btn-secondary skip-btn"
            onClick={onClose}
          >
            Skip for now
          </button>
        </div>

        <div className="feedback-benefits">
          <div className="benefit-item">
            <ThumbsUp size={16} />
            <span>Help other patients find great doctors</span>
          </div>
          <div className="benefit-item">
            <Star size={16} />
            <span>Share your experience anonymously if preferred</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        .appointment-feedback-prompt {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .feedback-prompt-container {
          background: white;
          border-radius: 16px;
          padding: 2rem;
          max-width: 500px;
          width: 90%;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          text-align: center;
        }

        .feedback-header {
          margin-bottom: 2rem;
        }

        .feedback-icon {
          margin-bottom: 1rem;
        }

        .feedback-header h3 {
          font-size: 1.5rem;
          font-weight: 600;
          color: #333;
          margin: 0 0 0.5rem 0;
        }

        .feedback-header p {
          color: #666;
          margin: 0;
        }

        .appointment-details {
          background: #f8f9fa;
          border-radius: 12px;
          padding: 1.5rem;
          margin: 1.5rem 0;
          text-align: left;
        }

        .appointment-details h4 {
          font-size: 1.1rem;
          font-weight: 600;
          color: #333;
          margin: 0 0 1rem 0;
        }

        .appointment-info p {
          margin: 0.5rem 0;
          color: #555;
        }

        .feedback-actions {
          display: flex;
          gap: 1rem;
          margin: 2rem 0;
        }

        .btn-primary, .btn-secondary {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.875rem 1.5rem;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          border: none;
          font-size: 0.9rem;
        }

        .btn-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          box-shadow: 0 4px 16px rgba(102, 126, 234, 0.3);
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
        }

        .btn-secondary {
          background: #f8f9fa;
          color: #666;
          border: 2px solid #e9ecef;
        }

        .btn-secondary:hover {
          background: #e9ecef;
          border-color: #dee2e6;
        }

        .feedback-benefits {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          text-align: left;
          padding-top: 1.5rem;
          border-top: 1px solid #e9ecef;
        }

        .benefit-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #666;
          font-size: 0.85rem;
        }
      `}</style>
    </div>
  );
};

export default AppointmentFeedback;