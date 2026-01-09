# 🏥 Patient Risk Assessment System

A real-time patient vital monitoring and alert system with automated risk assessment and MongoDB integration.

## 🎯 Features

✅ **Real-time Risk Assessment** - Analyzes patient vitals and medical history  
✅ **Automatic Alert Generation** - Creates alerts when risk exceeds threshold  
✅ **MongoDB Integration** - Persistent storage of all alerts  
✅ **RESTful API** - 12+ endpoints for complete alert management  
✅ **Interactive Documentation** - Swagger UI built-in  
✅ **Production-Ready** - Error handling, logging, and validation  

## 📋 Project Structure

```
risk_assessment_system/
├── src/
│   ├── __init__.py           # Package initialization
│   ├── main.py               # FastAPI server
│   ├── alert_models.py       # Data models (Pydantic)
│   ├── alert_db.py           # MongoDB operations
│   └── config.py             # Configuration settings
├── tests/
│   ├── test_api.py           # API endpoint tests
│   └── test_mongodb.py       # Database connection tests
├── docs/
│   ├── API_GUIDE.md          # Complete API documentation
│   ├── QUICK_START.md        # Quick start guide
│   ├── ALERT_INTEGRATION.md  # Integration guide
│   └── SYSTEM_STATUS.md      # System overview
├── requirements.txt          # Python dependencies
├── run.py                    # Entry point (recommended)
└── README.md                 # This file
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd risk_assessment_system
pip install -r requirements.txt
```

### 2. Start Server

```bash
python run.py
```

Or directly:

```bash
python src/main.py
```

Server runs at: **http://127.0.0.1:8000**

### 3. Access API Documentation

- **Swagger UI**: http://127.0.0.1:8000/docs
- **ReDoc**: http://127.0.0.1:8000/redoc

## 📡 API Endpoints

### Risk Assessment

```http
POST /assess-risk
Query: ?create_alert=true
```

Calculate patient risk and optionally create alert.

### Alert Management

```http
GET /alerts/{patient_id}              # Get patient alerts
GET /alerts/active/{user_id}          # Get active alerts
GET /alerts/critical                  # Get critical alerts
PUT /alerts/{alert_id}/acknowledge    # Acknowledge alert
PUT /alerts/{alert_id}/resolve        # Resolve alert
PUT /alerts/{alert_id}/escalate       # Escalate alert
GET /statistics                       # Get statistics
```

## 📤 Example Request

```bash
curl -X POST "http://127.0.0.1:8000/assess-and-alert" \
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
    "vitals": [{
      "timestamp": "2026-01-09T10:00:00",
      "sbp": 150,
      "dbp": 95,
      "hr": 105,
      "spo2": 91,
      "sugar": 210
    }]
  }'
```

## 🗄️ MongoDB Integration

**Database**: `medtech_alerts`  
**Collection**: `alerts`  
**Connection**: MongoDB Atlas

All alerts are automatically saved to the database with full schema support.

## 🧪 Testing

### Test Database Connection

```bash
python tests/test_mongodb.py
```

### Test API Endpoints

```bash
python tests/test_api.py
```

## 📊 Risk Levels

| Risk % | Level | Action |
|--------|-------|--------|
| 0-10 | LOW | No action |
| 11-40 | MEDIUM | Notify Patient |
| 41-70 | HIGH | Notify Caregiver |
| 71+ | CRITICAL | Emergency Alert |

## 🔧 Configuration

Edit `src/config.py` to customize:

- MongoDB connection
- Risk thresholds
- Alert auto-resolution
- Feature engineering parameters
- Server settings

## 📝 Key Components

### RiskAssessmentPipeline
5-stage pipeline for risk assessment:
1. Input Validation
2. Feature Extraction
3. Risk Calculation
4. Action Decision
5. Output Generation

### AlertGenerator
Converts risk assessment data into MongoDB alert documents.

### AlertDatabase
Handles all MongoDB operations:
- Create/Read/Update alerts
- Query by severity, status
- Auto-resolve expired alerts
- Statistical queries

## 🔄 Workflow

```
Patient Vitals
    ↓
Risk Pipeline Processing
    ↓
Risk Score Calculation
    ↓
Auto-Alert Generation (if risk > 25%)
    ↓
MongoDB Storage
    ↓
API Response
```

## 🛠️ Development

### Add New Endpoint

```python
@app.get("/new-endpoint")
def new_endpoint():
    """Endpoint description"""
    return {"status": "success"}
```

### Add New Feature

1. Update models in `alert_models.py`
2. Add business logic in `alert_db.py`
3. Create endpoint in `main.py`
4. Add tests in `tests/`

## 📞 Support

For issues:
1. Check logs in console
2. Run health check: `curl http://127.0.0.1:8000/health`
3. Test MongoDB: `python tests/test_mongodb.py`
4. Review documentation in `docs/`

## 📄 Documentation

- **API_GUIDE.md** - Complete endpoint reference
- **QUICK_START.md** - Quick reference
- **ALERT_INTEGRATION.md** - Integration with Node.js backend
- **SYSTEM_STATUS.md** - System overview

## 🔐 Security

- Environment-based configuration
- MongoDB Atlas authentication
- Input validation with Pydantic
- Error handling and logging

## ✅ Status

- ✅ Server: Running
- ✅ Database: Connected
- ✅ All Endpoints: Active
- ✅ Tests: Passing
- ✅ Production Ready

## 📦 Dependencies

- FastAPI 0.109.0
- Uvicorn 0.27.0
- Pydantic 2.5.3
- PyMongo 4.6.1
- Requests 2.31.0

## 📅 Version

**1.0.0** - January 9, 2026

---

**🎉 Ready to use! Start with `python run.py`**
