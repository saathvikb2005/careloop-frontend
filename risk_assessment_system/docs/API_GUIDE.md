# Patient Risk Assessment API - Usage Guide

## 🚀 Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Start Server
```bash
python kk.py
```

Server will run at: **http://127.0.0.1:8000**

API Documentation: **http://127.0.0.1:8000/docs**

### 3. Test MongoDB Connection
```bash
python test_mongodb.py
```

---

## 🗄️ MongoDB Atlas Configuration

**Connection Details:**
- **Database:** medtech_alerts
- **Collection:** alerts
- **Connection String:** Already configured in alert_db.py

The system automatically connects to your MongoDB Atlas database at startup.

---

## 📡 API Endpoints

### 1. Health Check
**GET** `/health`

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2026-01-09T10:30:00",
  "database": "connected"
}
```

---

### 2. Assess Single Patient Risk
**POST** `/assess-risk?create_alert=false`

**Query Parameters:**
- `create_alert` (boolean): If true, automatically creates and saves alert to MongoDB when risk > 25%

**Input Format:**
```json
{
  "patient": {
    "patient_id": "P001",
    "age": 72,
    "diabetes": true,
    "hypertension": true,
    "heart_disease": false,
    "respiratory_disease": false
  },
  "vitals": [
    {
      "timestamp": "2026-01-08T10:00:00",
      "sbp": 135,
      "dbp": 85,
      "hr": 78,
      "spo2": 96,
      "sugar": 160
    },
    {
      "timestamp": "2026-01-09T10:00:00",
      "sbp": 150,
      "dbp": 95,
      "hr": 105,
      "spo2": 91,
      "sugar": 210
    }
  ]
}
```

**Output Format:**
```json
{
  "status": "success",
  "data": {
    "patient_id": "P001",
    "risk_percentage": 65,
    "risk_level": "HIGH",
    "recommended_action": "Notify Doctor",
    "timestamp": "2026-01-09T10:30:00.123456"
  }
}
```

**Risk Levels:**
- `LOW` (0-10%): No action needed
- `MEDIUM` (11-40%): Notify Patient/Caregiver
- `HIGH` (41-70%): Notify Caregiver + Doctor
- `CRITICAL` (71-100%): Emergency Alert (Hospital)

---

### 4. Create Alert Manually
**POST** `/create-alert`

**Input Format:**
```json
{
  "user_id": "user_001",
  "patient_id": "P001",
  "alert_type": "blood_pressure_high",
  "severity": "high",
  "title": "High Blood Pressure Alert",
  "message": "Patient's BP is 150/95, exceeding safe thresholds",
  "vitals_data": {
    "heart_rate": 105,
    "systolic_pressure": 150,
    "diastolic_pressure": 95,
    "oxygen_saturation": 91
  },
  "priority": 7,
  "tags": ["urgent", "hypertension"]
}
```

**Output:** Alert document with generated alert_id

---

### 5. Assess Risk and Create Alert Combined
**POST** `/assess-and-alert`

Performs risk assessment and automatically creates alert if risk > 25%. Alert is saved to MongoDB.

---

### 6. Get Patient Alerts
**GET** `/alerts/{patient_id}?limit=50`

Get all alerts for a specific patient.

**Response:**
```json
{
  "status": "success",
  "count": 10,
  "patient_id": "P001",
  "alerts": [...]
}
```

---

### 7. Get Active Alerts
**GET** `/alerts/active/{user_id}`

Get all active (not resolved) alerts for a user.

---

### 8. Get Critical Alerts
**GET** `/alerts/critical?user_id=user_001`

Get all critical severity alerts, optionally filtered by user.

---

### 9. Acknowledge Alert
**PUT** `/alerts/{alert_id}/acknowledge`

**Input:**
```json
{
  "acknowledged_by": {
    "user_id": "user_001",
    "name": "Dr. Smith",
    "role": "doctor"
  },
  "note": "Reviewed patient vitals, monitoring closely"
}
```

---

### 10. Resolve Alert
**PUT** `/alerts/{alert_id}/resolve`

**Input:**
```json
{
  "resolved_by": {
    "user_id": "user_001",
    "name": "Dr. Smith",
    "role": "doctor"
  },
  "note": "Patient condition stabilized"
}
```

---

### 11. Escalate Alert
**PUT** `/alerts/{alert_id}/escalate`

Increases alert priority and escalation level.

---

### 12. Get Statistics
**GET** `/statistics?user_id=user_001`

**Response:**
```json
{
  "status": "success",
  "statistics": {
    "total": 150,
    "active": 12,
    "acknowledged": 8,
    "resolved": 130,
    "critical": 3,
    "high": 15,
    "medium": 82,
    "low": 50
  }
}
```

---

## 3. Batch Process Multiple Patients
**POST** `/batch-assess-risk`

**Input Format:**
```json
[
  {
    "patient": {
      "patient_id": "P001",
      "age": 72,
      "diabetes": true,
      "hypertension": true,
      "heart_disease": false,
      "respiratory_disease": false
    },
    "vitals": [
      {
        "timestamp": "2026-01-09T10:00:00",
        "sbp": 150,
        "dbp": 95,
        "hr": 105,
        "spo2": 91,
        "sugar": 210
      }
    ]
  },
  {
    "patient": {
      "patient_id": "P002",
      "age": 45,
      "diabetes": false,
      "hypertension": false,
      "heart_disease": false,
      "respiratory_disease": false
    },
    "vitals": [
      {
        "timestamp": "2026-01-09T10:00:00",
        "sbp": 120,
        "dbp": 80,
        "hr": 72,
        "spo2": 98,
        "sugar": 110
      }
    ]
  }
]
```

**Output Format:**
```json
{
  "status": "success",
  "processed": 2,
  "results": [
    {
      "patient_id": "P001",
      "risk_percentage": 65,
      "risk_level": "HIGH",
      "recommended_action": "Notify Doctor",
      "timestamp": "2026-01-09T10:30:00.123456"
    },
    {
      "patient_id": "P002",
      "risk_percentage": 8,
      "risk_level": "LOW",
      "recommended_action": "No action",
      "timestamp": "2026-01-09T10:30:00.234567"
    }
  ]
}
```

---

## 🧪 Testing with cURL

### Single Assessment
```bash
curl -X POST "http://127.0.0.1:8000/assess-risk" \
  -H "Content-Type: application/json" \
  -d '{
    "patient": {
      "patient_id": "P001",
      "age": 72,
      "diabetes": true,
      "hypertension": true,
      "heart_disease": false,
      "respiratory_disease": false
    },
    "vitals": [
      {
        "timestamp": "2026-01-09T10:00:00",
        "sbp": 150,
        "dbp": 95,
        "hr": 105,
        "spo2": 91,
        "sugar": 210
      }
    ]
  }'
