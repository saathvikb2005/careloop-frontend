# Postman Setup Visual Guide

## 🎯 Overview
This system has 6 endpoints that fetch vitals from MongoDB and calculate patient risk scores. Postman will help you test all of them visually.

---

## ⬇️ STEP 1: Download & Install Postman

```
1. Go to https://www.postman.com/downloads/
2. Click "Download for Windows"
3. Run installer
4. Launch Postman
5. Create account (optional, can skip)
```

**Screenshot Reference:**
```
┌─────────────────────────────────┐
│   Postman Login / Signup        │
├─────────────────────────────────┤
│                                 │
│  [Create Account] [Sign In]     │
│                                 │
│  OR                             │
│  [Skip for now] ────────────    │
│                                 │
└─────────────────────────────────┘
```

---

## 📥 STEP 2: Import Collection

### 2a. Access Import
```
Postman Menu:
    ┌─ File
    │  ├─ New
    │  ├─ Open
    │  ├─ Import ◄─── CLICK HERE
    │  ├─ Save
    │  └─ Exit
```

### 2b. Select File
```
Import Dialog:
    ┌─────────────────────────────────────────────┐
    │ Upload Files  │ Folder  │ Link  │ Raw text  │
    │                                             │
    │ [Choose Files]                              │
    │                                             │
    │ Select:                                     │
    │ docs/Vitals_API_Collection.postman_collection.json
    │                                             │
    │ [Import]  [Cancel]                          │
    └─────────────────────────────────────────────┘
```

### 2c. Verify Import
```
Left Sidebar After Import:
    ┌─────────────────────────┐
    │ Collections             │
    │ ├─ Vitals API ▼         │
    │ │  ├─ Get Vitals        │
    │ │  ├─ Get Statistics    │
    │ │  ├─ Get Latest        │
    │ │  ├─ Get Abnormal      │
    │ │  ├─ Get User Vitals   │
    │ │  └─ Risk Assessment   │
    │ │                       │
    │ └─ (ready to test)      │
    └─────────────────────────┘
```

---

## ⚙️ STEP 3: Create Environment

### 3a. Open Environment Manager
```
Top Right Corner:
    ┌──────────────────────────────┐
    │ [⚙️ Gear Icon] ◄─── CLICK    │
    │                              │
    │ Settings dropdown:           │
    │ ├─ Environments             │
    │ ├─ Cookies                  │
    │ └─ Shortcuts                │
    └──────────────────────────────┘

OR Quick Method:
    Environments icon (left sidebar)
```

### 3b. Create New Environment
```
Environments Tab:
    ┌─────────────────────────────┐
    │ My Environments             │
    │                             │
    │ [+ Create New] button       │
    │                             │
    │ Name it: Local Development  │
    └─────────────────────────────┘
```

### 3c. Add Variables
```
Environment Settings:
    ┌─────────────────────────────────┐
    │ Name: Local Development         │
    │                                 │
    │ Variables:                      │
    │ ┌───────────────────────────┐   │
    │ │ Variable  │ Initial │ Curr│   │
    │ ├───────────────────────────┤   │
    │ │base_url   │http://127.0.0.1│   │
    │ │           │:8000           │   │
    │ ├───────────────────────────┤   │
    │ │user_id    │user_1          │   │
    │ ├───────────────────────────┤   │
    │ │patient_id │(auto-populate) │   │
    │ └───────────────────────────┘   │
    │                                 │
    │ [Save]                          │
    └─────────────────────────────────┘
```

### 3d. Select Environment
```
Top Right Dropdown (IMPORTANT!):
    ┌─────────────────────────────────┐
    │ Environment: [Local Development ▼] │
    │              ↑                      │
    │        MUST BE SELECTED!            │
    └─────────────────────────────────┘
```

---

## 🖥️ STEP 4: Start Server

### 4a. Open Terminal/PowerShell
```
Windows:
    • Right-click desktop
    • Select "Open PowerShell here" 
    
    OR
    
    • Press Windows Key + R
    • Type: powershell
    • Press Enter
```

### 4b. Navigate to Project
```
PowerShell:
    cd 'c:\karthik\projects\hyderabad_hackathon\MEDTECH\risk_assessment_system'
    
    ✓ You should now be at: 
      PS C:\karthik\projects\hyderabad_hackathon\MEDTECH\risk_assessment_system>
```

### 4c. Start Server
```
PowerShell:
    python -m uvicorn src.main:app --host 0.0.0.0 --port 8000
    
    ✓ Output should show:
    
    Uvicorn running on http://0.0.0.0:8000
    Application startup complete
    
    ✓ Leave this terminal open!
    ✓ Server will keep running
```

