# Postman Testing - Quick Start (5 Minutes)

## STEP 1: Download Collection

✅ **Download the pre-made collection from:**
```
docs/Vitals_API_Collection.postman_collection.json
```

---

## STEP 2: Import into Postman

1. Open **Postman** application
2. Click **File** → **Import**
3. Select the file: `Vitals_API_Collection.postman_collection.json`
4. Click **Import**

**Result:** You now have a complete testing collection!

---

## STEP 3: Set Environment

1. In Postman, click the **gear icon** ⚙️ (top right)
2. Click **Environments**
3. Create new environment: `Local Development`
4. Add variables:

```
base_url     = http://127.0.0.1:8000
user_id      = user_1
patient_id   = (leave empty, will auto-populate)
```

5. Click **Save**
6. Select environment from dropdown (top right)

---

## STEP 4: Start the Server

```bash
cd c:\karthik\projects\hyderabad_hackathon\MEDTECH\risk_assessment_system
python -m uvicorn src.main:app --host 0.0.0.0 --port 8000
```

**Wait for:** `INFO: Application startup complete`

---

## STEP 5: Run Tests (5 Easy Steps)

### Test 1️⃣: Get Vitals for User
1. Click **Collections** → **Vitals API & Risk Assessment** → **Vitals Queries**
2. Click **Get Vitals for User**
3. Click **Send** button (blue)

✅ **Expected Result:**
```json
{
  "status": "success",
  "user_id": "user_1",
  "count": 10,
  "data": [ ... vitals records ... ]
}
```

---

### Test 2️⃣: Get Vitals Statistics
1. Click **Get Vitals Statistics**
2. Click **Send**

✅ **Expected Result:**
```json
{
  "status": "success",
  "statistics": {
    "total": 50,
    "abnormal": 12,
    "critical": 3,
    "averages": {
      "avg_heart_rate": 76.5,
      "avg_systolic_bp": 128.3,
      ...
    }
  }
}
```

---

### Test 3️⃣: Get Abnormal Vitals
1. Click **Get Abnormal Vitals**
2. Click **Send**

✅ **Expected Result:**
```json
{
  "status": "success",
  "count": 12,
  "data": [ ... abnormal vitals only ... ]
}
```

---

### Test 4️⃣: ⭐ Risk Assessment from Database (Main Test)
1. Click **Risk Assessment** folder
2. Click **Assess Risk from Database**
3. Click **Send**

