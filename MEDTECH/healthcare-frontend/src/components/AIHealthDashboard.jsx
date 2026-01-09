import React, { useState, useEffect } from 'react';
import { aiHealthAssistant, ANALYSIS_TYPES, RISK_LEVELS } from '../utils/aiHealthAssistant';
import './AIHealthDashboard.css';

const AIHealthDashboard = () => {
  // State management
  const [activeTab, setActiveTab] = useState('symptom-checker');
  const [loading, setLoading] = useState(false);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [healthInsights, setHealthInsights] = useState(null);
  const [riskAssessment, setRiskAssessment] = useState(null);

  // Symptom Checker State
  const [symptoms, setSymptoms] = useState([]);
  const [currentSymptom, setCurrentSymptom] = useState({
    name: '',
    severity: 5,
    duration: 1,
    description: ''
  });

  // Medication Checker State
  const [medications, setMedications] = useState([]);
  const [currentMedication, setCurrentMedication] = useState({
    name: '',
    dosage: '',
    frequency: '',
    startDate: ''
  });
  const [medicationAnalysis, setMedicationAnalysis] = useState(null);

  // Risk Assessment State
  const [riskData, setRiskData] = useState({
    age: '',
    gender: '',
    lifestyle: {
      smoking: false,
      alcohol: false,
      exercise: '',
      diet: ''
    },
    medicalHistory: [],
    familyHistory: []
  });

  useEffect(() => {
    loadHealthInsights();
  }, []);

  // Load personalized health insights
  const loadHealthInsights = async () => {
    try {
      setLoading(true);
      const userId = 'current-user'; // Get from auth context
      
      const result = await aiHealthAssistant.generateHealthInsights({
        userId,
        timeRange: 90,
        categories: ['all']
      });
      
      if (result.success) {
        setHealthInsights(result.insights);
      }
    } catch (error) {
      console.error('Failed to load health insights:', error);
    } finally {
      setLoading(false);
    }
  };

  // Symptom Checker Functions
  const addSymptom = () => {
    if (currentSymptom.name.trim()) {
      setSymptoms([...symptoms, { ...currentSymptom, id: Date.now() }]);
      setCurrentSymptom({ name: '', severity: 5, duration: 1, description: '' });
    }
  };

  const removeSymptom = (id) => {
    setSymptoms(symptoms.filter(symptom => symptom.id !== id));
  };

  const analyzeSymptoms = async () => {
    if (symptoms.length === 0) return;

    try {
      setLoading(true);
      const userId = 'current-user';
      
      const result = await aiHealthAssistant.analyzeSymptoms({
        userId,
        symptoms,
        duration: Math.max(...symptoms.map(s => s.duration)),
        severity: Math.max(...symptoms.map(s => s.severity)),
        additionalInfo: {},
        medicalHistory: riskData.medicalHistory
      });
      
      if (result.success) {
        setAnalysisResults(result.analysis);
      }
    } catch (error) {
      console.error('Symptom analysis failed:', error);
    } finally {
      setLoading(false);
    }
  };

  // Medication Checker Functions
  const addMedication = () => {
    if (currentMedication.name.trim()) {
      setMedications([...medications, { ...currentMedication, id: Date.now() }]);
      setCurrentMedication({ name: '', dosage: '', frequency: '', startDate: '' });
    }
  };

  const removeMedication = (id) => {
    setMedications(medications.filter(med => med.id !== id));
  };

  const checkMedicationInteractions = async () => {
    if (medications.length === 0) return;

    try {
      setLoading(true);
      const userId = 'current-user';
      
      const result = await aiHealthAssistant.checkMedicationInteractions({
        userId,
        medications,
        supplements: [],
        allergies: [],
        medicalConditions: riskData.medicalHistory
      });
      
      if (result.success) {
        setMedicationAnalysis(result.analysis);
      }
    } catch (error) {
      console.error('Medication interaction check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  // Risk Assessment Functions
  const performRiskAssessment = async () => {
    try {
      setLoading(true);
      const userId = 'current-user';
      
      const result = await aiHealthAssistant.assessHealthRisk({
        userId,
        ...riskData,
        labResults: {},
        vitalSigns: {}
      });
      
      if (result.success) {
        setRiskAssessment(result.assessment);
      }
    } catch (error) {
      console.error('Risk assessment failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case RISK_LEVELS.LOW: return '#4CAF50';
      case RISK_LEVELS.MODERATE: return '#FF9800';
      case RISK_LEVELS.HIGH: return '#F44336';
      case RISK_LEVELS.CRITICAL: return '#9C27B0';
      default: return '#757575';
    }
  };

  return (
    <div className="ai-health-dashboard">
      <div className="dashboard-header">
        <h1>
          <span className="ai-icon">🤖</span>
          AI Health Assistant
        </h1>
        <p>Advanced AI-powered health analysis and personalized insights</p>
      </div>

      {/* Navigation Tabs */}
      <div className="dashboard-tabs">
        <button
          className={`tab ${activeTab === 'symptom-checker' ? 'active' : ''}`}
          onClick={() => setActiveTab('symptom-checker')}
        >
          <span className="tab-icon">🔍</span>
          Symptom Checker
        </button>
        <button
          className={`tab ${activeTab === 'medication-checker' ? 'active' : ''}`}
          onClick={() => setActiveTab('medication-checker')}
        >
          <span className="tab-icon">💊</span>
          Medication Checker
        </button>
        <button
          className={`tab ${activeTab === 'risk-assessment' ? 'active' : ''}`}
          onClick={() => setActiveTab('risk-assessment')}
        >
          <span className="tab-icon">⚕️</span>
          Risk Assessment
        </button>
        <button
          className={`tab ${activeTab === 'insights' ? 'active' : ''}`}
          onClick={() => setActiveTab('insights')}
        >
          <span className="tab-icon">📊</span>
          Health Insights
        </button>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner">
            <div className="ai-thinking">🤖</div>
            <p>AI is analyzing your health data...</p>
          </div>
        </div>
      )}

      {/* Symptom Checker Tab */}
      {activeTab === 'symptom-checker' && (
        <div className="tab-content symptom-checker">
          <div className="content-grid">
            <div className="input-section">
              <h2>Describe Your Symptoms</h2>
              
              <div className="symptom-input">
                <input
                  type="text"
                  placeholder="Enter symptom (e.g., headache, fever, cough)"
                  value={currentSymptom.name}
                  onChange={(e) => setCurrentSymptom({ 
                    ...currentSymptom, 
                    name: e.target.value 
                  })}
                />
                
                <div className="symptom-details">
                  <div className="detail-group">
                    <label>Severity (1-10)</label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={currentSymptom.severity}
                      onChange={(e) => setCurrentSymptom({ 
                        ...currentSymptom, 
                        severity: parseInt(e.target.value) 
                      })}
                    />
                    <span>{currentSymptom.severity}/10</span>
                  </div>
                  
                  <div className="detail-group">
                    <label>Duration (days)</label>
                    <input
                      type="number"
                      min="1"
                      value={currentSymptom.duration}
                      onChange={(e) => setCurrentSymptom({ 
                        ...currentSymptom, 
                        duration: parseInt(e.target.value) 
                      })}
                    />
                  </div>
                </div>
                
                <textarea
                  placeholder="Additional details about this symptom..."
                  value={currentSymptom.description}
                  onChange={(e) => setCurrentSymptom({ 
                    ...currentSymptom, 
                    description: e.target.value 
                  })}
                />
                
                <button onClick={addSymptom} className="add-btn">
                  Add Symptom
                </button>
              </div>

              {/* Symptom List */}
              {symptoms.length > 0 && (
                <div className="symptom-list">
                  <h3>Your Symptoms:</h3>
                  {symptoms.map(symptom => (
                    <div key={symptom.id} className="symptom-item">
                      <div className="symptom-info">
                        <strong>{symptom.name}</strong>
                        <span className="severity">Severity: {symptom.severity}/10</span>
                        <span className="duration">Duration: {symptom.duration} days</span>
                        {symptom.description && (
                          <p className="description">{symptom.description}</p>
                        )}
                      </div>
                      <button 
                        onClick={() => removeSymptom(symptom.id)}
                        className="remove-btn"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  
                  <button 
                    onClick={analyzeSymptoms}
                    className="analyze-btn"
                    disabled={loading}
                  >
                    🤖 Analyze Symptoms
                  </button>
                </div>
              )}
            </div>

            {/* Analysis Results */}
            {analysisResults && (
              <div className="results-section">
                <h2>AI Analysis Results</h2>
                
                <div className="risk-indicator">
                  <div 
                    className={`risk-badge ${analysisResults.riskLevel}`}
                    style={{ backgroundColor: getRiskColor(analysisResults.riskLevel) }}
                  >
                    {analysisResults.riskLevel.toUpperCase()} RISK
                  </div>
                  <p>Urgency: {analysisResults.urgency}</p>
                </div>

                <div className="condition-probabilities">
                  <h3>Possible Conditions:</h3>
                  {analysisResults.conditionProbabilities.map((condition, index) => (
                    <div key={index} className="condition-item">
                      <div className="condition-name">{condition.name}</div>
                      <div className="probability-bar">
                        <div 
                          className="probability-fill"
                          style={{ width: `${condition.probability * 100}%` }}
                        />
                        <span>{Math.round(condition.probability * 100)}%</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="recommendations">
                  <h3>Recommendations:</h3>
                  <div className="recommendation-grid">
                    <div className="specialists">
                      <h4>Recommended Specialists:</h4>
                      <ul>
                        {analysisResults.recommendedSpecialists.map((specialist, index) => (
                          <li key={index}>{specialist}</li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="actions">
                      <h4>Immediate Actions:</h4>
                      <ul>
                        {analysisResults.immediateActions.map((action, index) => (
                          <li key={index}>{action}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="disclaimer">
                  <p><strong>Disclaimer:</strong> {analysisResults.disclaimer}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Medication Checker Tab */}
      {activeTab === 'medication-checker' && (
        <div className="tab-content medication-checker">
          <div className="content-grid">
            <div className="input-section">
              <h2>Check Medication Interactions</h2>
              
              <div className="medication-input">
                <input
                  type="text"
                  placeholder="Medication name"
                  value={currentMedication.name}
                  onChange={(e) => setCurrentMedication({ 
                    ...currentMedication, 
                    name: e.target.value 
                  })}
                />
                
                <div className="medication-details">
                  <input
                    type="text"
                    placeholder="Dosage (e.g., 50mg)"
                    value={currentMedication.dosage}
                    onChange={(e) => setCurrentMedication({ 
                      ...currentMedication, 
                      dosage: e.target.value 
                    })}
                  />
                  
                  <input
                    type="text"
                    placeholder="Frequency (e.g., twice daily)"
                    value={currentMedication.frequency}
                    onChange={(e) => setCurrentMedication({ 
                      ...currentMedication, 
                      frequency: e.target.value 
                    })}
                  />
                  
                  <input
                    type="date"
                    value={currentMedication.startDate}
                    onChange={(e) => setCurrentMedication({ 
                      ...currentMedication, 
                      startDate: e.target.value 
                    })}
                  />
                </div>
                
                <button onClick={addMedication} className="add-btn">
                  Add Medication
                </button>
              </div>

              {medications.length > 0 && (
                <div className="medication-list">
                  <h3>Your Medications:</h3>
                  {medications.map(med => (
                    <div key={med.id} className="medication-item">
                      <div className="medication-info">
                        <strong>{med.name}</strong>
                        <span>{med.dosage} - {med.frequency}</span>
                        {med.startDate && <span>Since: {med.startDate}</span>}
                      </div>
                      <button 
                        onClick={() => removeMedication(med.id)}
                        className="remove-btn"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  
                  <button 
                    onClick={checkMedicationInteractions}
                    className="analyze-btn"
                    disabled={loading}
                  >
                    🤖 Check Interactions
                  </button>
                </div>
              )}
            </div>

            {medicationAnalysis && (
              <div className="results-section">
                <h2>Interaction Analysis</h2>
                
                <div className="risk-summary">
                  <div className={`risk-level ${medicationAnalysis.overallRiskLevel}`}>
                    Overall Risk: {medicationAnalysis.overallRiskLevel.toUpperCase()}
                  </div>
                </div>

                {medicationAnalysis.drugInteractions.length > 0 && (
                  <div className="interactions">
                    <h3>Drug Interactions Found:</h3>
                    {medicationAnalysis.drugInteractions.map((interaction, index) => (
                      <div key={index} className={`interaction-item ${interaction.severity}`}>
                        <h4>{interaction.drugs.join(' + ')}</h4>
                        <p><strong>Risk:</strong> {interaction.description}</p>
                        <p><strong>Severity:</strong> {interaction.severity}</p>
                      </div>
                    ))}
                  </div>
                )}

                {medicationAnalysis.allergyWarnings.length > 0 && (
                  <div className="allergy-warnings">
                    <h3>⚠️ Allergy Warnings:</h3>
                    {medicationAnalysis.allergyWarnings.map((warning, index) => (
                      <div key={index} className="warning-item">
                        <p>{warning}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Risk Assessment Tab */}
      {activeTab === 'risk-assessment' && (
        <div className="tab-content risk-assessment">
          <div className="content-grid">
            <div className="input-section">
              <h2>Health Risk Assessment</h2>
              
              <div className="risk-form">
                <div className="form-group">
                  <label>Age</label>
                  <input
                    type="number"
                    value={riskData.age}
                    onChange={(e) => setRiskData({ 
                      ...riskData, 
                      age: e.target.value 
                    })}
                  />
                </div>
                
                <div className="form-group">
                  <label>Gender</label>
                  <select
                    value={riskData.gender}
                    onChange={(e) => setRiskData({ 
                      ...riskData, 
                      gender: e.target.value 
                    })}
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="lifestyle-section">
                  <h3>Lifestyle Factors</h3>
                  
                  <div className="checkbox-group">
                    <label>
                      <input
                        type="checkbox"
                        checked={riskData.lifestyle.smoking}
                        onChange={(e) => setRiskData({
                          ...riskData,
                          lifestyle: {
                            ...riskData.lifestyle,
                            smoking: e.target.checked
                          }
                        })}
                      />
                      Smoking
                    </label>
                    
                    <label>
                      <input
                        type="checkbox"
                        checked={riskData.lifestyle.alcohol}
                        onChange={(e) => setRiskData({
                          ...riskData,
                          lifestyle: {
                            ...riskData.lifestyle,
                            alcohol: e.target.checked
                          }
                        })}
                      />
                      Regular alcohol consumption
                    </label>
                  </div>
                  
                  <div className="form-group">
                    <label>Exercise Level</label>
                    <select
                      value={riskData.lifestyle.exercise}
                      onChange={(e) => setRiskData({
                        ...riskData,
                        lifestyle: {
                          ...riskData.lifestyle,
                          exercise: e.target.value
                        }
                      })}
                    >
                      <option value="">Select exercise level</option>
                      <option value="sedentary">Sedentary</option>
                      <option value="light">Light activity</option>
                      <option value="moderate">Moderate activity</option>
                      <option value="vigorous">Vigorous activity</option>
                    </select>
                  </div>
                </div>
                
                <button 
                  onClick={performRiskAssessment}
                  className="analyze-btn"
                  disabled={loading || !riskData.age || !riskData.gender}
                >
                  🤖 Assess Health Risks
                </button>
              </div>
            </div>

            {riskAssessment && (
              <div className="results-section">
                <h2>Risk Assessment Results</h2>
                
                <div className="overall-risk">
                  <div className={`risk-score ${riskAssessment.overallRiskLevel}`}>
                    Overall Risk Level: {riskAssessment.overallRiskLevel.toUpperCase()}
                  </div>
                </div>

                <div className="risk-breakdown">
                  <h3>Risk Breakdown:</h3>
                  {Object.entries(riskAssessment.riskScores).map(([condition, score]) => (
                    <div key={condition} className="risk-item">
                      <div className="condition-name">
                        {condition.charAt(0).toUpperCase() + condition.slice(1)}
                      </div>
                      <div className="risk-bar">
                        <div 
                          className="risk-fill"
                          style={{ 
                            width: `${score}%`,
                            backgroundColor: score > 60 ? '#F44336' : score > 30 ? '#FF9800' : '#4CAF50'
                          }}
                        />
                        <span>{Math.round(score)}%</span>
                      </div>
                    </div>
                  ))}
                </div>

                {riskAssessment.recommendations && (
                  <div className="recommendations">
                    <h3>Personalized Recommendations:</h3>
                    <ul>
                      {riskAssessment.recommendations.map((rec, index) => (
                        <li key={index}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Health Insights Tab */}
      {activeTab === 'insights' && (
        <div className="tab-content health-insights">
          <h2>Personalized Health Insights</h2>
          
          {healthInsights && (
            <div className="insights-grid">
              <div className="health-score-card">
                <h3>Health Score</h3>
                <div className="score-display">
                  <div className="score-circle">
                    <span className="score">{healthInsights.healthScore}</span>
                    <span className="score-label">/100</span>
                  </div>
                  <div className="score-change">
                    <span className={`change ${healthInsights.scoreChange >= 0 ? 'positive' : 'negative'}`}>
                      {healthInsights.scoreChange >= 0 ? '+' : ''}{healthInsights.scoreChange}
                    </span>
                    <span className="change-label">vs last month</span>
                  </div>
                </div>
              </div>

              <div className="insights-section">
                <h3>🔄 Health Trends</h3>
                <p>Based on your recent health data, we've identified key trends in your wellness journey.</p>
              </div>

              <div className="insights-section">
                <h3>💡 AI Recommendations</h3>
                <p>Personalized suggestions to improve your health outcomes.</p>
              </div>

              <div className="insights-section">
                <h3>🎯 Health Goals</h3>
                <p>Suggested goals based on your health profile and risk assessment.</p>
              </div>

              <div className="insights-section">
                <h3>🛡️ Prevention Tips</h3>
                <p>Proactive measures to maintain and improve your health.</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AIHealthDashboard;