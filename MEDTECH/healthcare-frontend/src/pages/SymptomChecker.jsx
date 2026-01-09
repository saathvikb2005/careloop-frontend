// src/pages/SymptomChecker.jsx
import React, { useState } from "react";
import { 
  Stethoscope, 
  Utensils, 
  User, 
  Scale, 
  Activity, 
  Heart, 
  AlertCircle, 
  CheckCircle, 
  Loader,
  ChevronDown,
  Zap,
  TrendingUp,
  Clock,
  Star,
  Pill,
  Shield,
  BarChart3,
  X,
  Plus
} from "lucide-react";
import './SymptomChecker.css';

const SYMPTOM_API = "http://localhost:8484";
const DIET_API = "http://localhost:8485";

const SymptomChecker = () => {
  // Active tab state
  const [activeTab, setActiveTab] = useState("symptoms");

  // Symptom states
  const [symptoms, setSymptoms] = useState("");
  const [symptomResult, setSymptomResult] = useState(null);
  const [symptomLoading, setSymptomLoading] = useState(false);

  // Diet states
  const [age, setAge] = useState("");
  const [bmi, setBmi] = useState("");
  const [activity, setActivity] = useState("Sedentary");
  const [diabetes, setDiabetes] = useState(false);
  const [hypertension, setHypertension] = useState(false);
  const [dietResult, setDietResult] = useState(null);
  const [dietLoading, setDietLoading] = useState(false);
  const [showDietForm, setShowDietForm] = useState(false);

  // Medication Checker states
  const [medications, setMedications] = useState([]);
  const [newMedication, setNewMedication] = useState({ name: "", dosage: "", frequency: "" });
  const [medicationResult, setMedicationResult] = useState(null);

  // Risk Assessment states
  const [riskData, setRiskData] = useState({
    age: "",
    smoking_status: "never",
    alcohol_consumption: "never",
    exercise_level: "moderate",
    familyHistory: []
  });
  const [riskResult, setRiskResult] = useState(null);

  // Health Insights states
  const [insightsData, setInsightsData] = useState(null);

  // Handle Symptom Analysis
  const handleSymptomCheck = async (e) => {
    e.preventDefault();
    if (!symptoms.trim()) return;

    setSymptomLoading(true);
    setSymptomResult(null);

    try {
      const res = await fetch(`${SYMPTOM_API}/analyze-symptoms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symptoms }),
      });

      if (!res.ok) {
        throw new Error("Symptom analysis failed");
      }

      const data = await res.json();
      setSymptomResult(data);
    } catch (err) {
      console.error(err);
      setSymptomResult({ error: "Failed to analyze symptoms. Please try again." });
    } finally {
      setSymptomLoading(false);
    }
  };

  // Handle Diet Recommendation
  const handleDietCheck = async (e) => {
    e.preventDefault();
    if (!age || !bmi) return;

    setDietLoading(true);
    setDietResult(null);

    try {
      const res = await fetch(`${DIET_API}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Age: parseInt(age),
          BMI: parseFloat(bmi),
          ActivityLevel: activity,
          Diabetes: diabetes,
          Hypertension: hypertension,
        }),
      });

      if (!res.ok) {
        throw new Error("Diet recommendation failed");
      }

      const data = await res.json();
      setDietResult(data);
    } catch (err) {
      console.error(err);
      setDietResult({ error: "Failed to get diet recommendation. Please try again." });
    } finally {
      setDietLoading(false);
    }
  };

  const toggleDietForm = () => {
    setShowDietForm(!showDietForm);
  };

  // Medication Checker functions
  const addMedication = () => {
    if (newMedication.name && newMedication.dosage) {
      setMedications([...medications, { ...newMedication, id: Date.now() }]);
      setNewMedication({ name: "", dosage: "", frequency: "" });
    }
  };

  const removeMedication = (id) => {
    setMedications(medications.filter(med => med.id !== id));
  };

  const checkMedicationInteractions = () => {
    // Mock medication interaction checking
    const interactions = medications.length > 1 ? [
      {
        severity: "Moderate",
        drugs: [medications[0].name, medications[1]?.name].filter(Boolean),
        description: "May increase risk of side effects. Monitor for drowsiness.",
        recommendation: "Take at different times of day if possible."
      }
    ] : [];

    setMedicationResult({
      interactions: interactions,
      warnings: medications.length === 0 ? ["No medications added"] : 
                medications.length === 1 ? ["Single medication - no interactions detected"] :
                ["Always consult your healthcare provider before combining medications"],
      overallRisk: medications.length > 2 ? "Moderate" : "Low"
    });
  };

  // Risk Assessment functions
  const assessHealthRisk = () => {
    const age = parseInt(riskData.age) || 0;
    let riskScore = 0;
    const factors = [];

    // Age factor
    if (age > 65) {
      riskScore += 30;
      factors.push({ factor: "Age over 65", impact: "High", points: 30 });
    } else if (age > 45) {
      riskScore += 15;
      factors.push({ factor: "Age over 45", impact: "Moderate", points: 15 });
    }

    // Smoking
    if (riskData.smoking_status === "current") {
      riskScore += 25;
      factors.push({ factor: "Current smoker", impact: "High", points: 25 });
    } else if (riskData.smoking_status === "former") {
      riskScore += 10;
      factors.push({ factor: "Former smoker", impact: "Moderate", points: 10 });
    }

    // Alcohol
    if (riskData.alcohol_consumption === "heavy") {
      riskScore += 20;
      factors.push({ factor: "Heavy alcohol consumption", impact: "High", points: 20 });
    } else if (riskData.alcohol_consumption === "moderate") {
      riskScore += 5;
      factors.push({ factor: "Moderate alcohol consumption", impact: "Low", points: 5 });
    }

    // Exercise
    if (riskData.exercise_level === "sedentary") {
      riskScore += 15;
      factors.push({ factor: "Sedentary lifestyle", impact: "Moderate", points: 15 });
    }

    // Family history
    if (riskData.familyHistory.length > 0) {
      riskScore += riskData.familyHistory.length * 10;
      factors.push({ factor: `${riskData.familyHistory.length} family history conditions`, impact: "Moderate", points: riskData.familyHistory.length * 10 });
    }

    const riskLevel = riskScore > 50 ? "High" : riskScore > 25 ? "Moderate" : "Low";

    setRiskResult({
      overallScore: riskScore,
      riskLevel: riskLevel,
      factors: factors,
      recommendations: [
        riskLevel === "High" ? "Schedule a comprehensive health checkup within 1 month" : "Continue regular health checkups",
        riskData.smoking_status === "current" ? "Consider smoking cessation programs" : "Maintain smoke-free lifestyle",
        riskData.exercise_level === "sedentary" ? "Aim for 30 minutes of exercise 5 days per week" : "Maintain current activity level",
        "Follow a balanced, heart-healthy diet",
        "Monitor blood pressure and cholesterol regularly"
      ]
    });
  };

  // Health Insights generator
  const generateHealthInsights = () => {
    const insights = {
      summary: "Based on your profile, here are personalized health insights",
      recommendations: [
        {
          category: "Preventive Care",
          icon: "🛡️",
          advice: "Schedule annual health screenings including blood work and physical examination",
          priority: "High"
        },
        {
          category: "Nutrition",
          icon: "🥗",
          advice: "Increase intake of fruits, vegetables, and whole grains. Limit processed foods and added sugars",
          priority: "High"
        },
        {
          category: "Physical Activity",
          icon: "🏃",
          advice: "Incorporate both aerobic exercise and strength training into your routine",
          priority: "Medium"
        },
        {
          category: "Mental Health",
          icon: "🧘",
          advice: "Practice stress management techniques like meditation or yoga",
          priority: "Medium"
        },
        {
          category: "Sleep",
          icon: "😴",
          advice: "Aim for 7-9 hours of quality sleep each night. Maintain consistent sleep schedule",
          priority: "High"
        }
      ],
      weeklyGoals: [
        "Walk 10,000 steps daily",
        "Drink 8 glasses of water per day",
        "Practice 10 minutes of mindfulness",
        "Eat 5 servings of fruits and vegetables"
      ],
      nextSteps: [
        "Track your daily habits for better insights",
        "Set up medication reminders if applicable",
        "Join our community health challenges"
      ]
    };
    setInsightsData(insights);
  };

  return (
    <div className="symptom-checker-container">
      <div className="sc-header">
        <div className="sc-icon">
          <Stethoscope size={32} />
        </div>
        <h1>AI Health Assistant</h1>
        <p>Get AI-powered health analysis and recommendations</p>
      </div>

      {/* Tab Navigation */}
      <div className="ai-tabs">
        <button 
          className={`ai-tab ${activeTab === 'symptoms' ? 'active' : ''}`}
          onClick={() => setActiveTab('symptoms')}
        >
          <Stethoscope size={20} />
          <span>Symptoms & Diet</span>
        </button>
        <button 
          className={`ai-tab ${activeTab === 'medication' ? 'active' : ''}`}
          onClick={() => setActiveTab('medication')}
        >
          <Pill size={20} />
          <span>Medication Checker</span>
        </button>
        <button 
          className={`ai-tab ${activeTab === 'risk' ? 'active' : ''}`}
          onClick={() => setActiveTab('risk')}
        >
          <Shield size={20} />
          <span>Risk Assessment</span>
        </button>
        <button 
          className={`ai-tab ${activeTab === 'insights' ? 'active' : ''}`}
          onClick={() => setActiveTab('insights')}
        >
          <BarChart3 size={20} />
          <span>Health Insights</span>
        </button>
      </div>

      {/* Symptoms & Diet Tab */}
      {activeTab === 'symptoms' && (
      <div className="tools-grid">
        {/* ===== Symptom Section ===== */}
        <section className="tool-card symptom-section">
          <div className="tool-header">
            <div className="tool-icon">
              <Zap size={24} />
            </div>
            <h2>Symptom Checker</h2>
          </div>
          <p className="tool-description">Describe your symptoms to get specialist recommendations</p>

          <form onSubmit={handleSymptomCheck} className="sc-form">
            <div className="input-group">
              <label htmlFor="symptoms">Describe Your Symptoms</label>
              <textarea
                id="symptoms"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Enter your symptoms (e.g., headache, fever, fatigue...)"
                disabled={symptomLoading}
                rows={3}
              />
            </div>

            <button 
              type="submit" 
              className="analyze-btn primary"
              disabled={symptomLoading || !symptoms.trim()}
            >
              {symptomLoading ? (
                <>
                  <Loader size={18} className="spinner" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Stethoscope size={18} />
                  Analyze Symptoms
                </>
              )}
            </button>
          </form>

          {symptomResult && (
            <div className="result-container">
              {symptomResult.error ? (
                <div className="error-message">
                  <AlertCircle size={20} />
                  <span>{symptomResult.error}</span>
                </div>
              ) : (
                <div className="result-card success">
                  <div className="result-header">
                    <CheckCircle size={24} className="success-icon" />
                    <h3>Recommended Specialist</h3>
                  </div>
                  
                  <div className="specialist-type">{symptomResult.specialist}</div>
                  
                  {symptomResult.urgency && (
                    <div className="urgency-level">
                      <span className="urgency-label">Urgency:</span>
                      <span className={`urgency-value ${symptomResult.urgency.toLowerCase()}`}>
                        {symptomResult.urgency}
                      </span>
                    </div>
                  )}
                  
                  {symptomResult.recommended_doctors && symptomResult.recommended_doctors.length > 0 && (
                    <div className="doctors-list">
                      <h4>Recommended Healthcare Providers:</h4>
                      <ul>
                        {symptomResult.recommended_doctors.map((doc, i) => (
                          <li key={i}>
                            <Star size={14} />
                            {doc}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {/* ===== Diet Section ===== */}
        <section className="tool-card diet-section">
          <div className="tool-header">
            <div className="tool-icon">
              <TrendingUp size={24} />
            </div>
            <h2>Diet Recommendation</h2>
          </div>
          <p className="tool-description">Get personalized diet plans based on your health profile</p>

          <button 
            type="button" 
            className="diet-toggle-btn"
            onClick={toggleDietForm}
          >
            <span>{showDietForm ? "Hide Diet Form" : "Show Diet Form"}</span>
            <ChevronDown size={20} className={showDietForm ? "open" : ""} />
          </button>

          {showDietForm && (
            <form onSubmit={handleDietCheck} className="sc-form">
              <div className="input-row">
                <div className="input-group">
                  <label htmlFor="age">
                    <User size={16} />
                    Age
                  </label>
                  <input
                    id="age"
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="Enter your age"
                    disabled={dietLoading}
                    min="1"
                    max="120"
                  />
                </div>
                
                <div className="input-group">
                  <label htmlFor="bmi">
                    <Scale size={16} />
                    BMI
                  </label>
                  <input
                    id="bmi"
                    type="number"
                    step="0.1"
                    value={bmi}
                    onChange={(e) => setBmi(e.target.value)}
                    placeholder="Enter your BMI"
                    disabled={dietLoading}
                    min="10"
                    max="50"
                  />
                </div>
              </div>
              
              <div className="input-group">
                <label htmlFor="activity">
                  <Activity size={16} />
                  Activity Level
                </label>
                <select
                  id="activity"
                  value={activity}
                  onChange={(e) => setActivity(e.target.value)}
                  disabled={dietLoading}
                >
                  <option value="Sedentary">Sedentary (little or no exercise)</option>
                  <option value="Light">Light (light exercise 1-3 days/week)</option>
                  <option value="Moderate">Moderate (moderate exercise 3-5 days/week)</option>
                  <option value="Active">Active (intense exercise 6-7 days/week)</option>
                </select>
              </div>
              
              <div className="checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={diabetes}
                    onChange={(e) => setDiabetes(e.target.checked)}
                    disabled={dietLoading}
                  />
                  <span className="checkmark"></span>
                  <Heart size={16} />
                  Diabetes
                </label>
                
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={hypertension}
                    onChange={(e) => setHypertension(e.target.checked)}
                    disabled={dietLoading}
                  />
                  <span className="checkmark"></span>
                  <AlertCircle size={16} />
                  Hypertension
                </label>
              </div>

              <button 
                type="submit" 
                className="analyze-btn secondary"
                disabled={dietLoading || !age || !bmi}
              >
                {dietLoading ? (
                  <>
                    <Loader size={18} className="spinner" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Utensils size={18} />
                    Get Diet Recommendation
                  </>
                )}
              </button>
            </form>
          )}

          {dietResult && (
            <div className="result-container">
              {dietResult.error ? (
                <div className="error-message">
                  <AlertCircle size={20} />
                  <span>{dietResult.error}</span>
                </div>
              ) : (
                <div className="result-card success">
                  <div className="result-header">
                    <Utensils size={24} className="diet-icon" />
                    <h3>Personalized Diet Plan</h3>
                  </div>
                  
                  <div className="diet-plan">{dietResult.RecommendedDietPlan}</div>
                  
                  {dietResult.Probabilities && (
                    <div className="probabilities">
                      <h4>Recommendation Confidence:</h4>
                      <div className="probability-bars">
                        {Object.entries(dietResult.Probabilities)
                          .sort((a, b) => b[1] - a[1])
                          .map(([plan, prob]) => (
                            <div key={plan} className="probability-item">
                              <div className="plan-name">{plan}</div>
                              <div className="probability-bar">
                                <div 
                                  className="probability-fill" 
                                  style={{ width: `${prob * 100}%` }}
                                ></div>
                              </div>
                              <div className="probability-value">{(prob * 100).toFixed(1)}%</div>
                            </div>
                          ))
                        }
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
      )}

      {/* Medication Checker Tab */}
      {activeTab === 'medication' && (
        <div className="tool-card medication-checker">
          <div className="tool-header">
            <div className="tool-icon">
              <Pill size={24} />
            </div>
            <h2>Medication Interaction Checker</h2>
          </div>
          <p className="tool-description">Check for potential interactions between your medications</p>

          <div className="medication-input">
            <input
              type="text"
              placeholder="Medication name"
              value={newMedication.name}
              onChange={(e) => setNewMedication({...newMedication, name: e.target.value})}
            />
            <input
              type="text"
              placeholder="Dosage (e.g., 10mg)"
              value={newMedication.dosage}
              onChange={(e) => setNewMedication({...newMedication, dosage: e.target.value})}
            />
            <input
              type="text"
              placeholder="Frequency (e.g., twice daily)"
              value={newMedication.frequency}
              onChange={(e) => setNewMedication({...newMedication, frequency: e.target.value})}
            />
            <button onClick={addMedication} className="add-btn">
              <Plus size={20} /> Add
            </button>
          </div>

          {medications.length > 0 && (
            <div className="medication-list">
              <h3>Your Medications</h3>
              {medications.map(med => (
                <div key={med.id} className="medication-item">
                  <div className="med-info">
                    <strong>{med.name}</strong>
                    <span>{med.dosage} - {med.frequency}</span>
                  </div>
                  <button onClick={() => removeMedication(med.id)} className="remove-btn">
                    <X size={18} />
                  </button>
                </div>
              ))}
              <button onClick={checkMedicationInteractions} className="check-btn">
                Check Interactions
              </button>
            </div>
          )}

          {medicationResult && (
            <div className="result-container">
              <div className={`result-card ${medicationResult.overallRisk === 'High' ? 'warning' : 'success'}`}>
                <div className="result-header">
                  <AlertCircle size={24} />
                  <h3>Interaction Analysis</h3>
                </div>
                <div className="risk-badge">{medicationResult.overallRisk} Risk</div>
                
                {medicationResult.interactions.length > 0 && (
                  <div className="interactions">
                    <h4>Detected Interactions:</h4>
                    {medicationResult.interactions.map((interaction, idx) => (
                      <div key={idx} className="interaction-item">
                        <div className="severity">{interaction.severity} Severity</div>
                        <div className="drugs">{interaction.drugs.join(' + ')}</div>
                        <p>{interaction.description}</p>
                        <p className="recommendation"><strong>Recommendation:</strong> {interaction.recommendation}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="warnings">
                  {medicationResult.warnings.map((warning, idx) => (
                    <div key={idx} className="warning-item">
                      <AlertCircle size={16} />
                      <span>{warning}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Risk Assessment Tab */}
      {activeTab === 'risk' && (
        <div className="tool-card risk-assessment">
          <div className="tool-header">
            <div className="tool-icon">
              <Shield size={24} />
            </div>
            <h2>Health Risk Assessment</h2>
          </div>
          <p className="tool-description">Evaluate your health risk factors</p>

          <div className="risk-form">
            <div className="form-group">
              <label>Age</label>
              <input
                type="number"
                value={riskData.age}
                onChange={(e) => setRiskData({...riskData, age: e.target.value})}
                placeholder="Enter your age"
              />
            </div>

            <div className="form-group">
              <label>Smoking Status</label>
              <select
                value={riskData.smoking_status}
                onChange={(e) => setRiskData({...riskData, smoking_status: e.target.value})}
              >
                <option value="never">Never</option>
                <option value="former">Former Smoker</option>
                <option value="current">Current Smoker</option>
              </select>
            </div>

            <div className="form-group">
              <label>Alcohol Consumption</label>
              <select
                value={riskData.alcohol_consumption}
                onChange={(e) => setRiskData({...riskData, alcohol_consumption: e.target.value})}
              >
                <option value="never">Never</option>
                <option value="occasional">Occasional</option>
                <option value="moderate">Moderate</option>
                <option value="heavy">Heavy</option>
              </select>
            </div>

            <div className="form-group">
              <label>Exercise Level</label>
              <select
                value={riskData.exercise_level}
                onChange={(e) => setRiskData({...riskData, exercise_level: e.target.value})}
              >
                <option value="very_active">Very Active</option>
                <option value="moderate">Moderate</option>
                <option value="light">Light</option>
                <option value="sedentary">Sedentary</option>
              </select>
            </div>

            <button onClick={assessHealthRisk} className="assess-btn">
              <Shield size={20} /> Assess Risk
            </button>
          </div>

          {riskResult && (
            <div className="result-container">
              <div className={`result-card ${riskResult.riskLevel === 'High' ? 'danger' : riskResult.riskLevel === 'Moderate' ? 'warning' : 'success'}`}>
                <div className="result-header">
                  <Shield size={24} />
                  <h3>Risk Assessment Results</h3>
                </div>
                
                <div className="risk-score">
                  <div className="score-circle">
                    <span className="score-value">{riskResult.overallScore}</span>
                    <span className="score-max">/100</span>
                  </div>
                  <div className={`risk-level ${riskResult.riskLevel.toLowerCase()}`}>
                    {riskResult.riskLevel} Risk
                  </div>
                </div>

                <div className="risk-factors">
                  <h4>Contributing Factors:</h4>
                  {riskResult.factors.map((factor, idx) => (
                    <div key={idx} className="factor-item">
                      <span className="factor-name">{factor.factor}</span>
                      <span className={`impact ${factor.impact.toLowerCase()}`}>{factor.impact}</span>
                      <span className="points">+{factor.points} pts</span>
                    </div>
                  ))}
                </div>

                <div className="recommendations">
                  <h4>Recommendations:</h4>
                  {riskResult.recommendations.map((rec, idx) => (
                    <div key={idx} className="rec-item">
                      <CheckCircle size={16} />
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Health Insights Tab */}
      {activeTab === 'insights' && (
        <div className="tool-card health-insights">
          <div className="tool-header">
            <div className="tool-icon">
              <BarChart3 size={24} />
            </div>
            <h2>Personalized Health Insights</h2>
          </div>
          <p className="tool-description">Get personalized health recommendations and goals</p>

          <button onClick={generateHealthInsights} className="generate-btn">
            <TrendingUp size={20} /> Generate Insights
          </button>

          {insightsData && (
            <div className="insights-container">
              <div className="insights-summary">
                <p>{insightsData.summary}</p>
              </div>

              <div className="insights-section">
                <h3>📋 Health Recommendations</h3>
                <div className="recommendations-grid">
                  {insightsData.recommendations.map((rec, idx) => (
                    <div key={idx} className="insight-card">
                      <div className="insight-header">
                        <span className="insight-icon">{rec.icon}</span>
                        <h4>{rec.category}</h4>
                        <span className={`priority ${rec.priority.toLowerCase()}`}>
                          {rec.priority}
                        </span>
                      </div>
                      <p>{rec.advice}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="insights-section">
                <h3>🎯 Weekly Goals</h3>
                <div className="goals-list">
                  {insightsData.weeklyGoals.map((goal, idx) => (
                    <div key={idx} className="goal-item">
                      <Star size={16} />
                      <span>{goal}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="insights-section">
                <h3>🚀 Next Steps</h3>
                <div className="next-steps">
                  {insightsData.nextSteps.map((step, idx) => (
                    <div key={idx} className="step-item">
                      <div className="step-number">{idx + 1}</div>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SymptomChecker;