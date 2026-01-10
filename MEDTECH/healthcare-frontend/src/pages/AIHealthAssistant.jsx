import React, { useState } from 'react';
import axios from 'axios';
import { 
  Brain, Search, MessageCircle, Activity, AlertTriangle, TrendingUp, 
  Sparkles, Send, Bot, User, Heart, Shield, Clock, CheckCircle, 
  Info, Stethoscope, FileText, BarChart, Zap, Eye, Utensils, Apple
} from 'lucide-react';
import './AIHealthAssistant.css';

const AIHealthAssistant = () => {
  const [activeTab, setActiveTab] = useState('chat');
  const [chatMessages, setChatMessages] = useState([
    {
      type: 'bot',
      message: 'Hello! I\'m your AI Health Assistant. I can help you with symptom analysis, health insights, and medical questions. How can I assist you today?',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [symptoms, setSymptoms] = useState([]);
  const [symptomInput, setSymptomInput] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [specialistRecommendation, setSpecialistRecommendation] = useState(null);
  const [isLoadingSpecialist, setIsLoadingSpecialist] = useState(false);

  // Diet Predictor States
  const [formData, setFormData] = useState({
    Age: '',
    BMI: '',
    ActivityLevel: '',
    Diabetes: false,
    Hypertension: false
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const commonSymptoms = [
    'Headache', 'Fever', 'Cough', 'Fatigue', 'Nausea', 
    'Chest Pain', 'Shortness of Breath', 'Dizziness', 
    'Abdominal Pain', 'Sore Throat', 'Body Aches', 'Chills'
  ];

  // Diet Predictor Constants and Functions
  const activityOptions = ["Sedentary", "Light", "Moderate", "Active"];

  const handleChange = (e) => {
    const { id, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [id]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Ensure numeric types
      const payload = {
        ...formData,
        Age: parseInt(formData.Age),
        BMI: parseFloat(formData.BMI)
      };

      const response = await axios.post('http://127.0.0.1:8485/predict', payload);
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Failed to fetch prediction. Ensure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  // Helper to sort probabilities
  const sortedProbs = result
    ? Object.entries(result.Probabilities).sort(([, a], [, b]) => b - a)
    : [];

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      type: 'user',
      message: inputMessage,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setInputMessage('');

    // Simulate AI response
    setTimeout(() => {
      const botResponse = {
        type: 'bot',
        message: generateAIResponse(inputMessage),
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, botResponse]);
    }, 1500);
  };

  const generateAIResponse = (query) => {
    // Mock AI responses - replace with actual AI API
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('fever') || lowerQuery.includes('temperature')) {
      return 'A fever is usually a sign that your body is fighting an infection. For adults, a fever is generally considered 100.4°F (38°C) or higher. I recommend:\n\n1. Monitor your temperature regularly\n2. Stay hydrated\n3. Rest adequately\n4. If fever persists beyond 3 days or exceeds 103°F (39.4°C), consult a doctor immediately.\n\nWould you like to log this symptom for tracking?';
    }
    
    if (lowerQuery.includes('headache') || lowerQuery.includes('head pain')) {
      return 'Headaches can have various causes. Common types include:\n\n• Tension headaches (most common)\n• Migraines\n• Cluster headaches\n• Sinus headaches\n\nImmediate relief tips:\n1. Rest in a quiet, dark room\n2. Apply cold or warm compress\n3. Stay hydrated\n4. Gentle neck stretches\n\nSeek immediate medical attention if you experience sudden severe headache, vision changes, or difficulty speaking.';
    }

    if (lowerQuery.includes('diabetes') || lowerQuery.includes('blood sugar')) {
      return 'I can help you manage diabetes better. Key points:\n\n• Monitor blood glucose regularly\n• Follow prescribed medication schedule\n• Maintain healthy diet (low glycemic index foods)\n• Regular physical activity (30 min/day)\n• Annual check-ups\n\nYour recent glucose readings show you\'re within target range. Keep up the good work!';
    }

    return 'I understand your concern. Based on the information provided, I recommend:\n\n1. Monitor your symptoms\n2. Keep a symptom diary\n3. Consult with your doctor if symptoms worsen\n\nWould you like me to analyze your symptoms in detail or schedule a consultation?';
  };

  const addSymptom = (symptom) => {
    if (!symptoms.includes(symptom)) {
      setSymptoms(prev => [...prev, symptom]);
    }
    setSymptomInput('');
  };

  const removeSymptom = (symptom) => {
    setSymptoms(prev => prev.filter(s => s !== symptom));
  };

  const getSpecialistRecommendation = async (symptomsList) => {
    setIsLoadingSpecialist(true);
    setSpecialistRecommendation(null);
    
    try {
      const symptomsText = symptomsList.join(', ');
      const response = await axios.post('http://localhost:8484/analyze-symptoms', {
        symptoms: symptomsText
      });
      
      setSpecialistRecommendation({
        specialist: response.data.specialist,
        symptoms: symptomsList,
        timestamp: new Date()
      });
    } catch (error) {
      console.error('Error getting specialist recommendation:', error);
      setSpecialistRecommendation({
        error: 'Unable to connect to AI specialist service. Please ensure the AI agent is running on port 8484.',
        symptoms: symptomsList
      });
    } finally {
      setIsLoadingSpecialist(false);
    }
  };

  const analyzeSymptoms = async () => {
    if (symptoms.length === 0) {
      alert('Please add at least one symptom');
      return;
    }

    setIsAnalyzing(true);
    
    // Get AI specialist recommendation
    await getSpecialistRecommendation(symptoms);

    // Simulate AI analysis
    setTimeout(() => {
      const mockAnalysis = {
        possibleConditions: [
          {
            name: 'Common Cold',
            probability: 75,
            severity: 'mild',
            description: 'Viral infection of the upper respiratory tract',
            recommendations: [
              'Rest and stay hydrated',
              'Over-the-counter cold medications',
              'Usually resolves in 7-10 days'
            ]
          },
          {
            name: 'Flu (Influenza)',
            probability: 45,
            severity: 'moderate',
            description: 'Viral infection affecting respiratory system',
            recommendations: [
              'Antiviral medications if caught early',
              'Rest and fluids',
              'Monitor for complications'
            ]
          },
          {
            name: 'Allergic Reaction',
            probability: 30,
            severity: 'mild',
            description: 'Body\'s immune response to allergens',
            recommendations: [
              'Identify and avoid triggers',
              'Antihistamines may help',
              'Consult allergist if symptoms persist'
            ]
          }
        ],
        urgencyLevel: 'routine',
        nextSteps: [
          'Monitor symptoms for 24-48 hours',
          'Rest and stay hydrated',
          'Take over-the-counter medications as needed',
          'Seek medical attention if symptoms worsen'
        ],
        whenToSeekHelp: [
          'Difficulty breathing',
          'High fever (>103°F)',
          'Symptoms lasting more than 10 days',
          'Severe chest pain'
        ]
      };

      setAnalysis(mockAnalysis);
      setIsAnalyzing(false);
    }, 2000);
  };

  const getUrgencyColor = (level) => {
    switch(level) {
      case 'emergency': return '#e74c3c';
      case 'urgent': return '#f39c12';
      case 'routine': return '#27ae60';
      default: return '#95a5a6';
    }
  };

  return (
    <div className="ai-health-assistant">
      {/* Enhanced Header */}
      <div className="assistant-header">
        <div className="header-content">
          <div className="header-icon-container">
            <Brain size={48} className="header-icon" />
            <div className="ai-pulse"></div>
          </div>
          <div className="header-text">
            <h1>AI Health Assistant</h1>
            <p>Advanced AI-powered healthcare insights and personalized medical guidance</p>
            <div className="header-stats">
              <div className="stat-item">
                <Heart size={16} />
                <span>24/7 Support</span>
              </div>
              <div className="stat-item">
                <Shield size={16} />
                <span>Secure & Private</span>
              </div>
              <div className="stat-item">
                <Stethoscope size={16} />
                <span>Medical Grade</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Tab Navigation */}
      <div className="tab-navigation">
        <div className="tabs-container">
          <button 
            className={`tab-btn ${activeTab === 'chat' ? 'active' : ''}`}
            onClick={() => setActiveTab('chat')}
          >
            <div className="tab-icon">
              <MessageCircle size={20} />
            </div>
            <div className="tab-content">
              <span className="tab-title">AI Chat</span>
              <span className="tab-subtitle">Interactive consultation</span>
            </div>
          </button>
          <button 
            className={`tab-btn ${activeTab === 'symptoms' ? 'active' : ''}`}
            onClick={() => setActiveTab('symptoms')}
          >
            <div className="tab-icon">
              <Search size={20} />
            </div>
            <div className="tab-content">
              <span className="tab-title">Symptom Checker</span>
              <span className="tab-subtitle">AI-powered analysis</span>
            </div>
          </button>
          <button 
            className={`tab-btn ${activeTab === 'insights' ? 'active' : ''}`}
            onClick={() => window.location.href = 'http://127.0.0.1:3001/insights.html'}
          >
            <div className="tab-icon">
              <TrendingUp size={20} />
            </div>
            <div className="tab-content">
              <span className="tab-title">Health Insights</span>
              <span className="tab-subtitle">Personalized analytics</span>
            </div>
          </button>
          <button 
            className={`tab-btn ${activeTab === 'diet' ? 'active' : ''}`}
            onClick={() => setActiveTab('diet')}
          >
            <div className="tab-icon">
              <Utensils size={20} />
            </div>
            <div className="tab-content">
              <span className="tab-title">Diet Predictor</span>
              <span className="tab-subtitle">AI nutrition planning</span>
            </div>
          </button>
          <button 
            className={`tab-btn ${activeTab === 'specialist' ? 'active' : ''}`}
            onClick={() => setActiveTab('specialist')}
          >
            <div className="tab-icon">
              <Stethoscope size={20} />
            </div>
            <div className="tab-content">
              <span className="tab-title">Specialist Finder</span>
              <span className="tab-subtitle">AI-powered matching</span>
            </div>
          </button>
        </div>
      </div>

      {/* AI Chat Tab */}
      {activeTab === 'chat' && (
        <div className="chat-container">
          <div className="chat-messages">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`message ${msg.type}`}>
                <div className="message-icon">
                  {msg.type === 'bot' ? <Bot size={24} /> : <User size={24} />}
                </div>
                <div className="message-content">
                  <div className="message-text">{msg.message}</div>
                  <div className="message-time">
                    {msg.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="chat-input-container">
            <input
              type="text"
              placeholder="Ask me anything about your health..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              className="chat-input"
            />
            <button className="send-btn" onClick={handleSendMessage}>
              <Send size={20} />
            </button>
          </div>

          <div className="quick-questions">
            <p>Quick questions:</p>
            <div className="question-chips">
              <button onClick={() => setInputMessage('How can I manage my diabetes better?')}>
                Diabetes management
              </button>
              <button onClick={() => setInputMessage('What should I do about persistent headaches?')}>
                Headache advice
              </button>
              <button onClick={() => setInputMessage('Tips for better sleep')}>
                Sleep tips
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Symptom Checker Tab */}
      {activeTab === 'symptoms' && (
        <div className="symptom-checker">
          <div className="symptom-input-section">
            <h2>What symptoms are you experiencing?</h2>
            <div className="symptom-input-group">
              <input
                type="text"
                placeholder="Type a symptom or select from common ones below..."
                value={symptomInput}
                onChange={(e) => setSymptomInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && symptomInput && addSymptom(symptomInput)}
              />
              <button onClick={() => symptomInput && addSymptom(symptomInput)}>
                Add
              </button>
            </div>

            <div className="common-symptoms">
              <p>Common symptoms:</p>
              <div className="symptom-chips">
                {commonSymptoms.map(symptom => (
                  <button 
                    key={symptom}
                    onClick={() => addSymptom(symptom)}
                    className={symptoms.includes(symptom) ? 'selected' : ''}
                  >
                    {symptom}
                  </button>
                ))}
              </div>
            </div>

            {symptoms.length > 0 && (
              <div className="selected-symptoms">
                <h3>Your Symptoms:</h3>
                <div className="symptom-list">
                  {symptoms.map(symptom => (
                    <div key={symptom} className="symptom-tag">
                      {symptom}
                      <button onClick={() => removeSymptom(symptom)}>×</button>
                    </div>
                  ))}
                </div>
                <button 
                  className="analyze-btn"
                  onClick={analyzeSymptoms}
                  disabled={isAnalyzing}
                >
                  {isAnalyzing ? (
                    <>
                      <Sparkles className="spinning" size={20} />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Brain size={20} />
                      Analyze Symptoms
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {analysis && (
            <div className="analysis-results">
              <div className="urgency-banner" style={{ background: getUrgencyColor(analysis.urgencyLevel) }}>
                <AlertTriangle size={24} />
                <span>Urgency Level: {analysis.urgencyLevel.toUpperCase()}</span>
              </div>

              <div className="possible-conditions">
                <h3>Possible Conditions:</h3>
                {analysis.possibleConditions.map((condition, idx) => (
                  <div key={idx} className={`condition-card severity-${condition.severity}`}>
                    <div className="condition-header">
                      <h4>{condition.name}</h4>
                      <div className="probability-badge">
                        {condition.probability}% match
                      </div>
                    </div>
                    <p className="condition-description">{condition.description}</p>
                    <div className="recommendations">
                      <strong>Recommendations:</strong>
                      <ul>
                        {condition.recommendations.map((rec, i) => (
                          <li key={i}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>

              <div className="next-steps-section">
                <h3>Next Steps:</h3>
                <ul className="next-steps-list">
                  {analysis.nextSteps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ul>
              </div>

              <div className="warning-section">
                <h3>
                  <AlertTriangle size={20} />
                  Seek Immediate Medical Attention If:
                </h3>
                <ul className="warning-list">
                  {analysis.whenToSeekHelp.map((warning, idx) => (
                    <li key={idx}>{warning}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* AI Specialist Recommendation Section */}
          {specialistRecommendation && (
            <div className="specialist-recommendation-card">
              {specialistRecommendation.error ? (
                <div className="specialist-error">
                  <AlertTriangle size={24} color="#e74c3c" />
                  <p>{specialistRecommendation.error}</p>
                  <small>Make sure to start the AI agent: cd ai-agent-specialist && npm start</small>
                </div>
              ) : (
                <>
                  <div className="specialist-header">
                    <Stethoscope size={32} className="specialist-icon" />
                    <h3>🤖 AI Specialist Recommendation</h3>
                  </div>
                  <div className="specialist-content">
                    <div className="specialist-badge">
                      <h2>{specialistRecommendation.specialist}</h2>
                      <p className="specialist-subtitle">Recommended Specialist</p>
                    </div>
                    <div className="specialist-info">
                      <div className="info-item">
                        <Activity size={18} />
                        <span>Based on symptoms: {specialistRecommendation.symptoms.join(', ')}</span>
                      </div>
                      <div className="info-item">
                        <Clock size={18} />
                        <span>Generated: {specialistRecommendation.timestamp.toLocaleTimeString()}</span>
                      </div>
                      <div className="info-item">
                        <Sparkles size={18} />
                        <span>Powered by Google Gemini AI</span>
                      </div>
                    </div>
                    <div className="specialist-actions">
                      <button className="btn-primary">
                        <Search size={18} />
                        Find {specialistRecommendation.specialist} Near Me
                      </button>
                      <button className="btn-secondary">
                        <MessageCircle size={18} />
                        Book Consultation
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {isLoadingSpecialist && (
            <div className="loading-specialist">
              <Sparkles className="spinning" size={32} />
              <p>AI is analyzing your symptoms to recommend the best specialist...</p>
            </div>
          )}
        </div>
      )}

      {/* Specialist Finder Tab */}
      {activeTab === 'specialist' && (
        <div className="specialist-finder-container">
          <div className="specialist-finder-header">
            <div className="finder-icon">
              <Stethoscope size={48} />
            </div>
            <div className="finder-content">
              <h2>🤖 AI Specialist Finder</h2>
              <p>Describe your symptoms and let our AI recommend the perfect specialist for you</p>
            </div>
          </div>

          <div className="specialist-input-section">
            <h3>Tell us about your symptoms</h3>
            <div className="symptom-input-box">
              <input
                type="text"
                placeholder="e.g., chest pain, shortness of breath"
                value={symptomInput}
                onChange={(e) => setSymptomInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && symptomInput && addSymptom(symptomInput)}
              />
              <button onClick={() => symptomInput && addSymptom(symptomInput)} className="add-symptom-btn">
                Add Symptom
              </button>
            </div>

            <div className="common-symptoms-grid">
              <p>Quick add common symptoms:</p>
              <div className="symptom-grid">
                {commonSymptoms.map(symptom => (
                  <button 
                    key={symptom}
                    onClick={() => addSymptom(symptom)}
                    className={`symptom-chip ${symptoms.includes(symptom) ? 'selected' : ''}`}
                  >
                    <CheckCircle size={16} />
                    {symptom}
                  </button>
                ))}
              </div>
            </div>

            {symptoms.length > 0 && (
              <div className="selected-symptoms-section">
                <h4>Your Selected Symptoms ({symptoms.length})</h4>
                <div className="symptoms-tags">
                  {symptoms.map(symptom => (
                    <div key={symptom} className="symptom-badge">
                      <span>{symptom}</span>
                      <button onClick={() => removeSymptom(symptom)} className="remove-btn">×</button>
                    </div>
                  ))}
                </div>
                <button 
                  className="get-recommendation-btn"
                  onClick={() => getSpecialistRecommendation(symptoms)}
                  disabled={isLoadingSpecialist}
                >
                  {isLoadingSpecialist ? (
                    <>
                      <Sparkles className="spinning" size={20} />
                      AI is analyzing...
                    </>
                  ) : (
                    <>
                      <Brain size={20} />
                      Get AI Specialist Recommendation
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {isLoadingSpecialist && (
            <div className="ai-thinking-animation">
              <div className="thinking-icon">
                <Brain size={48} className="pulse-icon" />
              </div>
              <h3>AI is thinking...</h3>
              <p>Analyzing your symptoms with Google Gemini AI</p>
              <div className="loading-dots">
                <span></span><span></span><span></span>
              </div>
            </div>
          )}

          {specialistRecommendation && !isLoadingSpecialist && (
            <div className="specialist-result-section">
              {specialistRecommendation.error ? (
                <div className="error-card">
                  <AlertTriangle size={48} color="#e74c3c" />
                  <h3>Connection Error</h3>
                  <p>{specialistRecommendation.error}</p>
                  <div className="error-instructions">
                    <h4>To fix this:</h4>
                    <ol>
                      <li>Open terminal in <code>ai-agent-specialist</code> folder</li>
                      <li>Run <code>npm install</code></li>
                      <li>Add your Google API key to <code>.env</code> file</li>
                      <li>Run <code>npm start</code> (should run on port 8484)</li>
                    </ol>
                  </div>
                </div>
              ) : (
                <div className="specialist-success-card">
                  <div className="success-header">
                    <div className="success-icon">
                      <CheckCircle size={48} color="#27ae60" />
                    </div>
                    <h2>We found the right specialist for you!</h2>
                  </div>

                  <div className="specialist-recommendation-box">
                    <div className="specialist-type-badge">
                      <Stethoscope size={32} />
                      <h1>{specialistRecommendation.specialist}</h1>
                    </div>

                    <div className="recommendation-details">
                      <div className="detail-row">
                        <Activity size={20} />
                        <div>
                          <strong>Based on symptoms:</strong>
                          <p>{specialistRecommendation.symptoms.join(', ')}</p>
                        </div>
                      </div>
                      <div className="detail-row">
                        <Sparkles size={20} />
                        <div>
                          <strong>AI Analysis:</strong>
                          <p>Powered by Google Gemini 1.5 Flash</p>
                        </div>
                      </div>
                      <div className="detail-row">
                        <Clock size={20} />
                        <div>
                          <strong>Recommendation Time:</strong>
                          <p>{specialistRecommendation.timestamp.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>

                    <div className="action-buttons">
                      <button className="primary-action-btn">
                        <Search size={20} />
                        Find {specialistRecommendation.specialist} Near Me
                      </button>
                      <button className="secondary-action-btn">
                        <MessageCircle size={20} />
                        Book Appointment
                      </button>
                      <button className="tertiary-action-btn" onClick={() => {
                        setSymptoms([]);
                        setSpecialistRecommendation(null);
                      }}>
                        <Brain size={20} />
                        New Search
                      </button>
                    </div>
                  </div>

                  <div className="info-disclaimer">
                    <Info size={18} />
                    <p>This recommendation is based on AI analysis and should not replace professional medical diagnosis. Please consult with the recommended specialist for proper evaluation.</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Diet Predictor Tab */}
      {activeTab === 'diet' && (
        <div className="diet-predictor-container">
          <div className="diet-header">
            <div className="diet-header-icon">
              <Apple size={32} />
            </div>
            <div className="diet-header-content">
              <h2>AI Diet Predictor</h2>
              <p>Enter your health metrics to get a personalized AI-powered nutrition plan tailored to your needs.</p>
            </div>
          </div>

          <div className="diet-form-card">
            <form onSubmit={handleSubmit} className="diet-form">
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="Age">Age (Years)</label>
                  <input
                    type="number"
                    id="Age"
                    value={formData.Age}
                    onChange={handleChange}
                    required
                    min="10"
                    max="100"
                    placeholder="30"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="BMI">BMI</label>
                  <input
                    type="number"
                    id="BMI"
                    value={formData.BMI}
                    onChange={handleChange}
                    required
                    min="10"
                    max="50"
                    step="0.1"
                    placeholder="24.5"
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="ActivityLevel">Activity Level</label>
                <select
                  id="ActivityLevel"
                  value={formData.ActivityLevel}
                  onChange={handleChange}
                  required
                  className="form-select"
                >
                  <option value="" disabled>Select your activity level</option>
                  {activityOptions.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Health Conditions</label>
                <div className="checkbox-group">
                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      id="Diabetes"
                      checked={formData.Diabetes}
                      onChange={handleChange}
                    />
                    <span className="checkmark"></span>
                    Diabetes
                  </label>
                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      id="Hypertension"
                      checked={formData.Hypertension}
                      onChange={handleChange}
                    />
                    <span className="checkmark"></span>
                    Hypertension
                  </label>
                </div>
              </div>

              <button type="submit" disabled={loading} className="predict-btn">
                {loading ? (
                  <>
                    <div className="loading-spinner"></div>
                    Analyzing Health Data...
                  </>
                ) : (
                  <>
                    <Brain size={20} />
                    Generate Personalized Plan
                  </>
                )}
              </button>

              {error && (
                <div className="error-msg">
                  <AlertTriangle size={16} />
                  {error}
                </div>
              )}
            </form>
          </div>

          {/* Results Section */}
          {result && (
            <div className="diet-results fade-in">
              <div className="result-header">
                <div className="result-icon">
                  <CheckCircle size={32} />
                </div>
                <div className="result-content">
                  <h2>Your Personalized Plan</h2>
                  <div className="recommended-plan">{result.RecommendedDietPlan}</div>
                </div>
              </div>

              <div className="confidence-section">
                <h3>Confidence Scores</h3>
                <div className="probability-bars">
                  {sortedProbs.map(([plan, score]) => (
                    <div key={plan} className="probability-bar">
                      <div className="prob-header">
                        <span className="prob-label">{plan}</span>
                        <span className="prob-percent">
                          {(score * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="prob-track">
                        <div
                          className="prob-fill"
                          style={{ width: `${(score * 100).toFixed(1)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="foods-section">
                <h3>Suggested Foods</h3>
                <div className="foods-list">
                  {result.FoodSuggestions.map((food, i) => (
                    <span key={i} className="food-tag">
                      <Apple size={14} />
                      {food}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Enhanced Health Insights Tab */}
      {activeTab === 'insights' && (
        <div className="health-insights">
          <div className="insights-header">
            <div className="header-content">
              <h2>Personalized Health Analytics</h2>
              <p>AI-driven insights based on your health data and patterns</p>
            </div>
            <div className="insights-actions">
              <button className="btn-outline">
                <FileText size={16} />
                Generate Report
              </button>
              <button className="btn-primary">
                <BarChart size={16} />
                View Detailed Analytics
              </button>
            </div>
          </div>
          
          <div className="insights-grid">
            <div className="insight-card primary">
              <div className="card-header">
                <div className="card-icon">
                  <Activity size={32} />
                </div>
                <div className="card-badge excellent">Excellent</div>
              </div>
              <h3>Overall Health Score</h3>
              <div className="score-display">
                <span className="score">82</span>
                <span className="score-label">/100</span>
              </div>
              <p>Your health metrics are mostly within optimal ranges. Keep up the great work!</p>
              <div className="progress-bar">
                <div className="progress-fill" style={{width: '82%'}}></div>
              </div>
            </div>

            <div 
              className="insight-card trends" 
              onClick={() => {
                console.log('Health Trends clicked - redirecting to insights.html');
                window.location.href = 'http://127.0.0.1:3001/insights.html';
              }}
              style={{ cursor: 'pointer' }}
            >
              <div className="card-header">
                <div className="card-icon">
                  <TrendingUp size={32} />
                </div>
                <div className="card-badge improving">Improving</div>
              </div>
              <h3>Health Trends</h3>
              <div className="trend-metrics">
                <div className="trend-item positive">
                  <CheckCircle size={16} />
                  <span>Blood pressure stabilized</span>
                  <span className="trend-value">+15%</span>
                </div>
                <div className="trend-item positive">
                  <CheckCircle size={16} />
                  <span>Medication adherence</span>
                  <span className="trend-value">98%</span>
                </div>
                <div className="trend-item warning">
                  <Clock size={16} />
                  <span>Sleep quality needs attention</span>
                  <span className="trend-value">-8%</span>
                </div>
              </div>
            </div>

            <div className="insight-card recommendations">
              <div className="card-header">
                <div className="card-icon">
                  <Sparkles size={32} />
                </div>
                <div className="card-badge ai">AI Powered</div>
              </div>
              <h3>Smart Recommendations</h3>
              <div className="recommendation-list">
                <div className="recommendation-item high-priority">
                  <div className="rec-icon">
                    <Zap size={16} />
                  </div>
                  <div className="rec-content">
                    <span className="rec-title">Hydration Goal</span>
                    <span className="rec-desc">Increase daily water intake to 2.5L</span>
                  </div>
                </div>
                <div className="recommendation-item medium-priority">
                  <div className="rec-icon">
                    <Activity size={16} />
                  </div>
                  <div className="rec-content">
                    <span className="rec-title">Post-Meal Activity</span>
                    <span className="rec-desc">20-minute walks after meals</span>
                  </div>
                </div>
                <div className="recommendation-item low-priority">
                  <div className="rec-icon">
                    <Eye size={16} />
                  </div>
                  <div className="rec-content">
                    <span className="rec-title">Health Check-up</span>
                    <span className="rec-desc">Schedule annual wellness exam</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="insight-card vital-signs">
              <div className="card-header">
                <div className="card-icon">
                  <Heart size={32} />
                </div>
                <div className="card-badge normal">Normal</div>
              </div>
              <h3>Vital Signs Monitor</h3>
              <div className="vitals-grid">
                <div className="vital-item">
                  <span className="vital-label">Heart Rate</span>
                  <span className="vital-value normal">72 BPM</span>
                </div>
                <div className="vital-item">
                  <span className="vital-label">Blood Pressure</span>
                  <span className="vital-value normal">120/80</span>
                </div>
                <div className="vital-item">
                  <span className="vital-label">Temperature</span>
                  <span className="vital-value normal">98.6°F</span>
                </div>
                <div className="vital-item">
                  <span className="vital-label">Oxygen Saturation</span>
                  <span className="vital-value normal">98%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Disclaimer */}
      <div className="disclaimer">
        <div className="disclaimer-icon">
          <Info size={20} />
        </div>
        <div className="disclaimer-content">
          <h4>Medical Disclaimer</h4>
          <p>
            This AI health assistant provides educational information and should not replace 
            professional medical advice, diagnosis, or treatment. Always consult qualified 
            healthcare providers for medical concerns. In case of emergency, contact your 
            local emergency services immediately.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AIHealthAssistant;
