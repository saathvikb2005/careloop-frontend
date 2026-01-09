# Alert System Integration Guide

## Overview
The system now includes a complete alert management system compatible with MongoDB, matching your existing Node.js/Mongoose schema.

## Architecture

```
Risk Assessment Pipeline → Alert Generator → MongoDB Database
                                ↓
                        API Endpoints (FastAPI)
```

## Files Created

1. **alert_models.py** - Python models matching MongoDB schema
2. **alert_db.py** - MongoDB database operations
3. **kk.py** - Updated with alert endpoints

## API Endpoints

### 1. Assess Risk with Optional Alert Creation

**POST** `/assess-risk?create_alert=true`

Creates alert automatically if risk > 25%

### 2. Create Alert Manually

**POST** `/create-alert`

```json
{
  "user_id": "user_001",
  "patient_id": "P001",
  "alert_type": "blood_pressure_high",
  "severity": "high",
  "title": "High Blood Pressure Alert",
  "message": "Patient's BP is 150/95",
  "vitals_data": {
    "systolic_pressure": 150,
    "diastolic_pressure": 95,
    "heart_rate": 105
  },
  "priority": 7
}
```

### 3. Combined Assess + Alert

**POST** `/assess-and-alert`

One endpoint that:
- Performs risk assessment
- Auto-creates alert if needed
- Returns both results

## Alert Types Supported

Matches your MongoDB schema:
- `vital_abnormal`
- `heart_rate_high` / `heart_rate_low`
- `blood_pressure_high` / `blood_pressure_low`
- `blood_sugar_high` / `blood_sugar_low`
- `emergency_activated`
- `fall_detected`
- `medication_missed`
- And 10 more...

## Severity Mapping

Risk Assessment → Alert Severity:
- 0-10%: `LOW`
- 11-40%: `MEDIUM`
- 41-70%: `HIGH`
- 71-100%: `CRITICAL`

## MongoDB Integration

The alert structure matches your existing schema exactly:

```javascript
// Your existing Mongoose schema works with this Python system
{
  alert_id: "alert_1736424000_abc123xyz",
  user_id: "user_001",
  patient_id: "P001",
  alert_type: "blood_pressure_high",
  severity: "high",
  status: "active",
  title: "High Blood Pressure Detected",
  message: "Patient's BP is 150/95 mmHg...",
  vitals_data: { ... },
  notifications_sent: [...],
  actions_taken: [...],
  created_at: "2026-01-09T10:30:00",
  // ... all other fields from your schema
}
```

## Usage Examples

### Python Client
```python
import requests

# Assess risk and create alert
response = requests.post(
    "http://localhost:8000/assess-and-alert",
    json={
        "patient": {
            "patient_id": "P001",
            "age": 72,
            "diabetes": True,
            "hypertension": True
        },
        "vitals": [{
            "timestamp": "2026-01-09T10:00:00",
            "sbp": 150,
            "dbp": 95,
            "hr": 105,
            "spo2": 91,
            "sugar": 210
        }]
    }
)

result = response.json()
print(f"Risk: {result['risk_assessment']['risk_percentage']}%")
if result['alert_created']:
    print(f"Alert ID: {result['alert']['alert_id']}")
```

### With MongoDB Connection
```python
from alert_db import AlertDatabase

# Connect to MongoDB
db = AlertDatabase("mongodb://localhost:27017/")

# Get active alerts
alerts = db.get_active_alerts("user_001")

# Get critical alerts
critical = db.get_critical_alerts()

# Get statistics
stats = db.get_statistics("user_001")
print(f"Active alerts: {stats['active']}")
```

## Database Operations

**alert_db.py** provides:

- `create_alert()` - Insert new alert
- `get_alert()` - Get by ID
- `get_active_alerts()` - Get active for user
- `get_critical_alerts()` - Get critical alerts
- `update_alert_status()` - Acknowledge/Resolve
- `escalate_alert()` - Increase priority
- `add_notification()` - Add notification record
- `add_action()` - Record action taken
- `auto_resolve_expired()` - Auto-resolve old alerts
- `get_statistics()` - Get alert metrics

## Integration with Existing System

Your Node.js system can:

1. **Read alerts** created by Python system
2. **Update alerts** (acknowledge, resolve)
3. **Query same database** - fully compatible schema

Both systems share the same MongoDB database seamlessly!

## Running the System

```bash
# Install dependencies
pip install -r requirements.txt

# Start FastAPI server
python kk.py

# Test endpoints
python test_api.py

# Test database operations
python alert_db.py
```

## Next Steps

1. Configure MongoDB connection string in `alert_db.py`
2. Update `kk.py` to use AlertDatabase for persistence
3. Add authentication/authorization
4. Set up notification service (SMS/Email)
5. Add webhook endpoints for external systems
