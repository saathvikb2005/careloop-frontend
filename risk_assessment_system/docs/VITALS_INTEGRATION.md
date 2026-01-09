# VITALS DATA & RISK ASSESSMENT INTEGRATION

## ✅ What's Been Implemented

### 1. **Vitals Database Module** (`src/vitals_db.py`)
- Complete CRUD operations for vitals collection
- Database methods:
  - `create_vitals()` - Insert vitals records
  - `get_patient_vitals()` - Fetch vitals for a patient
  - `get_user_vitals()` - Fetch vitals for a user
  - `get_latest_vitals()` - Get most recent vitals
  - `get_abnormal_vitals()` - Fetch abnormal readings
  - `get_critical_vitals()` - Fetch critical readings
  - `get_vitals_by_source()` - Filter by device source
  - `get_vitals_by_date_range()` - Query by date
  - `get_vitals_statistics()` - Aggregate statistics
  - `update_vitals()` - Update records
  - `add_alert_reference()` - Link alerts to vitals

### 2. **Vitals Pydantic Models** (`src/vitals_models.py`)
- Comprehensive data models matching Mongoose schema
- Models include:
  - `VitalsCreate` - Request model for creating vitals
  - `VitalsResponse` - Response model with calculated fields
  - `VitalsQuery` - Query/filter parameters
  - `VitalsSummary` - Summary view of vitals
  - `VitalsStats` - Statistics aggregation
  - Nested models for all vital sign types
  - Enums for all categorical values

### 3. **REST API Endpoints** (6 new endpoints in `src/main.py`)

#### Vitals Query Endpoints:
```
GET /vitals/patient/{patient_id}
  └─ Fetch vitals for a patient (supports limit parameter)
  
GET /vitals/user/{user_id}
  └─ Fetch vitals for a user
  
GET /vitals/latest/{user_id}
  └─ Get most recent vitals readings
  
GET /vitals/abnormal/{patient_id}
  └─ Get only abnormal vitals (flags.abnormal=true)
  
GET /vitals/stats/{patient_id}
  └─ Get statistics (counts, averages, etc.)
```

#### Risk Assessment Endpoint:
```
POST /assess-risk-from-db
  ├─ Parameters: user_id, patient_id, limit
  ├─ Flow:
  │  1. Fetch vitals from MongoDB
  │  2. Convert to VitalRecord objects
  │  3. Create patient profile
  │  4. Run risk assessment pipeline
  │  5. Return risk score & breakdown
  └─ Returns: Total risk %, risk breakdown, recommendations
```

### 4. **Sample Data**
- Seeded 50 vitals records across 5 patients with:
  - Normal readings (20 records)
  - Elevated readings (10 records)
  - Abnormal readings (10 records)
  - Critical readings (10 records)
  
- Seeded 40 alerts with various:
  - Alert types (HIGH_HR, LOW_BP, HIGH_SUGAR, etc.)
  - Severities (low, medium, high, critical)
  - Statuses (active, acknowledged, resolved, dismissed)
  - Escalation levels

## 📊 Complete Workflow

### 1. Fetch Vitals from Database
```json
GET /vitals/user/user_1
{
  "status": "success",
  "user_id": "user_1",
  "count": 10,
  "data": [
    {
      "vitals_id": "vitals_1767691338_7555",
      "user_id": "user_1",
      "patient_id": "ObjectId(xxx)",
      "heart_rate": {"value": 73, "unit": "bpm"},
      "blood_pressure": {"systolic": 113, "diastolic": 75, "unit": "mmHg"},
      "blood_sugar": {"value": 91, "unit": "mg/dL"},
      "temperature": {"value": 36.8},
      "oxygen_saturation": {"value": 97},
      "flags": {"abnormal": false, "critical": false},
      "recorded_at": "2026-01-06T14:52:18"
    }
  ]
}
```

### 2. Perform Risk Assessment from Database
```bash
POST /assess-risk-from-db?user_id=user_1&patient_id=ObjectId(xxx)&limit=5

Response:
{
  "status": "success",
  "user_id": "user_1",
  "patient_id": "ObjectId(xxx)",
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
    "alert_generated": true
  }
}
```

