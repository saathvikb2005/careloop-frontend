/**
 * Data Analysis Helper Script
 * 
 * Use these functions to analyze and work with the comprehensive health data
 * Perfect for ML preprocessing, feature engineering, and data exploration
 */

import { sampleVitals } from './testHelpers';

/**
 * Get all numeric features from a vitals object
 * Perfect for ML model input
 */
export const getNumericFeatures = (vitals) => {
  const numericKeys = [
    'systolic', 'diastolic', 'heartRate', 'spo2', 'bloodSugar',
    'meanArterialPressure', 'pulseRate', 'respiratoryRate', 'peakExpiratoryFlow',
    'temperature', 'weight', 'height', 'bmi',
    'cholesterolTotal', 'cholesterolLDL', 'cholesterolHDL', 'triglycerides', 'hemoglobinA1c',
    'stepsToday', 'activeMinutes', 'sleepHours',
    'stressLevel', 'moodScore', 'anxietyLevel',
    'waterIntake', 'caloriesConsumed', 'proteinGrams', 'sodiumMg',
    'painLevel', 'fatigueLevel', 'missedDoses', 'environmentalTemp'
  ];
  
  return numericKeys.reduce((acc, key) => {
    if (vitals[key] !== undefined && vitals[key] !== null) {
      acc[key] = vitals[key];
    }
    return acc;
  }, {});
};

/**
 * Get all boolean features from a vitals object
 * Can be encoded as 0/1 for ML models
 */
export const getBooleanFeatures = (vitals) => {
  const booleanKeys = [
    'irregularHeartbeat', 'oxygenTherapy', 'dizziness', 'nausea',
    'shortnessOfBreath', 'chestPain', 'medicationsTaken', 'locationRecorded', 'manualEntry'
  ];
  
  return booleanKeys.reduce((acc, key) => {
    if (vitals[key] !== undefined && vitals[key] !== null) {
      acc[key] = vitals[key];
    }
    return acc;
  }, {});
};

/**
 * Get all categorical features from a vitals object
 * Needs encoding (one-hot or label encoding) for ML
 */
export const getCategoricalFeatures = (vitals) => {
  const categoricalKeys = ['sleepQuality', 'deviceType', 'dataQuality'];
  
  return categoricalKeys.reduce((acc, key) => {
    if (vitals[key] !== undefined && vitals[key] !== null) {
      acc[key] = vitals[key];
    }
    return acc;
  }, {});
};

/**
 * Encode boolean features as 0/1
 */
export const encodeBooleans = (booleans) => {
  return Object.entries(booleans).reduce((acc, [key, value]) => {
    acc[key] = value ? 1 : 0;
    return acc;
  }, {});
};

/**
 * One-hot encode categorical features
 */
export const oneHotEncode = (categoricals) => {
  const encoded = {};
  
  // Sleep quality: good, fair, poor
  if (categoricals.sleepQuality) {
    encoded.sleepQuality_good = categoricals.sleepQuality === 'good' ? 1 : 0;
    encoded.sleepQuality_fair = categoricals.sleepQuality === 'fair' ? 1 : 0;
    encoded.sleepQuality_poor = categoricals.sleepQuality === 'poor' ? 1 : 0;
  }
  
  // Device type: fitbit, manual, emergency
  if (categoricals.deviceType) {
    encoded.deviceType_fitbit = categoricals.deviceType === 'fitbit' ? 1 : 0;
    encoded.deviceType_manual = categoricals.deviceType === 'manual' ? 1 : 0;
    encoded.deviceType_emergency = categoricals.deviceType === 'emergency' ? 1 : 0;
  }
  
  // Data quality: high, medium, low
  if (categoricals.dataQuality) {
    encoded.dataQuality_high = categoricals.dataQuality === 'high' ? 1 : 0;
    encoded.dataQuality_medium = categoricals.dataQuality === 'medium' ? 1 : 0;
    encoded.dataQuality_low = categoricals.dataQuality === 'low' ? 1 : 0;
  }
  
  return encoded;
};

/**
 * Normalize numeric features to 0-1 range using min-max scaling
 * Provide min/max values or it will calculate from data
 */
export const normalizeFeatures = (numerics, ranges = null) => {
  const defaultRanges = {
    systolic: { min: 90, max: 200 },
    diastolic: { min: 60, max: 130 },
    heartRate: { min: 40, max: 140 },
    spo2: { min: 80, max: 100 },
    bloodSugar: { min: 40, max: 300 },
    meanArterialPressure: { min: 70, max: 160 },
    pulseRate: { min: 40, max: 140 },
    respiratoryRate: { min: 10, max: 35 },
    peakExpiratoryFlow: { min: 250, max: 550 },
    temperature: { min: 96, max: 104 },
    weight: { min: 100, max: 300 },
    height: { min: 60, max: 80 },
    bmi: { min: 15, max: 40 },
    cholesterolTotal: { min: 120, max: 300 },
    cholesterolLDL: { min: 50, max: 200 },
    cholesterolHDL: { min: 30, max: 80 },
    triglycerides: { min: 50, max: 300 },
    hemoglobinA1c: { min: 4, max: 12 },
    stepsToday: { min: 0, max: 15000 },
    activeMinutes: { min: 0, max: 120 },
    sleepHours: { min: 0, max: 12 },
    stressLevel: { min: 1, max: 10 },
    moodScore: { min: 1, max: 10 },
    anxietyLevel: { min: 1, max: 10 },
    waterIntake: { min: 0, max: 100 },
    caloriesConsumed: { min: 800, max: 3500 },
    proteinGrams: { min: 20, max: 150 },
    sodiumMg: { min: 500, max: 5000 },
    painLevel: { min: 0, max: 10 },
    fatigueLevel: { min: 1, max: 10 },
    missedDoses: { min: 0, max: 5 },
    environmentalTemp: { min: 60, max: 90 }
  };
  
  const usedRanges = ranges || defaultRanges;
  
  return Object.entries(numerics).reduce((acc, [key, value]) => {
    const range = usedRanges[key];
    if (range) {
      acc[key] = (value - range.min) / (range.max - range.min);
      // Clamp to 0-1
      acc[key] = Math.max(0, Math.min(1, acc[key]));
    } else {
      acc[key] = value; // Keep original if no range defined
    }
    return acc;
  }, {});
};

