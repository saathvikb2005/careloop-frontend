/**
 * Demo Data Generator for Testing
 * Use this in browser console to populate the app with test data
 */

// Generate comprehensive sample vitals for different scenarios
// Includes 20+ health metrics for ML model training visualization
export const sampleVitals = {
  normal: {
    // Core Vitals
    systolic: 120,
    diastolic: 80,
    heartRate: 72,
    spo2: 98,
    bloodSugar: 110,
    
    // Extended Cardiovascular Metrics
    meanArterialPressure: 93,  // (2*diastolic + systolic) / 3
    pulseRate: 72,
    irregularHeartbeat: false,
    
    // Respiratory Metrics
    respiratoryRate: 16,  // breaths per minute
    peakExpiratoryFlow: 450,  // L/min
    oxygenTherapy: false,
    
    // Body Composition
    temperature: 98.6,  // Fahrenheit
    weight: 165,  // pounds
    height: 69,  // inches
    bmi: 24.4,
    
    // Metabolic Indicators
    cholesterolTotal: 180,  // mg/dL
    cholesterolLDL: 100,  // mg/dL (bad cholesterol)
    cholesterolHDL: 55,  // mg/dL (good cholesterol)
    triglycerides: 120,  // mg/dL
    hemoglobinA1c: 5.4,  // % (3-month average blood sugar)
    
    // Activity & Sleep
    stepsToday: 8200,
    activeMinutes: 45,
    sleepHours: 7.5,
    sleepQuality: 'good',  // good, fair, poor
    
    // Mental Health Indicators
    stressLevel: 3,  // 1-10 scale
    moodScore: 7,  // 1-10 scale (higher = better)
    anxietyLevel: 2,  // 1-10 scale
    
    // Hydration & Nutrition
    waterIntake: 64,  // ounces
    caloriesConsumed: 1800,
    proteinGrams: 70,
    sodiumMg: 2000,
    
    // Pain & Symptoms
    painLevel: 0,  // 0-10 scale
    fatigueLevel: 2,  // 1-10 scale
    dizziness: false,
    nausea: false,
    shortnessOfBreath: false,
    chestPain: false,
    
    // Medication Compliance
    medicationsTaken: true,
    missedDoses: 0,
    
    // Location & Environment
    locationRecorded: true,
    environmentalTemp: 72,  // Room temperature in F
    
    // Metadata
    timestamp: new Date().toISOString(),
    deviceType: 'fitbit',
    dataQuality: 'high',  // high, medium, low
    manualEntry: false
  },
  mild: {
    // Core Vitals - Slightly Elevated
    systolic: 135,
    diastolic: 88,
    heartRate: 85,
    spo2: 96,
    bloodSugar: 145,
    
    // Extended Cardiovascular Metrics
    meanArterialPressure: 104,
    pulseRate: 85,
    irregularHeartbeat: false,
    
    // Respiratory Metrics
    respiratoryRate: 18,
    peakExpiratoryFlow: 420,
    oxygenTherapy: false,
    
    // Body Composition
    temperature: 99.1,
    weight: 175,
    height: 69,
    bmi: 25.8,
    
    // Metabolic Indicators
    cholesterolTotal: 210,
    cholesterolLDL: 130,
    cholesterolHDL: 48,
    triglycerides: 160,
    hemoglobinA1c: 6.2,
    
    // Activity & Sleep
    stepsToday: 5200,
    activeMinutes: 25,
    sleepHours: 6.5,
    sleepQuality: 'fair',
    
    // Mental Health Indicators
    stressLevel: 5,
    moodScore: 6,
    anxietyLevel: 4,
    
    // Hydration & Nutrition
    waterIntake: 48,
    caloriesConsumed: 2200,
    proteinGrams: 65,
    sodiumMg: 2800,
    
    // Pain & Symptoms
    painLevel: 2,
    fatigueLevel: 4,
    dizziness: false,
    nausea: false,
    shortnessOfBreath: false,
    chestPain: false,
    
    // Medication Compliance
    medicationsTaken: true,
    missedDoses: 0,
    
    // Location & Environment
    locationRecorded: true,
    environmentalTemp: 75,
    
    // Metadata
    timestamp: new Date().toISOString(),
    deviceType: 'fitbit',
    dataQuality: 'high',
    manualEntry: false
  },
  moderate: {
    // Core Vitals - Concerning Levels
    systolic: 145,
    diastolic: 95,
    heartRate: 95,
    spo2: 93,
    bloodSugar: 165,
    
    // Extended Cardiovascular Metrics
    meanArterialPressure: 112,
    pulseRate: 95,
    irregularHeartbeat: true,
    
    // Respiratory Metrics
    respiratoryRate: 22,
    peakExpiratoryFlow: 380,
    oxygenTherapy: false,
    
    // Body Composition
    temperature: 99.8,
    weight: 185,
    height: 69,
    bmi: 27.3,
    
    // Metabolic Indicators
    cholesterolTotal: 240,
    cholesterolLDL: 160,
    cholesterolHDL: 42,
    triglycerides: 190,
    hemoglobinA1c: 7.1,
    
    // Activity & Sleep
    stepsToday: 3200,
    activeMinutes: 15,
    sleepHours: 5.5,
    sleepQuality: 'poor',
    
    // Mental Health Indicators
    stressLevel: 7,
    moodScore: 4,
    anxietyLevel: 6,
    
    // Hydration & Nutrition
    waterIntake: 32,
    caloriesConsumed: 2500,
    proteinGrams: 55,
    sodiumMg: 3500,
    
    // Pain & Symptoms
    painLevel: 4,
    fatigueLevel: 6,
    dizziness: true,
    nausea: false,
    shortnessOfBreath: true,
    chestPain: false,
    
    // Medication Compliance
    medicationsTaken: true,
    missedDoses: 1,
    
    // Location & Environment
    locationRecorded: true,
    environmentalTemp: 78,
    
    // Metadata
    timestamp: new Date().toISOString(),
    deviceType: 'manual',
    dataQuality: 'medium',
    manualEntry: true
  },
  high: {
    // Core Vitals - High Risk
    systolic: 165,
    diastolic: 105,
    heartRate: 110,
    spo2: 90,
    bloodSugar: 220,
    
    // Extended Cardiovascular Metrics
    meanArterialPressure: 125,
    pulseRate: 110,
    irregularHeartbeat: true,
    
    // Respiratory Metrics
    respiratoryRate: 26,
    peakExpiratoryFlow: 340,
    oxygenTherapy: true,
    
    // Body Composition
    temperature: 100.4,
    weight: 195,
    height: 69,
    bmi: 28.8,
    
    // Metabolic Indicators
    cholesterolTotal: 270,
    cholesterolLDL: 180,
    cholesterolHDL: 38,
    triglycerides: 260,
    hemoglobinA1c: 8.5,
    
    // Activity & Sleep
    stepsToday: 1500,
    activeMinutes: 5,
    sleepHours: 4.5,
    sleepQuality: 'poor',
    
    // Mental Health Indicators
    stressLevel: 9,
    moodScore: 3,
    anxietyLevel: 8,
    
    // Hydration & Nutrition
    waterIntake: 24,
    caloriesConsumed: 2800,
    proteinGrams: 45,
    sodiumMg: 4200,
    
    // Pain & Symptoms
    painLevel: 7,
    fatigueLevel: 8,
    dizziness: true,
    nausea: true,
    shortnessOfBreath: true,
    chestPain: true,
    
    // Medication Compliance
    medicationsTaken: false,
    missedDoses: 2,
    
    // Location & Environment
    locationRecorded: true,
    environmentalTemp: 80,
    
    // Metadata
    timestamp: new Date().toISOString(),
    deviceType: 'manual',
    dataQuality: 'low',
    manualEntry: true
  },
  emergency: {
    // Core Vitals - Critical Emergency
    systolic: 185,
    diastolic: 120,
    heartRate: 125,
    spo2: 82,
    bloodSugar: 45,
    
    // Extended Cardiovascular Metrics
    meanArterialPressure: 142,
    pulseRate: 125,
    irregularHeartbeat: true,
    
    // Respiratory Metrics
    respiratoryRate: 32,
    peakExpiratoryFlow: 280,
    oxygenTherapy: true,
    
    // Body Composition
    temperature: 101.8,
    weight: 195,
    height: 69,
    bmi: 28.8,
    
    // Metabolic Indicators
    cholesterolTotal: 280,
    cholesterolLDL: 190,
    cholesterolHDL: 35,
    triglycerides: 280,
    hemoglobinA1c: 9.2,
    
    // Activity & Sleep
    stepsToday: 200,
    activeMinutes: 0,
    sleepHours: 3.0,
    sleepQuality: 'poor',
    
    // Mental Health Indicators
    stressLevel: 10,
    moodScore: 2,
    anxietyLevel: 10,
    
    // Hydration & Nutrition
    waterIntake: 16,
    caloriesConsumed: 1200,
    proteinGrams: 30,
    sodiumMg: 4800,
    
    // Pain & Symptoms
    painLevel: 9,
    fatigueLevel: 10,
    dizziness: true,
    nausea: true,
    shortnessOfBreath: true,
    chestPain: true,
    
    // Medication Compliance
    medicationsTaken: false,
    missedDoses: 3,
    
    // Location & Environment
    locationRecorded: true,
    environmentalTemp: 82,
    
    // Metadata
    timestamp: new Date().toISOString(),
    deviceType: 'emergency',
    dataQuality: 'low',
    manualEntry: true
  }
};

// Quick test function to populate app
export const loadTestData = (scenario = 'normal') => {
  const vitals = sampleVitals[scenario];
  if (!vitals) {
    console.error('Invalid scenario. Use: normal, mild, moderate, high, emergency');
    return;
  }

  // Save to localStorage
  localStorage.setItem('healthease_vitals', JSON.stringify(vitals));
  
  console.log(`✅ Loaded ${scenario} vitals:`, vitals);
  console.log('🔄 Refresh the page to see changes');
  
  return vitals;
};

// Clear all data
export const clearTestData = () => {
  localStorage.removeItem('healthease_vitals');
  localStorage.removeItem('healthease_risk');
  localStorage.removeItem('healthease_alerts');
  console.log('🗑️ All test data cleared. Refresh the page.');
};

// Usage in browser console:
// window.loadTestData('normal')     // Load normal vitals
// window.loadTestData('emergency')  // Load emergency vitals
// window.clearTestData()            // Clear all data

// Make functions available globally for testing
if (typeof window !== 'undefined') {
  window.loadTestData = loadTestData;
  window.clearTestData = clearTestData;
  window.sampleVitals = sampleVitals;
}
