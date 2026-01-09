import React from 'react';
import './ComprehensiveDataView.css';
import Card from './Card';

/**
 * ComprehensiveDataView Component
 * 
 * Displays all health data fields with their types, values, and categories
 * Perfect for visualizing ML training data and understanding field meanings
 */
const ComprehensiveDataView = ({ data }) => {
  if (!data) {
    return <div className="no-data">No data available to display</div>;
  }

  // Organize data by categories for better visualization
  const dataCategories = {
    'Core Vitals': [
      { key: 'systolic', label: 'Systolic BP', unit: 'mmHg', type: 'numeric', description: 'Upper blood pressure reading' },
      { key: 'diastolic', label: 'Diastolic BP', unit: 'mmHg', type: 'numeric', description: 'Lower blood pressure reading' },
      { key: 'heartRate', label: 'Heart Rate', unit: 'bpm', type: 'numeric', description: 'Beats per minute' },
      { key: 'spo2', label: 'Blood Oxygen', unit: '%', type: 'numeric', description: 'Oxygen saturation level' },
      { key: 'bloodSugar', label: 'Blood Glucose', unit: 'mg/dL', type: 'numeric', description: 'Blood sugar level' },
    ],
    
    'Cardiovascular Extended': [
      { key: 'meanArterialPressure', label: 'MAP', unit: 'mmHg', type: 'numeric', description: 'Average arterial pressure' },
      { key: 'pulseRate', label: 'Pulse Rate', unit: 'bpm', type: 'numeric', description: 'Pulse beats per minute' },
      { key: 'irregularHeartbeat', label: 'Irregular Heartbeat', unit: '', type: 'boolean', description: 'Arrhythmia detected' },
    ],
    
    'Respiratory Metrics': [
      { key: 'respiratoryRate', label: 'Breathing Rate', unit: 'breaths/min', type: 'numeric', description: 'Breaths per minute' },
      { key: 'peakExpiratoryFlow', label: 'Peak Flow', unit: 'L/min', type: 'numeric', description: 'Maximum breathing capacity' },
      { key: 'oxygenTherapy', label: 'O₂ Therapy', unit: '', type: 'boolean', description: 'Currently using oxygen' },
    ],
    
    'Body Composition': [
      { key: 'temperature', label: 'Temperature', unit: '°F', type: 'numeric', description: 'Body temperature' },
      { key: 'weight', label: 'Weight', unit: 'lbs', type: 'numeric', description: 'Body weight' },
      { key: 'height', label: 'Height', unit: 'inches', type: 'numeric', description: 'Body height' },
      { key: 'bmi', label: 'BMI', unit: '', type: 'numeric', description: 'Body Mass Index' },
    ],
    
    'Metabolic Panel': [
      { key: 'cholesterolTotal', label: 'Total Cholesterol', unit: 'mg/dL', type: 'numeric', description: 'Total blood cholesterol' },
      { key: 'cholesterolLDL', label: 'LDL (Bad)', unit: 'mg/dL', type: 'numeric', description: 'Low-density lipoprotein' },
      { key: 'cholesterolHDL', label: 'HDL (Good)', unit: 'mg/dL', type: 'numeric', description: 'High-density lipoprotein' },
      { key: 'triglycerides', label: 'Triglycerides', unit: 'mg/dL', type: 'numeric', description: 'Blood fat levels' },
      { key: 'hemoglobinA1c', label: 'HbA1c', unit: '%', type: 'numeric', description: '3-month avg blood sugar' },
    ],
    
    'Activity & Sleep': [
      { key: 'stepsToday', label: 'Steps', unit: 'steps', type: 'numeric', description: 'Daily step count' },
      { key: 'activeMinutes', label: 'Active Time', unit: 'minutes', type: 'numeric', description: 'Minutes of activity' },
      { key: 'sleepHours', label: 'Sleep Duration', unit: 'hours', type: 'numeric', description: 'Hours of sleep' },
      { key: 'sleepQuality', label: 'Sleep Quality', unit: '', type: 'categorical', description: 'good/fair/poor' },
    ],
    
    'Mental Health': [
      { key: 'stressLevel', label: 'Stress Level', unit: '1-10', type: 'numeric', description: 'Perceived stress' },
      { key: 'moodScore', label: 'Mood Score', unit: '1-10', type: 'numeric', description: 'Overall mood (higher=better)' },
      { key: 'anxietyLevel', label: 'Anxiety Level', unit: '1-10', type: 'numeric', description: 'Anxiety intensity' },
    ],
    
    'Nutrition & Hydration': [
      { key: 'waterIntake', label: 'Water Intake', unit: 'oz', type: 'numeric', description: 'Daily water consumption' },
      { key: 'caloriesConsumed', label: 'Calories', unit: 'kcal', type: 'numeric', description: 'Daily calorie intake' },
      { key: 'proteinGrams', label: 'Protein', unit: 'g', type: 'numeric', description: 'Protein consumed' },
      { key: 'sodiumMg', label: 'Sodium', unit: 'mg', type: 'numeric', description: 'Sodium intake' },
    ],
    
    'Symptoms & Pain': [
      { key: 'painLevel', label: 'Pain Level', unit: '0-10', type: 'numeric', description: 'Pain intensity' },
      { key: 'fatigueLevel', label: 'Fatigue', unit: '1-10', type: 'numeric', description: 'Tiredness level' },
      { key: 'dizziness', label: 'Dizziness', unit: '', type: 'boolean', description: 'Experiencing dizziness' },
      { key: 'nausea', label: 'Nausea', unit: '', type: 'boolean', description: 'Feeling nauseous' },
      { key: 'shortnessOfBreath', label: 'Breathlessness', unit: '', type: 'boolean', description: 'Difficulty breathing' },
      { key: 'chestPain', label: 'Chest Pain', unit: '', type: 'boolean', description: 'Chest discomfort' },
    ],
    
    'Medication Tracking': [
      { key: 'medicationsTaken', label: 'Meds Taken', unit: '', type: 'boolean', description: 'Daily medications taken' },
      { key: 'missedDoses', label: 'Missed Doses', unit: 'count', type: 'numeric', description: 'Number of missed doses' },
    ],
    
    'Environmental': [
      { key: 'locationRecorded', label: 'Location Tracked', unit: '', type: 'boolean', description: 'GPS location recorded' },
      { key: 'environmentalTemp', label: 'Room Temperature', unit: '°F', type: 'numeric', description: 'Ambient temperature' },
    ],
    
    'Data Quality Metadata': [
      { key: 'timestamp', label: 'Timestamp', unit: '', type: 'datetime', description: 'When data was recorded' },
      { key: 'deviceType', label: 'Device', unit: '', type: 'categorical', description: 'Recording device type' },
      { key: 'dataQuality', label: 'Quality', unit: '', type: 'categorical', description: 'Data reliability rating' },
      { key: 'manualEntry', label: 'Manual Entry', unit: '', type: 'boolean', description: 'User entered vs auto' },
    ],
  };

  const formatValue = (value, type) => {
    if (value === null || value === undefined) return 'N/A';
    
    switch (type) {
      case 'boolean':
        return value ? '✓ Yes' : '✗ No';
      case 'datetime':
        return new Date(value).toLocaleString();
      case 'numeric':
        return typeof value === 'number' ? value.toFixed(1) : value;
      case 'categorical':
        return String(value);
      default:
        return String(value);
    }
  };

  const getTypeColor = (type) => {
    const colors = {
      numeric: '#3b82f6',
      boolean: '#8b5cf6',
      categorical: '#10b981',
      datetime: '#f59e0b',
    };
    return colors[type] || '#6b7280';
  };

  const getValueStatus = (key, value, type) => {
    // Simple status indicators based on common thresholds
    if (type !== 'numeric') return null;
    
    const thresholds = {
      systolic: { low: 90, normal: 120, high: 140 },
      diastolic: { low: 60, normal: 80, high: 90 },
      heartRate: { low: 60, normal: 100, high: 100 },
      spo2: { low: 95, normal: 100, high: 100 },
      bloodSugar: { low: 70, normal: 140, high: 180 },
      temperature: { low: 97, normal: 99, high: 100.4 },
      bmi: { low: 18.5, normal: 25, high: 30 },
    };

    const threshold = thresholds[key];
    if (!threshold || value === null) return null;

    if (value < threshold.low) return 'low';
    if (value >= threshold.high) return 'high';
    return 'normal';
  };

  return (
    <div className="comprehensive-data-view">
      <div className="data-header">
        <h2>📊 Complete Health Data Visualization</h2>
        <p className="data-description">
          All {Object.keys(data).length} data fields organized by category.
          Perfect for understanding what data is available for ML model training.
        </p>
      </div>

      <div className="legend">
        <span className="legend-item">
          <span className="type-badge" style={{ backgroundColor: '#3b82f6' }}>Numeric</span>
          Continuous values
        </span>
        <span className="legend-item">
          <span className="type-badge" style={{ backgroundColor: '#8b5cf6' }}>Boolean</span>
          True/False flags
        </span>
        <span className="legend-item">
          <span className="type-badge" style={{ backgroundColor: '#10b981' }}>Categorical</span>
          Discrete categories
        </span>
        <span className="legend-item">
          <span className="type-badge" style={{ backgroundColor: '#f59e0b' }}>DateTime</span>
          Timestamps
        </span>
      </div>

      {Object.entries(dataCategories).map(([category, fields]) => (
        <Card key={category} className="category-card">
          <h3 className="category-title">{category}</h3>
          <div className="fields-grid">
            {fields.map(({ key, label, unit, type, description }) => {
              const value = data[key];
              const status = getValueStatus(key, value, type);
              
              return (
                <div key={key} className={`field-item ${status || ''}`}>
                  <div className="field-header">
                    <span className="field-label">{label}</span>
                    <span 
                      className="type-badge" 
                      style={{ backgroundColor: getTypeColor(type) }}
                    >
                      {type}
                    </span>
                  </div>
                  <div className="field-value">
                    {formatValue(value, type)}
                    {unit && <span className="field-unit"> {unit}</span>}
                  </div>
                  <div className="field-description">{description}</div>
                  <div className="field-key">Key: <code>{key}</code></div>
                </div>
              );
            })}
          </div>
        </Card>
      ))}

      <div className="data-summary">
        <h3>📈 Data Summary</h3>
        <div className="summary-stats">
          <div className="stat">
            <span className="stat-value">{Object.keys(data).length}</span>
            <span className="stat-label">Total Fields</span>
          </div>
          <div className="stat">
            <span className="stat-value">
              {Object.values(dataCategories).flat().filter(f => f.type === 'numeric').length}
            </span>
            <span className="stat-label">Numeric Features</span>
          </div>
          <div className="stat">
            <span className="stat-value">
              {Object.values(dataCategories).flat().filter(f => f.type === 'boolean').length}
            </span>
            <span className="stat-label">Boolean Flags</span>
          </div>
          <div className="stat">
            <span className="stat-value">
              {Object.values(dataCategories).flat().filter(f => f.type === 'categorical').length}
            </span>
            <span className="stat-label">Categories</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComprehensiveDataView;