**Terminal Window Should Show:**
```
┌─────────────────────────────────────────┐
│ PS C:\...\risk_assessment_system>      │
│ python -m uvicorn src.main:app...      │
│                                         │
│ INFO:     Uvicorn running on           │
│           http://0.0.0.0:8000          │
│ INFO:     Application startup          │
│           complete                     │
│                                         │
│ ✓ [Ready for requests]                 │
└─────────────────────────────────────────┘
```

---

## 🚀 STEP 5: Test First Endpoint

### 5a. Select Request in Postman
```
Left Sidebar:
    Vitals API
    ├─ Get Vitals for User ◄─── CLICK
    │  (should highlight)
    ├─ Get Statistics
    └─ ...

Main Panel Opens:
    ┌─────────────────────────────────┐
    │ GET /vitals/user/{{user_id}}    │
    │                                 │
    │ [Send] button (blue, top right) │
    └─────────────────────────────────┘
```

### 5b. Click Send
```
Postman Main Area:
    
    Top:  [Send] button
    
    After Click:
    
    Bottom shows Response:
    
    ┌─────────────────────────────────┐
    │ Status: 200 OK                  │
    │ Time: 245 ms                    │
    │ Size: 4.2 KB                    │
    │                                 │
    │ [Body] [Tests] [Headers] etc    │
    │                                 │
    │ {                               │
    │   "status": "success",          │
    │   "user_id": "user_1",          │
    │   "count": 10,                  │
    │   "data": [                     │
    │     {...vitals...}              │
    │   ]                             │
    │ }                               │
    └─────────────────────────────────┘
```

### 5c. Verify Tests
```
Click [Tests] Tab:
    
    ┌─────────────────────────────────┐
    │ Test Results:                   │
    │ ✓ Status code is 200            │
    │ ✓ Response has data array       │
    │ ✓ Data length > 0               │
    │ ✓ First vital has vitals_id     │
    │ ✓ patient_id auto-populated     │
    │                                 │
    │ 5/5 passed ✓                    │
    └─────────────────────────────────┘
```

---

## 📋 STEP 6: Run All Requests

### 6a. Access Collection Runner
```
Left Sidebar (Collections):
    
    Right-click "Vitals API"
    
    Context Menu:
    ├─ View in web
    ├─ Edit
    ├─ Duplicate
    ├─ Run collection ◄─── CLICK
    ├─ Add to folder
    └─ Delete
```

### 6b. Configure & Run
```
Collection Runner Window:
    
    ┌─────────────────────────────────┐
    │ Vitals API Collection Runner    │
    │                                 │
    │ Environment:                    │
    │ [Local Development ▼]           │
    │                                 │
    │ Iterations: 1                   │
    │ Delay: 100 ms                   │
    │                                 │
    │ [Run Vitals API Collection]     │
    │        (blue button)            │
    └─────────────────────────────────┘
```

### 6c. Results Display
```
After Running (5-10 seconds):
    
    ┌──────────────────────────────────┐
    │ Vitals API                       │
    │                                  │
    │ ✓ Get Vitals for User      200   │
    │   1 passed, 0 failed            │
    │                                  │
    │ ✓ Get Latest Vitals        200   │
    │   1 passed, 0 failed            │
    │                                  │
    │ ✓ Get Statistics           200   │
    │   1 passed, 0 failed            │
    │                                  │
    │ ✓ Get Abnormal Vitals      200   │
    │   1 passed, 0 failed            │
    │                                  │
    │ ✓ Get User Vitals          200   │
    │   1 passed, 0 failed            │
    │                                  │
    │ ✓ Risk Assessment          200   │
    │   1 passed, 0 failed            │
    │                                  │
    │ ════════════════════════════════ │
    │ Total:   6 passed / 0 failed    │
    │ Status:  ALL GREEN ✓            │
    └──────────────────────────────────┘
```

---

## 🎯 Expected Results for Each Test

### 1️⃣ Get Vitals for User
```
GET /vitals/user/user_1

Response (200 OK):
{
  "status": "success",
  "user_id": "user_1",
  "count": 10,
  "data": [
    {
      "vitals_id": "vitals_123_456",
      "heart_rate": {
        "value": 73,
        "unit": "bpm"
      },
      "blood_pressure": {
        "systolic": 113,
        "diastolic": 75
      },
      "blood_sugar": {
        "value": 91
      },
      "temperature": {
        "value": 36.8
      },
      "oxygen_saturation": {
        "value": 97
      },
      "flags": {
        "abnormal": false,
        "critical": false
      }
    },
    ... (9 more vitals)
  ]
}

Status: 200 ✓
```

