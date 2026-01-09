import React, { useState, useEffect } from 'react';
import { CheckCircle, Circle, Smile, Meh, Frown, Activity, Utensils, Moon, Heart } from 'lucide-react';
import './DailyHealthCheckin.css';

const DailyHealthCheckin = () => {
  const [checkinData, setCheckinData] = useState({
    mood: null,
    pain: 0,
    sleepQuality: 0,
    appetite: null,
    medicationTaken: false,
    exercised: false,
    waterIntake: 0,
    notes: ''
  });

  const [wellnessScore, setWellnessScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const questions = [
    {
      id: 'mood',
      question: 'How are you feeling today?',
      type: 'emoji',
      options: [
        { value: 'great', icon: Smile, label: 'Great', color: '#27ae60' },
        { value: 'okay', icon: Meh, label: 'Okay', color: '#f39c12' },
        { value: 'bad', icon: Frown, label: 'Not Good', color: '#e74c3c' }
      ]
    },
    {
      id: 'pain',
      question: 'Any pain or discomfort? (0-10)',
      type: 'scale',
      max: 10
    },
    {
      id: 'sleepQuality',
      question: 'How well did you sleep? (0-10)',
      type: 'scale',
      max: 10
    },
    {
      id: 'appetite',
      question: 'How is your appetite?',
      type: 'choice',
      options: ['Good', 'Normal', 'Poor']
    }
  ];

  const calculateWellnessScore = (data) => {
    let score = 0;
    
    // Mood scoring
    if (data.mood === 'great') score += 25;
    else if (data.mood === 'okay') score += 15;
    else if (data.mood === 'bad') score += 5;

    // Pain scoring (inverse)
    score += (10 - data.pain) * 2;

    // Sleep scoring
    score += data.sleepQuality * 2;

    // Appetite scoring
    if (data.appetite === 'Good') score += 15;
    else if (data.appetite === 'Normal') score += 10;
    else if (data.appetite === 'Poor') score += 5;

    // Habits scoring
    if (data.medicationTaken) score += 10;
    if (data.exercised) score += 10;
    if (data.waterIntake >= 8) score += 10;

    return Math.min(Math.round(score), 100);
  };

  const handleSelection = (questionId, value) => {
    const newData = { ...checkinData, [questionId]: value };
    setCheckinData(newData);
  };

  const handleSubmit = () => {
    const score = calculateWellnessScore(checkinData);
    setWellnessScore(score);
    setIsCompleted(true);
    
    // Save to backend
    console.log('Submitting check-in:', checkinData, 'Score:', score);
  };

  return (
    <div className="daily-checkin">
      <div className="checkin-header">
        <h1>Daily Health Check-In</h1>
        <p className="checkin-date">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {!isCompleted ? (
        <div className="checkin-form">
          {/* Mood Question */}
          <div className="question-card">
            <h3>{questions[0].question}</h3>
            <div className="emoji-options">
              {questions[0].options.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.value}
                    className={`emoji-btn ${checkinData.mood === option.value ? 'selected' : ''}`}
                    onClick={() => handleSelection('mood', option.value)}
                    style={{ borderColor: checkinData.mood === option.value ? option.color : '#ddd' }}
                  >
                    <Icon size={48} color={option.color} />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pain Scale */}
          <div className="question-card">
            <h3>{questions[1].question}</h3>
            <div className="scale-container">
              <input
                type="range"
                min="0"
                max="10"
                value={checkinData.pain}
                onChange={(e) => handleSelection('pain', parseInt(e.target.value))}
                className="scale-slider"
              />
              <div className="scale-value">{checkinData.pain}</div>
            </div>
            <div className="scale-labels">
              <span>No Pain</span>
              <span>Severe</span>
            </div>
          </div>

          {/* Sleep Quality */}
          <div className="question-card">
            <h3>{questions[2].question}</h3>
            <div className="scale-container">
              <input
                type="range"
                min="0"
                max="10"
                value={checkinData.sleepQuality}
                onChange={(e) => handleSelection('sleepQuality', parseInt(e.target.value))}
                className="scale-slider"
              />
              <div className="scale-value">{checkinData.sleepQuality}</div>
            </div>
            <div className="scale-labels">
              <span>Poor</span>
              <span>Excellent</span>
            </div>
          </div>

          {/* Appetite */}
          <div className="question-card">
            <h3>{questions[3].question}</h3>
            <div className="choice-options">
              {questions[3].options.map((option) => (
                <button
                  key={option}
                  className={`choice-btn ${checkinData.appetite === option ? 'selected' : ''}`}
                  onClick={() => handleSelection('appetite', option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {/* Daily Habits */}
          <div className="question-card">
            <h3>Today's Health Habits</h3>
            <div className="habits-checklist">
              <label className="habit-item">
                <input
                  type="checkbox"
                  checked={checkinData.medicationTaken}
                  onChange={(e) => handleSelection('medicationTaken', e.target.checked)}
                />
                <span>Took all medications</span>
              </label>
              <label className="habit-item">
                <input
                  type="checkbox"
                  checked={checkinData.exercised}
                  onChange={(e) => handleSelection('exercised', e.target.checked)}
                />
                <span>Exercised or walked</span>
              </label>
              <div className="habit-item">
                <span>Glasses of water:</span>
                <input
                  type="number"
                  min="0"
                  max="15"
                  value={checkinData.waterIntake}
                  onChange={(e) => handleSelection('waterIntake', parseInt(e.target.value) || 0)}
                  className="water-input"
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="question-card">
            <h3>Additional Notes (Optional)</h3>
            <textarea
              className="notes-textarea"
              placeholder="Any concerns or observations..."
              value={checkinData.notes}
              onChange={(e) => handleSelection('notes', e.target.value)}
              rows="4"
            />
          </div>

          <button className="submit-btn" onClick={handleSubmit}>
            Complete Check-In
          </button>
        </div>
      ) : (
        <div className="checkin-complete">
          <div className="wellness-score-display">
            <CheckCircle size={64} color="#27ae60" />
            <h2>Check-In Complete!</h2>
            <div className="score-circle">
              <span className="score-value">{wellnessScore}</span>
              <span className="score-label">Wellness Score</span>
            </div>
            <p className="score-message">
              {wellnessScore >= 80 ? 'Excellent! Keep up the great work!' :
               wellnessScore >= 60 ? 'Good job! Stay consistent with your health habits.' :
               'Let\'s focus on improving your wellness. Consider contacting your doctor.'}
            </p>
          </div>
          <button className="new-checkin-btn" onClick={() => setIsCompleted(false)}>
            Start New Check-In
          </button>
        </div>
      )}
    </div>
  );
};

export default DailyHealthCheckin;
