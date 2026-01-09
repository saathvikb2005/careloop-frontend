# Vitals API - Quick Reference

## Base URL
```
http://127.0.0.1:8000
```

## Endpoints Overview

### 1. GET /vitals/user/{user_id}
Fetch vitals records for a specific user

**Parameters:**
- `user_id` (required): User identifier (e.g., "user_1")
- `limit` (optional): Number of records (default: 10, max: 100)

**Example:**
```bash
curl "http://127.0.0.1:8000/vitals/user/user_1?limit=5"
```

**Response:**
```json
{
  "status": "success",
  "user_id": "user_1",
  "count": 5,
  "data": [
    {
      "vitals_id": "vitals_1767691338_7555",
      "user_id": "user_1",
      "patient_id": "507f1f77bcf86cd799439011",
      "recorded_at": "2026-01-06T14:52:18",
      "heart_rate": {"value": 73, "unit": "bpm"},
      "blood_pressure": {"systolic": 113, "diastolic": 75, "unit": "mmHg"},
      "blood_sugar": {"value": 91, "unit": "mg/dL"},
      "temperature": {"value": 36.8, "unit": "celsius"},
      "oxygen_saturation": {"value": 97, "unit": "%"},
      "flags": {"abnormal": false, "critical": false, "requires_attention": false},
      "source": "fitbit",
      "accuracy": "high",
      "confidence_score": 0.95
    }
  ]
}
```

---

### 2. GET /vitals/patient/{patient_id}
Fetch vitals for a specific patient

**Parameters:**
- `patient_id` (required): MongoDB ObjectId as string
- `limit` (optional): Number of records (default: 10, max: 100)

**Example:**
```bash
curl "http://127.0.0.1:8000/vitals/patient/507f1f77bcf86cd799439011?limit=5"
```

---

### 3. GET /vitals/latest/{user_id}
Get most recent vitals readings for a user

**Parameters:**
- `user_id` (required): User identifier
- `limit` (optional): Number of latest records (default: 5, max: 20)

**Example:**
```bash
curl "http://127.0.0.1:8000/vitals/latest/user_1?limit=3"
```

**Response:**
```json
{
  "status": "success",
  "user_id": "user_1",
  "count": 3,
  "data": [...]
}
```

---

### 4. GET /vitals/abnormal/{patient_id}
Get abnormal vitals (flags.abnormal = true) for a patient

**Parameters:**
- `patient_id` (required): MongoDB ObjectId as string
- `limit` (optional): Number of records (default: 20, max: 100)

**Example:**
```bash
curl "http://127.0.0.1:8000/vitals/abnormal/507f1f77bcf86cd799439011"
```

**Response:**
```json
{
  "status": "success",
  "patient_id": "507f1f77bcf86cd799439011",
  "count": 5,
  "data": [...]  // Only abnormal vitals
}
```

---

### 5. GET /vitals/stats/{patient_id}
Get vitals statistics for a patient

**Parameters:**
- `patient_id` (required): MongoDB ObjectId as string

**Example:**
```bash
curl "http://127.0.0.1:8000/vitals/stats/507f1f77bcf86cd799439011"
```

**Response:**
```json
{
  "status": "success",
  "patient_id": "507f1f77bcf86cd799439011",
  "statistics": {
    "total": 50,
    "abnormal": 12,
    "critical": 3,
    "averages": {
      "avg_heart_rate": 76.5,
      "avg_systolic_bp": 128.3,
      "avg_diastolic_bp": 82.1,
      "avg_blood_sugar": 115.2,
      "avg_temperature": 36.8,
      "avg_oxygen_sat": 97.2
    }
  }
}
```

---

### 6. POST /assess-risk-from-db
**⭐ Main Endpoint - Fetch vitals from database and perform risk assessment**

**Parameters (Query String):**
- `user_id` (required): User identifier (e.g., "user_1")
- `patient_id` (required): MongoDB ObjectId as string
- `limit` (optional): Number of vitals to fetch (default: 10)

**Example:**
```bash
curl -X POST "http://127.0.0.1:8000/assess-risk-from-db?user_id=user_1&patient_id=507f1f77bcf86cd799439011&limit=5"
```

**Response:**
```json
{
  "status": "success",
  "user_id": "user_1",
  "patient_id": "507f1f77bcf86cd799439011",
  "vitals_processed": 5,
  "assessment": {
    "total_risk_percentage": 42,
    "risk_level": "MEDIUM",
    "risk_breakdown": {
      "currentVitals": 35,
      "trends": 8,
      "medicalHistory": 0
    },
    "action_recommended": "Elevated risk - Recommend medical consultation",
    "alert_generated": true,
    "timestamp": "2026-01-09T10:30:00"
  }
}
```

---

