# Postman Testing Guide - Vitals API & Risk Assessment

## Step 1: Setup Postman

### Download & Install
1. Download Postman from https://www.postman.com/downloads/
2. Install and launch the application
3. Create a free account (or skip)

### Create a New Collection
1. Click **"Collections"** on the left sidebar
2. Click **"+"** icon → **"Create a new collection"**
3. Name it: `Vitals API Testing`
4. Click **"Create"**

---

## Step 2: Set Up Environment Variables

This makes it easier to change base URLs and IDs.

### Create Environment
1. Click the **gear icon** (⚙️) in top right → **"Environments"**
2. Click **"Create"** → Add name: `Local Development`
3. Add these variables:

| Variable | Initial Value | Current Value |
|----------|---------------|---------------|
| `base_url` | http://127.0.0.1:8000 | http://127.0.0.1:8000 |
| `user_id` | user_1 | user_1 |
| `patient_id` | 507f1f77bcf86cd799439011 | 507f1f77bcf86cd799439011 |

4. Click **"Save"**

---

## Step 3: Create Requests

### Request 1: GET - Fetch User Vitals

**Name:** `Get Vitals for User`

**Setup:**
1. Click **"+"** to create new tab
2. Select **GET** method
3. Enter URL:
```
{{base_url}}/vitals/user/{{user_id}}?limit=10
```

4. Click **Send**

**Expected Response (200 OK):**
```json
{
  "status": "success",
  "user_id": "user_1",
  "count": 10,
  "data": [
    {
      "vitals_id": "vitals_1767691338_7555",
      "user_id": "user_1",
      "patient_id": "507f1f77bcf86cd799439011",
      "recorded_at": "2026-01-06T14:52:18",
      "heart_rate": {
        "value": 73,
        "unit": "bpm"
      },
      "blood_pressure": {
        "systolic": 113,
        "diastolic": 75,
        "unit": "mmHg"
      },
      "blood_sugar": {
        "value": 91,
        "unit": "mg/dL"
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
    }
  ]
}
```

5. **Save to Collection:** Click **"Save"** → Select collection `Vitals API Testing`

---

### Request 2: GET - Fetch Patient Vitals

**Name:** `Get Vitals for Patient`

**Setup:**
1. New tab → **GET**
2. URL:
```
{{base_url}}/vitals/patient/{{patient_id}}?limit=5
```

3. Send & Save

---

### Request 3: GET - Get Latest Vitals

**Name:** `Get Latest Vitals`

**Setup:**
1. New tab → **GET**
2. URL:
```
{{base_url}}/vitals/latest/{{user_id}}?limit=5
```

3. Send & Save

---

### Request 4: GET - Get Abnormal Vitals

**Name:** `Get Abnormal Vitals`

**Setup:**
1. New tab → **GET**
2. URL:
```
{{base_url}}/vitals/abnormal/{{patient_id}}
```

3. Send & Save

---

### Request 5: GET - Get Vitals Statistics

**Name:** `Get Vitals Statistics`

**Setup:**
1. New tab → **GET**
2. URL:
```
{{base_url}}/vitals/stats/{{patient_id}}
```

3. Send & Save

**Expected Response:**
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

### Request 6: POST - Risk Assessment from Database ⭐

**Name:** `Assess Risk from Database`

**Setup:**
1. New tab → **POST**
2. URL:
```
{{base_url}}/assess-risk-from-db?user_id={{user_id}}&patient_id={{patient_id}}&limit=5
```

3. Go to **Body** tab
4. Select **"raw"** → **"JSON"** (no body needed, but keep it empty)
5. Send & Save

**Expected Response:**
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
    "alert_generated": true
  }
}
```

---

## Step 4: Testing Workflow

### Complete Test Sequence

**Run these in order to understand the workflow:**

1. **Get Vitals for User**
   - Shows all vitals for user_1
   - Note the `patient_id` from first record
   - Note some `vitals_id` values

2. **Get Vitals Statistics**
   - Shows aggregated data
   - Compare with individual records

3. **Get Abnormal Vitals**
   - Shows only flagged abnormal readings
   - Usually 20-30% of total records

4. **Assess Risk from Database**
   - ⭐ Main test
   - Uses latest vitals to calculate risk
   - Auto-generates alerts if risk > 25%

5. **Get Vitals for Patient**
   - Verify same records retrieved

---

## Step 5: Test with Different Parameters

### Test 1: Different Limits
```
{{base_url}}/vitals/user/{{user_id}}?limit=3    # Get 3 records
{{base_url}}/vitals/user/{{user_id}}?limit=20   # Get 20 records
{{base_url}}/vitals/user/{{user_id}}?limit=100  # Get 100 records (max)
```

### Test 2: Different Users
```
{{base_url}}/vitals/user/user_1
{{base_url}}/vitals/user/user_2
{{base_url}}/vitals/user/user_3
{{base_url}}/vitals/user/user_4
{{base_url}}/vitals/user/user_5
```

### Test 3: Risk Assessment with Different Limits
```
POST {{base_url}}/assess-risk-from-db?user_id=user_1&patient_id={{patient_id}}&limit=3
POST {{base_url}}/assess-risk-from-db?user_id=user_1&patient_id={{patient_id}}&limit=5
POST {{base_url}}/assess-risk-from-db?user_id=user_1&patient_id={{patient_id}}&limit=10
```

---

## Step 6: Assertions & Validation

### Add Tests to Validate Responses

**For GET endpoints:**

1. Click **Tests** tab (next to Body)
2. Add this code:

```javascript
// Check status code
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

