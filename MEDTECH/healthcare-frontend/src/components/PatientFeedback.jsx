import React, { useState } from 'react';
import {
  Star,
  Heart,
  MessageCircle,
  Send,
  ThumbsUp,
  ThumbsDown,
  User,
  Calendar,
  Clock,
  CheckCircle,
  X,
  Stethoscope,
  Award,
  Sparkles
} from 'lucide-react';
import './PatientFeedback.css';

const PatientFeedback = ({ doctorId, appointmentId, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    rating: 0,
    experience: '',
    communication: 5,
    punctuality: 5,
    cleanliness: 5,
    wouldRecommend: null,
    treatmentEffectiveness: 5,
    waitTime: '',
    specificFeedback: {
      positive: [],
      improvements: []
    },
    anonymous: false,
    allowContact: true
  });

  const [hoverRating, setHoverRating] = useState(0);
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const positiveOptions = [
    'Excellent bedside manner',
    'Clear explanations',
    'Listened carefully',
    'Professional attitude',
    'Thorough examination',
    'Helpful staff',
    'Clean facilities',
    'On-time appointment'
  ];

  const improvementOptions = [
    'Reduce wait time',
    'Better communication',
    'More thorough examination',
    'Cleaner facilities',
    'Friendlier staff',
    'Better appointment scheduling',
    'More detailed explanations',
    'Follow-up care'
  ];

  const handleRatingClick = (rating) => {
    setFormData(prev => ({ ...prev, rating }));
  };

  const handleCategoryRating = (category, rating) => {
    setFormData(prev => ({ ...prev, [category]: rating }));
  };

  const handleRecommendation = (value) => {
    setFormData(prev => ({ ...prev, wouldRecommend: value }));
  };

  const handleFeedbackToggle = (type, option) => {
    setFormData(prev => ({
      ...prev,
      specificFeedback: {
        ...prev.specificFeedback,
        [type]: prev.specificFeedback[type].includes(option)
          ? prev.specificFeedback[type].filter(item => item !== option)
          : [...prev.specificFeedback[type], option]
      }
    }));
  };

  const handleSubmit = async () => {
    if (formData.rating === 0) {
      alert('Please provide an overall rating');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const feedbackData = {
        ...formData,
        doctorId,
        appointmentId,
        submittedAt: new Date().toISOString(),
        id: Date.now().toString()
      };

      if (onSubmit) {
        onSubmit(feedbackData);
      }

      setSubmitted(true);
      
      setTimeout(() => {
        if (onClose) onClose();
      }, 2000);
      
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => setStep(prev => Math.min(prev + 1, 4));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  if (submitted) {
    return (
      <div className="patient-feedback-container">
        <div className="feedback-modal">
          <div className="success-state">
            <div className="success-icon">
              <CheckCircle size={64} />
            </div>
            <h2>Thank You for Your Feedback!</h2>
            <p>Your feedback helps us improve our services and helps other patients make informed decisions.</p>
            <div className="success-actions">
              <button onClick={onClose} className="btn primary">
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="patient-feedback-container">
      <div className="feedback-modal">
        {/* Header */}
        <div className="feedback-header">
          <div className="header-content">
            <div className="header-icon">
              <Heart />
            </div>
            <div>
              <h2>Share Your Experience</h2>
              <p>Your feedback helps improve healthcare services</p>
            </div>
          </div>
          <button onClick={onClose} className="close-btn">
            <X size={20} />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${(step / 4) * 100}%` }}></div>
        </div>
        <div className="progress-steps">
          {[1, 2, 3, 4].map(num => (
            <div key={num} className={`step ${step >= num ? 'active' : ''}`}>
              <span>{num}</span>
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="feedback-content">
          {step === 1 && (
            <div className="step-content">
              <h3>Overall Experience</h3>
              <p>How would you rate your overall experience?</p>
              
              <div className="rating-section">
                <div className="star-rating">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      className={`star ${star <= (hoverRating || formData.rating) ? 'filled' : ''}`}
                      onClick={() => handleRatingClick(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                    >
                      <Star size={32} fill={star <= (hoverRating || formData.rating) ? '#FFD700' : 'none'} />
                    </button>
                  ))}
                </div>
                <div className="rating-labels">
                  <span>Poor</span>
                  <span>Excellent</span>
                </div>
              </div>

              <div className="experience-textarea">
                <label>Tell us about your experience (optional)</label>
                <textarea
                  value={formData.experience}
                  onChange={(e) => setFormData(prev => ({ ...prev, experience: e.target.value }))}
                  placeholder="Share details about your visit, what went well, or what could be improved..."
                  rows={4}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="step-content">
              <h3>Detailed Ratings</h3>
              <p>Rate specific aspects of your experience</p>
              
              <div className="category-ratings">
                {[
                  { key: 'communication', label: 'Communication', icon: MessageCircle },
                  { key: 'punctuality', label: 'Punctuality', icon: Clock },
                  { key: 'cleanliness', label: 'Cleanliness', icon: Sparkles },
                  { key: 'treatmentEffectiveness', label: 'Treatment Quality', icon: Award }
                ].map(({ key, label, icon: Icon }) => (
                  <div key={key} className="category-item">
                    <div className="category-header">
                      <Icon size={20} />
                      <span>{label}</span>
                    </div>
                    <div className="category-stars">
                      {[1, 2, 3, 4, 5].map(rating => (
                        <button
                          key={rating}
                          className={`star ${rating <= formData[key] ? 'filled' : ''}`}
                          onClick={() => handleCategoryRating(key, rating)}
                        >
                          <Star size={20} fill={rating <= formData[key] ? '#FFD700' : 'none'} />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="wait-time-section">
                <label>How long did you wait for your appointment?</label>
                <select
                  value={formData.waitTime}
                  onChange={(e) => setFormData(prev => ({ ...prev, waitTime: e.target.value }))}
                >
                  <option value="">Select wait time</option>
                  <option value="0-5">0-5 minutes</option>
                  <option value="5-15">5-15 minutes</option>
                  <option value="15-30">15-30 minutes</option>
                  <option value="30-60">30-60 minutes</option>
                  <option value="60+">More than 1 hour</option>
                </select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="step-content">
              <h3>Specific Feedback</h3>
              <p>What did we do well? What can we improve?</p>
              
              <div className="feedback-sections">
                <div className="feedback-section positive">
                  <h4><ThumbsUp size={20} /> What went well?</h4>
                  <div className="feedback-options">
                    {positiveOptions.map(option => (
                      <button
                        key={option}
                        className={`feedback-option ${formData.specificFeedback.positive.includes(option) ? 'selected' : ''}`}
                        onClick={() => handleFeedbackToggle('positive', option)}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="feedback-section improvements">
                  <h4><ThumbsDown size={20} /> What could be improved?</h4>
                  <div className="feedback-options">
                    {improvementOptions.map(option => (
                      <button
                        key={option}
                        className={`feedback-option ${formData.specificFeedback.improvements.includes(option) ? 'selected' : ''}`}
                        onClick={() => handleFeedbackToggle('improvements', option)}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="recommendation-section">
                <h4>Would you recommend this doctor to others?</h4>
                <div className="recommendation-buttons">
                  <button
                    className={`recommend-btn ${formData.wouldRecommend === true ? 'selected positive' : ''}`}
                    onClick={() => handleRecommendation(true)}
                  >
                    <ThumbsUp size={20} />
                    Yes, I would recommend
                  </button>
                  <button
                    className={`recommend-btn ${formData.wouldRecommend === false ? 'selected negative' : ''}`}
                    onClick={() => handleRecommendation(false)}
                  >
                    <ThumbsDown size={20} />
                    No, I would not recommend
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="step-content">
              <h3>Privacy & Submission</h3>
              <p>Review your feedback and choose your privacy preferences</p>
              
              <div className="feedback-summary">
                <h4>Your Feedback Summary</h4>
                <div className="summary-item">
                  <span>Overall Rating:</span>
                  <div className="summary-stars">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star key={star} size={16} fill={star <= formData.rating ? '#FFD700' : 'none'} />
                    ))}
                  </div>
                </div>
                <div className="summary-item">
                  <span>Recommendation:</span>
                  <span className={formData.wouldRecommend ? 'positive' : 'negative'}>
                    {formData.wouldRecommend === null ? 'Not specified' : formData.wouldRecommend ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>

              <div className="privacy-options">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.anonymous}
                    onChange={(e) => setFormData(prev => ({ ...prev, anonymous: e.target.checked }))}
                  />
                  <span>Submit feedback anonymously</span>
                </label>
                
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.allowContact}
                    onChange={(e) => setFormData(prev => ({ ...prev, allowContact: e.target.checked }))}
                  />
                  <span>Allow healthcare provider to contact me about this feedback</span>
                </label>
              </div>

              <div className="terms-notice">
                <p>By submitting this feedback, you agree to our terms of service and privacy policy. Your feedback may be used to improve healthcare services.</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="feedback-footer">
          <div className="footer-buttons">
            {step > 1 && (
              <button onClick={prevStep} className="btn secondary">
                Previous
              </button>
            )}
            
            {step < 4 ? (
              <button 
                onClick={nextStep} 
                className="btn primary"
                disabled={step === 1 && formData.rating === 0}
              >
                Next
              </button>
            ) : (
              <button 
                onClick={handleSubmit} 
                className="btn primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                <Send size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientFeedback;