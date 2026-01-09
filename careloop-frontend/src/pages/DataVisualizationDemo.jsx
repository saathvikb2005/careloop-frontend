import React, { useState } from 'react';
import './DataVisualizationDemo.css';
import ComprehensiveDataView from '../components/ComprehensiveDataView';
import Header from '../components/Header';
import Breadcrumbs from '../components/Breadcrumbs';
import Button from '../components/Button';
import { sampleVitals } from '../utils/testHelpers';

/**
 * Data Visualization Demo Page
 * 
 * Demonstrates all health data fields with different severity scenarios
 * Perfect for understanding ML model training data and field meanings
 */
const DataVisualizationDemo = () => {
  const [selectedScenario, setSelectedScenario] = useState('normal');
  const [currentData, setCurrentData] = useState(sampleVitals.normal);

  const scenarios = [
    { 
      id: 'normal', 
      label: '✅ Normal/Healthy', 
      color: '#10b981',
      description: 'All vitals within healthy ranges'
    },
    { 
      id: 'mild', 
      label: '⚠️ Mild Concern', 
      color: '#f59e0b',
      description: 'Some slightly elevated readings'
    },
    { 
      id: 'moderate', 
      label: '🟠 Moderate Risk', 
      color: '#f97316',
      description: 'Multiple concerning metrics'
    },
    { 
      id: 'high', 
      label: '🔴 High Risk', 
      color: '#ef4444',
      description: 'Critical vitals requiring attention'
    },
    { 
      id: 'emergency', 
      label: '🚨 Emergency', 
      color: '#dc2626',
      description: 'Life-threatening conditions'
    },
  ];

  const handleScenarioChange = (scenarioId) => {
    setSelectedScenario(scenarioId);
    setCurrentData(sampleVitals[scenarioId]);
  };

  const loadToLocalStorage = () => {
    localStorage.setItem('healthease_vitals', JSON.stringify(currentData));
    alert(`✅ ${selectedScenario} data loaded to localStorage!\n\nNavigate to Patient Dashboard to see it in action.`);
  };

  const exportToJSON = () => {
    const dataStr = JSON.stringify(currentData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `health-data-${selectedScenario}-${Date.now()}.json`;
    link.click();
  };

  return (
    <>
      <Header />
      <Breadcrumbs />
      <div className="data-viz-demo">
        <div className="demo-header">
          <h1>🔬 Health Data Visualization Lab</h1>
          <p className="demo-subtitle">
            Explore comprehensive health metrics across different patient scenarios.
            This view shows all {Object.keys(currentData).length}+ data fields that can be collected for ML model training.
          </p>
        </div>

        <div className="scenario-selector">
          <h2>Select Patient Scenario</h2>
          <div className="scenario-buttons">
            {scenarios.map(({ id, label, color, description }) => (
              <button
                key={id}
                className={`scenario-button ${selectedScenario === id ? 'active' : ''}`}
                onClick={() => handleScenarioChange(id)}
                style={{
                  borderColor: selectedScenario === id ? color : '#e5e7eb',
                  backgroundColor: selectedScenario === id ? `${color}15` : 'white',
                }}
              >
                <div className="scenario-label">{label}</div>
                <div className="scenario-desc">{description}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="action-bar">
          <Button 
            variant="primary" 
            onClick={loadToLocalStorage}
          >
            📥 Load to Dashboard
          </Button>
          <Button 
            variant="secondary" 
            onClick={exportToJSON}
          >
            💾 Export JSON
          </Button>
        </div>

        <ComprehensiveDataView data={currentData} />

        <div className="ml-training-info">
          <h2>🤖 ML Model Training Insights</h2>
          <div className="info-grid">
            <div className="info-card">
              <h3>Feature Types</h3>
              <ul>
                <li><strong>Numeric Features:</strong> Continuous values ideal for regression and threshold detection</li>
                <li><strong>Boolean Features:</strong> Binary flags for symptoms and conditions</li>
                <li><strong>Categorical Features:</strong> Discrete states (sleep quality, device type, etc.)</li>
                <li><strong>Temporal Features:</strong> Time-based data for trend analysis</li>
              </ul>
            </div>
            
            <div className="info-card">
              <h3>Data Quality Indicators</h3>
              <ul>
                <li><strong>Device Type:</strong> Source reliability (Fitbit vs manual entry)</li>
                <li><strong>Data Quality:</strong> High/medium/low confidence ratings</li>
                <li><strong>Manual Entry Flag:</strong> Distinguishes automated vs user-entered</li>
                <li><strong>Timestamp:</strong> Enables temporal pattern recognition</li>
              </ul>
            </div>
            
            <div className="info-card">
              <h3>Key Feature Categories</h3>
              <ul>
                <li><strong>Cardiovascular:</strong> 8 metrics including BP, heart rate, MAP</li>
                <li><strong>Metabolic:</strong> 5 metrics for diabetes and cholesterol</li>
                <li><strong>Respiratory:</strong> 3 metrics for breathing and oxygen</li>
                <li><strong>Lifestyle:</strong> Activity, sleep, nutrition, hydration</li>
                <li><strong>Symptoms:</strong> 6 boolean flags for common symptoms</li>
              </ul>
            </div>
            
            <div className="info-card">
              <h3>ML Use Cases</h3>
              <ul>
                <li><strong>Risk Prediction:</strong> Classify emergency vs normal states</li>
                <li><strong>Anomaly Detection:</strong> Identify unusual vital combinations</li>
                <li><strong>Trend Analysis:</strong> Track deterioration over time</li>
                <li><strong>Correlation Discovery:</strong> Find relationships between metrics</li>
                <li><strong>Medication Adherence:</strong> Link compliance to outcomes</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="data-schema">
          <h2>📋 Complete Data Schema</h2>
          <pre className="schema-code">
{JSON.stringify({
  "Field Categories": {
    "Core Vitals": 5,
    "Cardiovascular Extended": 3,
    "Respiratory Metrics": 3,
    "Body Composition": 4,
    "Metabolic Panel": 5,
    "Activity & Sleep": 4,
    "Mental Health": 3,
    "Nutrition & Hydration": 4,
    "Symptoms & Pain": 6,
    "Medication Tracking": 2,
    "Environmental": 2,
    "Metadata": 4
  },
  "Total Fields": Object.keys(currentData).length,
  "Sample Data Keys": Object.keys(currentData).slice(0, 10).concat(['...'])
}, null, 2)}
          </pre>
        </div>
      </div>
    </>
  );
};

export default DataVisualizationDemo;