// Check response has data
pm.test("Response has data", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property("data");
});

// Check status field
pm.test("Status is success", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.status).to.equal("success");
});

// Check count matches data length
pm.test("Count matches data length", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.count).to.equal(jsonData.data.length);
});
```

3. Click **Send** → Check **Test Results** tab

---

### Add Tests for Risk Assessment

**For POST /assess-risk-from-db:**

```javascript
// Check status
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

// Check assessment exists
pm.test("Assessment data exists", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.assessment).to.exist;
});

// Check risk percentage is valid
pm.test("Risk percentage is 0-100", function () {
    var jsonData = pm.response.json();
    var risk = jsonData.assessment.total_risk_percentage;
    pm.expect(risk).to.be.within(0, 100);
});

// Check risk level is valid
pm.test("Risk level is valid", function () {
    var jsonData = pm.response.json();
    var validLevels = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
    pm.expect(validLevels).to.include(jsonData.assessment.risk_level);
});

// Check vitals were processed
pm.test("Vitals were processed", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.vitals_processed).to.be.greaterThan(0);
});
```

---

## Step 7: Run Collection

### Execute All Tests at Once

1. Click the three dots (**...**) next to your collection
2. Click **"Run collection"**
3. Select all requests
4. Click **"Run Vitals API Testing"**
5. View results in **Collection Runner**

---

## Step 8: Export & Share

### Export Collection
1. Right-click collection → **"Export"**
2. Choose format: **Collection v2.1**
3. Save as `Vitals_API_Collection.json`

### Export Environment
1. Click gear icon → **Environments**
2. Click the three dots → **"Download"**
3. Save as `Local_Development.json`

---

## Troubleshooting

### Problem: 404 Not Found
**Solution:** 
- Check base_url is correct: `http://127.0.0.1:8000`
- Verify patient_id is valid (check first response)
- Ensure endpoint URL is spelled correctly

### Problem: Connection Refused
**Solution:**
- Start the server: `python -m uvicorn src.main:app --host 0.0.0.0 --port 8000`
- Wait 2-3 seconds for startup
- Try `/health` endpoint first

### Problem: Empty Response Data
**Solution:**
- Verify user_id exists (try user_1 through user_5)
- Check database has vitals (run seed scripts first)
- Try with different limit values

### Problem: Variables Not Working
**Solution:**
- Select environment in top-right dropdown
- Use double curly braces: `{{variable_name}}`
- Variables are case-sensitive

---

## Quick Reference: Postman Shortcuts

| Action | Shortcut |
|--------|----------|
| Send Request | Ctrl+Enter |
| Format JSON | Ctrl+Shift+J |
| Duplicate Tab | Cmd+D |
| Save Request | Cmd+S |
| Open Environment | Ctrl+; |
| New Tab | Cmd+T |

---

## Next Steps

After successful testing:

1. **Create a Postman Workspace**
   - Share collection with team
   - Collaborate on API testing

2. **Set Up Pre-request Scripts**
   - Auto-generate test data
   - Setup authentication tokens

3. **Monitor & Logging**
   - Postman Console (View → Show Postman Console)
   - Debug request/response details

4. **Continuous Integration**
   - Run collections via CLI
   - Integrate with CI/CD pipeline

---

## API Documentation in Postman

### Auto-Generated Docs
1. Click collection → **"View more actions"** (...)
2. Click **"View documentation"**
3. Share beautiful API docs with team

---

## Example: Complete Test Scenario

### Scenario: Monitor Patient Health

**Test Flow:**
1. Get latest vitals for patient
2. Check statistics (averages)
3. Run risk assessment
4. If risk > 40%, fetch abnormal vitals
5. Generate report

**In Postman:**
```
1. GET /vitals/latest/user_1?limit=10
   ↓
2. GET /vitals/stats/patient_id
   ↓
3. POST /assess-risk-from-db
   ↓
4. (If risk > 40%) GET /vitals/abnormal/patient_id
   ↓
5. Review all results in collection
```

---

## Performance Testing

### Load Test Multiple Requests

1. Create folder: **"Load Tests"**
2. Duplicate risk assessment request 10 times
3. Run collection with:
   - Delay: 500ms between requests
   - 2 iterations

4. Monitor response times
5. Check for errors or timeouts

---

## Tips & Best Practices

✅ **Do:**
- Use variables for repeated values
- Add tests to validate responses
- Organize requests in folders
- Document expected behaviors
- Save requests to collection

❌ **Don't:**
- Hardcode URLs in requests
- Forget to select environment
- Skip error response testing
- Leave requests unnamed

---

## Support & Resources

- **Postman Docs:** https://learning.postman.com/
- **API Docs:** http://127.0.0.1:8000/docs (when server running)
- **ReDoc:** http://127.0.0.1:8000/redoc