✅ **Expected Result:**
```json
{
  "status": "success",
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

---

### Test 5️⃣: Health Check
1. Click **Health & System** folder
2. Click **Health Check**
3. Click **Send**

✅ **Expected Result:**
```json
{
  "status": "ok",
  "database": {
    "status": "connected",
    "name": "medtech_alerts"
  },
  "timestamp": "2026-01-09T10:30:00"
}
```

---

## STEP 6: View Test Results

1. After clicking **Send**, look at the bottom tabs:
   - **Response** - Shows JSON data
   - **Tests** - Shows passed/failed tests ✅/❌

2. Click **Tests** tab to see:
   ```
   ✓ Status code is 200
   ✓ Response has data array
   ✓ Count matches data length
   ```

---

## STEP 7: Run All Tests at Once

1. Click the **three dots** (...) next to collection name
2. Click **Run collection**
3. Click **Run Vitals API & Risk Assessment**
4. View results in **Collection Runner** window

---

## QUICK REFERENCE

### URLs Being Tested

| Name | Method | URL | Purpose |
|------|--------|-----|---------|
| Get Vitals for User | GET | `/vitals/user/user_1` | Fetch vitals |
| Get Statistics | GET | `/vitals/stats/{patient_id}` | Aggregate data |
| Get Abnormal | GET | `/vitals/abnormal/{patient_id}` | Find issues |
| Risk Assessment | POST | `/assess-risk-from-db` | ⭐ Main test |

---

## TROUBLESHOOTING

### ❌ Error: Connection refused
**Fix:**
- Start the server: `python -m uvicorn src.main:app --host 0.0.0.0 --port 8000`
- Wait 2-3 seconds

### ❌ Error: 404 Not Found
**Fix:**
- Check `base_url` is set correctly in environment
- Select environment from dropdown (top right)

### ❌ Error: Cannot GET /vitals/user/undefined
**Fix:**
- Run "Get Vitals for User" first (it auto-populates patient_id)
- Check variables are set in environment

### ❌ Error: Empty response
**Fix:**
- Verify seed data exists: `python seed_vitals_data.py`
- Try different user_id (user_1 through user_5)

---

## SUCCESS CHECKLIST

✅ Postman installed
✅ Collection imported
✅ Environment created
✅ Server running on port 8000
✅ Health Check passes
✅ Get Vitals returns data
✅ Statistics show numbers
✅ Abnormal Vitals returns data
✅ Risk Assessment shows risk_percentage
✅ All tests are green (✅)

---

## WHAT EACH TEST DOES

### 1. Get Vitals for User
- **Fetches** 10 latest vitals for user_1
- **Tests:** Status 200, data exists, count matches
- **Auto-populates:** `patient_id` for other tests
- **Use case:** Display patient vitals dashboard

### 2. Get Vitals for Patient
- **Fetches** 5 vitals for specific patient
- **Tests:** Status 200, returns array
- **Use case:** Verify same data via different query

### 3. Get Latest Vitals
- **Fetches** 5 most recent vitals
- **Tests:** Status 200, count > 0
- **Use case:** Show most recent readings

### 4. Get Abnormal Vitals
- **Fetches** vitals with flags.abnormal = true
- **Tests:** All records are abnormal
- **Use case:** Alert dashboard showing issues

### 5. Get Statistics
- **Aggregates** vitals data
- **Returns:** Total, abnormal, critical counts + averages
- **Tests:** Counts are logical (abnormal ≤ total)
- **Use case:** Patient health overview

### 6. Risk Assessment ⭐
- **Fetches** 5 vitals from database
- **Converts** to internal format
- **Calculates** risk score (0-100%)
- **Generates** alerts automatically
- **Returns:** Total risk %, breakdown, recommendations
- **Use case:** Main diagnostic endpoint

---

## ADVANCED: Pre-request Script

Add this to automatically populate patient_id:

**In Get Vitals for Patient request:**
1. Click **Pre-request Script** tab
2. Add:
```javascript
// Run "Get Vitals for User" first to get patient_id
if (!pm.environment.get('patient_id')) {
    console.log('patient_id not set. Run "Get Vitals for User" first');
}
```

---

## ADVANCED: Extract Data

Get vitals_id for next request:

**In Get Vitals for User response tests:**
```javascript
if (pm.response.json().data.length > 0) {
    var vitalsId = pm.response.json().data[0].vitals_id;
    pm.environment.set('vitals_id', vitalsId);
    console.log('Extracted vitals_id: ' + vitalsId);
}
```

---

## EXPORT & SHARE

**Send collection to team:**

1. Right-click collection
2. Click **Export**
3. Choose **Collection v2.1**
4. Share the JSON file

**Team can:**
- Import same collection
- Use same test suite
- Collaborate on testing

---

## NEXT STEPS

After testing:

1. ✅ Verify all 6 endpoints work
2. ✅ Review response data structure
3. ✅ Test with different limits (limit=3, 5, 10)
4. ✅ Test with different users (user_2, user_3, etc.)
5. ✅ Monitor response times
6. ✅ Generate API documentation

---

## SUPPORT

**If tests fail:**

1. Check server logs (where you started uvicorn)
2. Try /health endpoint first
3. Verify MongoDB is connected
4. Check environment variables are set
5. See full Postman guide: `docs/POSTMAN_GUIDE.md`

---

**You're ready to test! 🚀**

Just click **Send** on each request and verify responses!