/**
 * Get complete feature vector ready for ML model
 * Returns normalized numerics + encoded categoricals + encoded booleans
 */
export const getMLFeatureVector = (vitals, normalize = true) => {
  const numerics = getNumericFeatures(vitals);
  const booleans = getBooleanFeatures(vitals);
  const categoricals = getCategoricalFeatures(vitals);
  
  const normalizedNumerics = normalize ? normalizeFeatures(numerics) : numerics;
  const encodedBooleans = encodeBooleans(booleans);
  const encodedCategoricals = oneHotEncode(categoricals);
  
  return {
    ...normalizedNumerics,
    ...encodedBooleans,
    ...encodedCategoricals
  };
};

/**
 * Calculate derived features that may be useful for ML
 */
export const calculateDerivedFeatures = (vitals) => {
  const derived = {};
  
  // Pulse pressure (difference between systolic and diastolic)
  if (vitals.systolic && vitals.diastolic) {
    derived.pulsePressure = vitals.systolic - vitals.diastolic;
  }
  
  // Cholesterol ratio (total / HDL)
  if (vitals.cholesterolTotal && vitals.cholesterolHDL) {
    derived.cholesterolRatio = vitals.cholesterolTotal / vitals.cholesterolHDL;
  }
  
  // Activity level (steps per active minute)
  if (vitals.stepsToday && vitals.activeMinutes && vitals.activeMinutes > 0) {
    derived.activityIntensity = vitals.stepsToday / vitals.activeMinutes;
  }
  
  // Symptom count (number of true boolean symptoms)
  const symptoms = ['dizziness', 'nausea', 'shortnessOfBreath', 'chestPain'];
  derived.symptomCount = symptoms.filter(s => vitals[s] === true).length;
  
  // Hydration score (water intake relative to weight)
  if (vitals.waterIntake && vitals.weight) {
    derived.hydrationScore = vitals.waterIntake / (vitals.weight / 2); // Target: half body weight in oz
  }
  
  return derived;
};

/**
 * Generate a complete training dataset from all scenarios
 * Returns array of feature vectors with labels
 */
export const generateTrainingDataset = () => {
  const scenarios = ['normal', 'mild', 'moderate', 'high', 'emergency'];
  const labels = {
    normal: { severity: 0, risk: 'low' },
    mild: { severity: 1, risk: 'low' },
    moderate: { severity: 2, risk: 'medium' },
    high: { severity: 3, risk: 'high' },
    emergency: { severity: 4, risk: 'critical' }
  };
  
  return scenarios.map(scenario => {
    const vitals = sampleVitals[scenario];
    const features = getMLFeatureVector(vitals);
    const derived = calculateDerivedFeatures(vitals);
    const label = labels[scenario];
    
    return {
      features: { ...features, ...derived },
      label: label,
      scenario: scenario,
      timestamp: vitals.timestamp
    };
  });
};

/**
 * Get feature statistics across all scenarios
 * Useful for understanding data distribution
 */
export const getFeatureStatistics = () => {
  const scenarios = ['normal', 'mild', 'moderate', 'high', 'emergency'];
  const allNumerics = scenarios.map(s => getNumericFeatures(sampleVitals[s]));
  
  const stats = {};
  const firstSample = allNumerics[0];
  
  Object.keys(firstSample).forEach(feature => {
    const values = allNumerics.map(n => n[feature]).filter(v => v !== undefined);
    
    stats[feature] = {
      min: Math.min(...values),
      max: Math.max(...values),
      mean: values.reduce((a, b) => a + b, 0) / values.length,
      range: Math.max(...values) - Math.min(...values)
    };
  });
  
  return stats;
};

/**
 * Export dataset to CSV format (string)
 * Can be saved to file for use in Python/R
 */
export const exportToCSV = () => {
  const dataset = generateTrainingDataset();
  
  if (dataset.length === 0) return '';
  
  // Get all feature keys from first sample
  const featureKeys = Object.keys(dataset[0].features);
  const labelKeys = Object.keys(dataset[0].label);
  
  // Header row
  const headers = [...featureKeys, ...labelKeys, 'scenario'].join(',');
  
  // Data rows
  const rows = dataset.map(sample => {
    const featureValues = featureKeys.map(k => sample.features[k]);
    const labelValues = labelKeys.map(k => sample.label[k]);
    return [...featureValues, ...labelValues, sample.scenario].join(',');
  });
  
  return [headers, ...rows].join('\n');
};

// Example usage in browser console:
// import { getMLFeatureVector, generateTrainingDataset, exportToCSV } from './dataAnalysisHelpers';
//
// // Get ML-ready features for a scenario
// const features = getMLFeatureVector(sampleVitals.normal);
//
// // Generate complete training dataset
// const dataset = generateTrainingDataset();
//
// // Export to CSV
// const csv = exportToCSV();
// console.log(csv);

export default {
  getNumericFeatures,
  getBooleanFeatures,
  getCategoricalFeatures,
  encodeBooleans,
  oneHotEncode,
  normalizeFeatures,
  getMLFeatureVector,
  calculateDerivedFeatures,
  generateTrainingDataset,
  getFeatureStatistics,
  exportToCSV
};
