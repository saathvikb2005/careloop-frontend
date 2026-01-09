# 🔬 Data Visualization Demo Guide

## Overview
The Data Visualization Demo is a comprehensive tool for exploring and understanding all health data fields collected by the HealthEase platform. This feature is designed specifically to help visualize ML training data and understand what each field represents.

## Accessing the Demo

1. **Via Sidebar Navigation:**
   - Login to the application
   - Look for the "Development" section in the sidebar
   - Click on "🔬 Data Viz Demo"

2. **Direct URL:**
   - Navigate to: `http://localhost:5173/data-viz-demo`

## Features

### 📊 45+ Health Data Fields
The demo displays comprehensive health metrics across multiple categories:

#### Core Vitals (5 fields)
- Systolic & Diastolic Blood Pressure
- Heart Rate
- Blood Oxygen (SpO₂)
- Blood Sugar/Glucose

#### Cardiovascular Extended (3 fields)
- Mean Arterial Pressure (MAP)
- Pulse Rate
- Irregular Heartbeat Detection

#### Respiratory Metrics (3 fields)
- Respiratory Rate
- Peak Expiratory Flow
- Oxygen Therapy Status

#### Body Composition (4 fields)
- Body Temperature
- Weight
- Height
- BMI (Body Mass Index)

#### Metabolic Panel (5 fields)
- Total Cholesterol
- LDL (Bad Cholesterol)
- HDL (Good Cholesterol)
- Triglycerides
- Hemoglobin A1c (3-month avg blood sugar)

#### Activity & Sleep (4 fields)
- Daily Steps
- Active Minutes
- Sleep Hours
- Sleep Quality

#### Mental Health (3 fields)
- Stress Level (1-10)
- Mood Score (1-10)
- Anxiety Level (1-10)

#### Nutrition & Hydration (4 fields)
- Water Intake
- Calories Consumed
- Protein Intake
- Sodium Intake

#### Symptoms & Pain (6 fields)
- Pain Level (0-10)
- Fatigue Level (1-10)
- Dizziness (Boolean)
- Nausea (Boolean)
- Shortness of Breath (Boolean)
- Chest Pain (Boolean)

#### Medication Tracking (2 fields)
- Medications Taken
- Missed Doses Count

#### Environmental (2 fields)
- Location Recorded
- Environmental Temperature

#### Data Quality Metadata (4 fields)
- Timestamp
- Device Type
- Data Quality Rating
- Manual Entry Flag

### 🎯 Patient Scenarios

The demo includes 5 pre-configured patient scenarios to visualize different health states:

1. **✅ Normal/Healthy**
   - All vitals within healthy ranges
   - Ideal baseline for comparison

2. **⚠️ Mild Concern**
   - Some slightly elevated readings
   - Early warning signs

3. **🟠 Moderate Risk**
   - Multiple concerning metrics
   - Requires monitoring

4. **🔴 High Risk**
   - Critical vitals requiring attention
   - Medical intervention needed

5. **🚨 Emergency**
   - Life-threatening conditions
   - Immediate emergency response

### 🔧 Interactive Features

#### 1. Scenario Switching
- Click any scenario button to instantly load that data set
- Visualize how different health states appear
- Compare fields across scenarios

#### 2. Load to Dashboard
- Click "📥 Load to Dashboard" to save current scenario data
- Data is stored in localStorage
- Navigate to Patient Dashboard to see it in action
- Great for testing the dashboard with different data

#### 3. Export JSON
- Click "💾 Export JSON" to download the current data
- File format: `health-data-{scenario}-{timestamp}.json`
- Use for ML training, testing, or analysis
- Perfect for creating training datasets

### 📈 Data Type Visualization

Each field displays:
- **Field Name**: Human-readable label
- **Current Value**: Actual data value
- **Unit**: Measurement unit (mmHg, bpm, %, etc.)
- **Data Type Badge**: Color-coded type indicator
  - 🔵 **Numeric**: Continuous values for ML regression
  - 🟣 **Boolean**: Binary flags (true/false)
  - 🟢 **Categorical**: Discrete categories
  - 🟠 **DateTime**: Temporal data
- **Description**: What the field measures
- **Field Key**: Exact key name in data structure

### 🎨 Visual Status Indicators

Fields show color-coded status based on health thresholds:
- **Green Border**: Normal/healthy range
- **Orange Border**: Below normal range
- **Red Border**: Above healthy range

### 🤖 ML Training Insights

The demo includes guidance on:
- **Feature Types**: Understanding different data types for ML
- **Data Quality Indicators**: Assessing data reliability
- **Key Feature Categories**: Grouping related metrics
- **ML Use Cases**: How to use this data for predictions

## Usage Examples

### For ML Model Training

1. **Explore Data Structure:**
   - Review all 45+ fields to understand available features
   - Note data types for proper model encoding
   - Identify categorical vs numeric features

2. **Generate Training Data:**
   - Switch between scenarios
   - Export JSON for each scenario
   - Build labeled training dataset

3. **Feature Engineering:**
   - Identify correlation opportunities
   - Group related features (cardiovascular, metabolic, etc.)
   - Consider temporal features for trend analysis

### For Frontend Development

1. **Test Dashboard Display:**
   - Load different scenarios
   - Navigate to Patient Dashboard
   - Verify data rendering

2. **Validate Risk Calculations:**
   - Compare risk scores across scenarios
   - Test alert triggering
   - Verify color coding and thresholds

3. **API Integration Testing:**
   - Use JSON exports as API mock data
   - Test data transformation pipelines
   - Validate data structure consistency

## Data Schema

```json
{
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
  "Metadata": 4,
  "Total Fields": 45+
}
```

## Browser Console Access

The test helpers are also available in the browser console:

```javascript
// Load specific scenario to localStorage
window.loadTestData('normal')
window.loadTestData('mild')
window.loadTestData('moderate')
window.loadTestData('high')
window.loadTestData('emergency')

// View all available scenarios
window.sampleVitals

// Clear all test data
window.clearTestData()
```

## Tips for ML Training

1. **Balanced Dataset**: Export data from all 5 scenarios to create a balanced training set
2. **Feature Selection**: Not all 45 fields may be necessary - select based on your model goals
3. **Data Quality**: Pay attention to `dataQuality` and `manualEntry` fields for filtering
4. **Temporal Features**: Use `timestamp` for time-series analysis
5. **Correlation Analysis**: Look for relationships between symptoms and vital signs

## Next Steps

After exploring the data visualization:

1. **Build Prediction Models**: Use exported data to train risk prediction models
2. **Develop Alerts**: Create threshold-based alerts for critical conditions
3. **Trend Analysis**: Implement historical tracking for pattern recognition
4. **Integration**: Connect to Fitbit API for automated data collection
5. **Expand Features**: Add more health metrics as needed

## Support

For questions or issues with the Data Visualization Demo:
- Check browser console for errors
- Verify localStorage is enabled
- Ensure you're logged in
- Try clearing browser cache

---

**Note**: This is a development tool. In production, most of this data would come from:
- Fitbit/wearable devices (automatic)
- Manual patient entry (vitals form)
- Healthcare provider records (medical history)
- Medication tracking systems
