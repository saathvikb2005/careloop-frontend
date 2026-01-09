# ⚡ QUICK START - Risk Assessment & Alert System

## 🚀 Start Server (Already Running)

Server is running at: **http://127.0.0.1:8000**

To restart:
```bash
cd c:\karthik\projects\hyderabad_hackathon\MEDTECH
python kk.py
```

---

## 🧪 Test Immediately

### 1. Check Health
```bash
curl http://127.0.0.1:8000/health
```

### 2. Try Interactive API Docs
```
Open browser: http://127.0.0.1:8000/docs
```

### 3. Send Sample Request
```bash
python test_api.py
```

---

## 📤 Example: Create Risk Assessment + Alert

**Python:**
```python
import requests

response = requests.post("http://127.0.0.1:8000/assess-and-alert", json={
    "patient": {
        "patient_id": "P001",
        "age": 72,
        "diabetes": True,
        "hypertension": True,
        "heart_disease": False,
        "respiratory_disease": False
    },
    "vitals": [{
        "timestamp": "2026-01-09T10:00:00",
        "sbp": 150,
        "dbp": 95,
        "hr": 105,
        "spo2": 91,
        "sugar": 210
    }]
})

print(response.json())
```

**cURL:**
```bash
curl -X POST "http://127.0.0.1:8000/assess-and-alert" \
  -H "Content-Type: application/json" \
  -d '{"patient":{"patient_id":"P001","age":72,"diabetes":true,"hypertension":true,"heart_disease":false,"respiratory_disease":false},"vitals":[{"timestamp":"2026-01-09T10:00:00","sbp":150,"dbp":95,"hr":105,"spo2":91,"sugar":210}]}'
```

---

## 📊 Most Useful Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/assess-and-alert` | POST | Risk assessment + auto-create alert |
| `/alerts/{patient_id}` | GET | Get all alerts for patient |
| `/alerts/critical` | GET | Get critical alerts |
| `/statistics` | GET | Get alert statistics |
| `/health` | GET | Check system status |
| `/docs` | GET | Interactive API documentation |

---

## 🔄 Database Connection

✅ **Connected to MongoDB Atlas**
- Database: `medtech_alerts`
- Collection: `alerts`
- Status: Ready

All alerts automatically saved to your database!

---

## 🎯 What Happens When You Send Data

```
1. System receives vitals + patient profile
2. Calculates risk score (0-100%)
3. If risk > 25%:
   - Creates alert document
   - Saves to MongoDB
   - Returns alert ID
4. Returns complete JSON response
```

---

## 📱 API Response Example

```json
{
  "status": "success",
  "risk_assessment": {
    "patient_id": "P001",
    "risk_percentage": 65,
    "risk_level": "HIGH",
    "recommended_action": "Notify Doctor",
    "timestamp": "2026-01-09T10:30:00"
  },
  "alert": {
    "alert_id": "alert_1736424000_abc123xyz",
    "severity": "high",
    "title": "High Risk Alert",
    "status": "active",
    ...
  },
  "alert_created": true,
  "alert_saved_to_db": true
}
```

---

## 🛠️ Files Structure

```
MEDTECH/
├── kk.py                    # Main server
├── alert_models.py          # Data models
├── alert_db.py              # MongoDB operations
├── requirements.txt         # Dependencies
├── test_api.py              # API tests
├── test_mongodb.py          # DB tests
├── API_GUIDE.md             # Full API docs
└── SYSTEM_STATUS.md         # System info
```

---

## ✅ Checklist

- ✅ Server running on port 8000
- ✅ MongoDB connected
- ✅ All API endpoints ready
- ✅ Database synced
- ✅ System operational

**Everything is ready to use!**

---

## 🔗 Node.js Integration

Your Python system writes to the same MongoDB collection as your Node.js backend:

- Python alert system saves to: `medtech_alerts.alerts`
- Node.js can read from: `medtech_alerts.alerts`
- Both systems see the same data

**Fully compatible!**

---

## 📞 Support

For issues:
1. Check `/health` endpoint
2. Run `test_mongodb.py`
3. Review server logs
4. Check `SYSTEM_STATUS.md`

---

**🎉 System is LIVE and READY to use!**

Visit **http://127.0.0.1:8000/docs** to start testing immediately.