### 3. Query Results
```bash
GET /vitals/abnormal/ObjectId(xxx)
─ Find abnormal readings

GET /vitals/stats/ObjectId(xxx)
─ Get averages: HR, BP, Sugar, Temp, O2 Sat

GET /alerts/patient/ObjectId(xxx)
─ View alerts generated from this patient's vitals
```

## 🔧 Technology Stack

- **Database**: MongoDB Atlas (medtech_alerts.vitals collection)
- **ORM/Driver**: PyMongo 4.6.1
- **API Framework**: FastAPI 0.109.0
- **Data Validation**: Pydantic 2.5.3
- **Server**: Uvicorn 0.27.0
- **Schema Compatibility**: Matches Mongoose vitals schema exactly

## 🚀 Usage Example

```python
import requests

# 1. Fetch vitals
response = requests.get(
    "http://127.0.0.1:8000/vitals/user/user_1",
    params={"limit": 10}
)
vitals = response.json()

# 2. Run risk assessment on fetched vitals
response = requests.post(
    "http://127.0.0.1:8000/assess-risk-from-db",
    params={
        "user_id": "user_1",
        "patient_id": vitals["data"][0]["patient_id"],
        "limit": 5
    }
)
assessment = response.json()

# 3. View alerts generated
patient_id = vitals["data"][0]["patient_id"]
response = requests.get(
    f"http://127.0.0.1:8000/alerts/{patient_id}"
)
alerts = response.json()
```

## 📁 File Summary

| File | Purpose | Lines |
|------|---------|-------|
| `src/vitals_db.py` | Database operations | ~200 |
| `src/vitals_models.py` | Pydantic models | ~300 |
| `src/main.py` | API endpoints + logic | ~851 |
| `seed_vitals_data.py` | Sample vitals seeding | ~400 |
| `seed_alerts_data.py` | Sample alerts seeding | ~500 |
| `tests/test_vitals_endpoints.py` | Integration tests | ~200 |

## ✨ Key Features

✅ **Database-First**: Fetch real vitals from MongoDB, not just accept payloads
✅ **Schema Compatible**: Matches Mongoose vitals schema structure
✅ **Risk Assessment**: Runs full 5-stage pipeline on fetched data
✅ **Statistics**: Aggregates vitals data with averages and counts
✅ **Flexible Queries**: Filter by patient, user, date range, source, status
✅ **Alert Integration**: Auto-generates alerts when risk > 25%
✅ **Comprehensive Models**: Covers all vital types, devices, and scenarios
✅ **Production Ready**: Error handling, validation, proper indexing

## 🔄 Data Flow

```
API Request
   ↓
Fetch Vitals from MongoDB (filtered by user/patient)
   ↓
Convert MongoDB Documents → VitalRecord Objects
   ↓
Create PatientProfile
   ↓
Run 5-Stage Risk Assessment Pipeline
   ├─ Validate Input
   ├─ Feature Engineering (trends, variance, etc.)
   ├─ Calculate Current Risk (vital readings)
   ├─ Calculate Trend Risk (temporal patterns)
   ├─ Calculate History Risk (medical conditions)
   └─ Decision & Action
   ↓
Generate Risk Score (0-100%)
   ↓
Auto-Create Alert if Risk > 25%
   ↓
Return JSON Response with Assessment
```

## 🎯 Next Steps

1. **Start the server**:
   ```bash
   cd risk_assessment_system
   python -m uvicorn src.main:app --host 0.0.0.0 --port 8000
   ```

2. **Test endpoints**:
   - Access API docs: `http://127.0.0.1:8000/docs`
   - Try endpoints from Swagger UI
   - Use test script: `python tests/test_vitals_endpoints.py`

3. **Integrate with Frontend**:
   - Call `/vitals/user/{user_id}` to display patient vitals
   - Call `/assess-risk-from-db` to trigger risk analysis
   - Monitor `/alerts/patient/{patient_id}` for generated alerts

4. **Extend Functionality**:
   - Add patient profile endpoint for medical history
   - Integrate with Fitbit/Apple Health for automatic sync
   - Add real-time notifications for alerts
   - Create analytics dashboard

## 📚 Documentation

- **API Reference**: See `/docs` endpoint for full Swagger documentation
- **Database Schema**: Vitals collection matches Mongoose schema in backend
- **Risk Scoring**: 5-stage pipeline with weighted components
- **Alert System**: Automatic alert generation with thresholds and escalation