## Vital Signs Fields Reference

### Heart Rate
```json
{
  "heart_rate": {
    "value": 73,           // 30-200 bpm
    "unit": "bpm",
    "measured_at": "2026-01-09T10:30:00"
  }
}
```

### Blood Pressure
```json
{
  "blood_pressure": {
    "systolic": 113,       // 50-250 mmHg
    "diastolic": 75,       // 30-150 mmHg
    "unit": "mmHg",
    "measured_at": "2026-01-09T10:30:00"
  }
}
```

### Blood Sugar
```json
{
  "blood_sugar": {
    "value": 91,           // 50-500 mg/dL
    "unit": "mg/dL",       // or "mmol/L"
    "meal_context": "fasting",  // fasting, before_meal, after_meal, bedtime, random
    "measured_at": "2026-01-09T10:30:00"
  }
}
```

### Temperature
```json
{
  "temperature": {
    "value": 36.8,
    "unit": "celsius",     // or "fahrenheit"
    "location": "oral",    // oral, axillary, rectal, temporal, ear
    "measured_at": "2026-01-09T10:30:00"
  }
}
```

### Oxygen Saturation
```json
{
  "oxygen_saturation": {
    "value": 97,           // 70-100 %
    "unit": "%",
    "measured_at": "2026-01-09T10:30:00"
  }
}
```

---

## Error Responses

### 404 Not Found
```json
{
  "detail": "No vitals found for patient {patient_id}"
}
```

### 400 Bad Request
```json
{
  "detail": "Could not convert vitals to usable format"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Error: {error_message}"
}
```

---

## Common Use Cases

### 1. Get Patient Dashboard Data
```bash
# Fetch latest 10 vitals
curl "http://127.0.0.1:8000/vitals/patient/{patient_id}?limit=10"

# Get statistics
curl "http://127.0.0.1:8000/vitals/stats/{patient_id}"

# Check abnormal readings
curl "http://127.0.0.1:8000/vitals/abnormal/{patient_id}"
```

### 2. Run Risk Assessment
```bash
curl -X POST "http://127.0.0.1:8000/assess-risk-from-db?user_id=user_1&patient_id={patient_id}&limit=5"
```

### 3. Monitor Alerts
```bash
# Get alerts for patient
curl "http://127.0.0.1:8000/alerts/{patient_id}"

# Get critical alerts
curl "http://127.0.0.1:8000/alerts/critical"
```

### 4. Python Client Example
```python
import requests

BASE_URL = "http://127.0.0.1:8000"

# Fetch vitals
response = requests.get(f"{BASE_URL}/vitals/user/user_1?limit=5")
vitals_data = response.json()

# Get patient_id from first record
patient_id = vitals_data["data"][0]["patient_id"]

# Run risk assessment
response = requests.post(
    f"{BASE_URL}/assess-risk-from-db",
    params={
        "user_id": "user_1",
        "patient_id": patient_id,
        "limit": 5
    }
)
assessment = response.json()

print(f"Risk Score: {assessment['assessment']['total_risk_percentage']}%")
print(f"Risk Level: {assessment['assessment']['risk_level']}")
print(f"Action: {assessment['assessment']['action_recommended']}")
```

---

## Data Sources Supported

- `fitbit`
- `manual_entry`
- `apple_health`
- `google_fit`
- `hospital_device`
- `home_device`
- `smartwatch`
- `blood_pressure_monitor`
- `glucose_meter`
- `thermometer`
- `pulse_oximeter`
- `scale`

---

## Risk Assessment Levels

| Level | Risk % | Meaning | Action |
|-------|--------|---------|--------|
| LOW | < 10% | Healthy vitals | Continue monitoring |
| MEDIUM | 10-40% | Minor concerns | Consult healthcare provider |
| HIGH | 40-70% | Significant risk | Schedule appointment |
| CRITICAL | > 70% | Severe risk | Seek immediate medical care |

---

## Testing the API

### 1. Access Swagger UI
```
http://127.0.0.1:8000/docs
```
- Interactive API documentation
- Try endpoints directly
- See request/response schemas

### 2. Access ReDoc
```
http://127.0.0.1:8000/redoc
```
- Static documentation
- Beautiful formatting
- Full schema reference

### 3. Run Tests
```bash
python tests/test_vitals_endpoints.py
```

---

## Status Codes

- `200`: Success
- `400`: Bad request (invalid parameters)
- `404`: Resource not found (patient/vitals not found)
- `500`: Server error (database connection, processing error)

---

## Rate Limits

Currently unlimited. In production:
- Per-user: 1000 requests/hour
- Per-endpoint: 100 requests/minute

---

## Authentication

Currently no authentication required. For production deployment:
- Add JWT bearer token
- Use API keys
- Implement OAuth2