```

### Health Check
```bash
curl http://127.0.0.1:8000/health
```

---

## 🐍 Testing with Python

```python
import requests

# API endpoint
url = "http://127.0.0.1:8000/assess-risk"

# Request payload
payload = {
    "patient": {
        "patient_id": "P001",
        "age": 72,
        "diabetes": True,
        "hypertension": True,
        "heart_disease": False,
        "respiratory_disease": False
    },
    "vitals": [
        {
            "timestamp": "2026-01-09T10:00:00",
            "sbp": 150,
            "dbp": 95,
            "hr": 105,
            "spo2": 91,
            "sugar": 210
        }
    ]
}

# Make request
response = requests.post(url, json=payload)

# Print result
print(response.json())
```

---

## 📊 Field Descriptions

### Patient Profile Fields
- `patient_id`: Unique patient identifier
- `age`: Patient age (0-120)
- `diabetes`: Has diabetes history (boolean)
- `hypertension`: Has hypertension history (boolean)
- `heart_disease`: Has heart disease history (boolean)
- `respiratory_disease`: Has respiratory disease history (boolean)

### Vital Record Fields
- `timestamp`: ISO format datetime (YYYY-MM-DDTHH:MM:SS)
- `sbp`: Systolic Blood Pressure (50-250 mmHg)
- `dbp`: Diastolic Blood Pressure (30-150 mmHg)
- `hr`: Heart Rate (30-200 bpm)
- `spo2`: Oxygen Saturation (70-100%)
- `sugar`: Blood Sugar (50-500 mg/dL)

---

## ⚠️ Error Responses

### 400 Bad Request
```json
{
  "detail": "Vitals list cannot be empty"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Internal server error: <error message>"
}
```

---

## 📝 Notes

- At least **one vital reading** is required
- Multiple vital readings improve accuracy
- Timestamps should be in ISO format
- Interactive documentation available at `/docs`