### 2️⃣ Get Vitals Statistics
```
GET /vitals/stats/{patient_id}

Response (200 OK):
{
  "status": "success",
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
      "avg_respiratory_rate": 18,
      "avg_oxygen_saturation": 96.5
    }
  }
}

Status: 200 ✓
```

### 3️⃣ Risk Assessment (MAIN TEST)
```
POST /assess-risk-from-db?user_id=user_1&patient_id=...&limit=10

Response (200 OK):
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
    "alert_details": {
      "alert_id": "alert_xyz_123",
      "type": "HIGH_HR",
      "severity": "MEDIUM",
      "status": "ACTIVE"
    }
  }
}

Status: 200 ✓
```

---

## ✅ Success Checklist

After completing all steps:

- [ ] Postman is installed and open
- [ ] Collection "Vitals API" appears in left sidebar
- [ ] Environment "Local Development" is created
- [ ] Environment is SELECTED (dropdown shows name)
- [ ] Server is running (terminal shows "Uvicorn running")
- [ ] First request returns 200 OK with vitals data
- [ ] All 6 tests show green checkmarks ✓
- [ ] Collection Runner shows "6 passed / 0 failed"
- [ ] Responses contain valid JSON

**If all checkmarks are checked: ✅ SUCCESS! System is working!**

---

## 🔧 Troubleshooting

### Problem: "Cannot connect to http://127.0.0.1:8000"
```
Solution:
1. Check if server is running (terminal window)
2. If not, start it:
   python -m uvicorn src.main:app --host 0.0.0.0 --port 8000
3. Wait for "Application startup complete"
4. Try request again
```

### Problem: "Status shows 500 error"
```
Solution:
1. Check server terminal for error message
2. Common causes:
   - Database not connected: Run "python run.py" to test
   - Missing seeded data: Run "python seed_vitals_data.py"
   - Invalid patient_id: First run "Get Vitals for User"
3. Fix error and retry
```

### Problem: "patient_id is empty/null"
```
Solution:
1. IMPORTANT: Run requests in ORDER:
   1. Get Vitals for User (populates patient_id)
   2. Get Statistics (uses patient_id)
   3. Get Abnormal (uses patient_id)
   4. Risk Assessment (uses both)
2. This auto-population is built into tests
```

### Problem: "No response / Request times out"
```
Solution:
1. Is environment selected?
   - Check dropdown (top right) shows "Local Development"
2. Is base_url correct?
   - Should be: http://127.0.0.1:8000
3. Is server still running?
   - Check terminal, restart if needed
4. Wait 5 seconds and retry
```

---

## 📱 What You're Testing

Your testing flow validates:

```
┌─────────────────────────────────────┐
│  1. Get Vitals from Database        │
│     └─> Fetches 10 recent readings  │
├─────────────────────────────────────┤
│  2. Auto-Extract Patient ID         │
│     └─> Used for next requests      │
├─────────────────────────────────────┤
│  3. Calculate Statistics            │
│     └─> Aggregations on database    │
├─────────────────────────────────────┤
│  4. Filter Abnormal Readings        │
│     └─> Only critical values        │
├─────────────────────────────────────┤
│  5. Perform Risk Assessment         │
│     └─> 5-stage pipeline            │
│     └─> Returns risk 0-100%         │
│     └─> Generates alerts auto       │
└─────────────────────────────────────┘
```

---

## 🎓 Learning Path

**Beginner:** Follow STEP 1-5 above

**Intermediate:** Try changing variables:
- [ ] Set user_id = user_2, user_3, user_4, user_5
- [ ] See different data for each patient
- [ ] Compare risk levels

**Advanced:** See POSTMAN_GUIDE.md for:
- [ ] Custom test scripts
- [ ] Performance testing
- [ ] Error case testing
- [ ] Exporting results

---

## 📞 Quick Support

**Question:** How do I know if the server is working?
**Answer:** Green "200 OK" status in response tab

**Question:** Can I run tests without Postman?
**Answer:** Yes, use curl or Python requests, but Postman is easier

**Question:** Why does patient_id sometimes show as undefined?
**Answer:** Run "Get Vitals for User" first - it populates it

**Question:** Can I test from production?
**Answer:** Change base_url in environment to production server URL

---

**Ready?** Follow STEP 1 above and you'll be testing in 10 minutes! 🚀
