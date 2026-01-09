# Postman Testing Checklist

## Pre-Testing Setup ✓

### 1. Download & Install Postman
- [ ] Visit https://www.postman.com/downloads/
- [ ] Download for Windows
- [ ] Install and launch
- [ ] Create account (optional)

### 2. Import Collection
- [ ] Open Postman
- [ ] File → Import
- [ ] Browse to: `docs/Vitals_API_Collection.postman_collection.json`
- [ ] Click "Import"
- [ ] Collection appears in left sidebar

### 3. Set Up Environment
- [ ] Click Gear icon (⚙️) top-right
- [ ] Click "Environments"
- [ ] Create New
- [ ] Name: `Local Development`
- [ ] Add variables:
  - `base_url` = `http://127.0.0.1:8000`
  - `user_id` = `user_1`
- [ ] Click Save
- [ ] Select environment from dropdown (top-right)

### 4. Start Server
- [ ] Open Terminal
- [ ] Navigate: `cd c:\karthik\projects\hyderabad_hackathon\MEDTECH\risk_assessment_system`
- [ ] Run: `python -m uvicorn src.main:app --host 0.0.0.0 --port 8000`
- [ ] See: `Uvicorn running on http://0.0.0.0:8000`

### 5. Seed Data (if needed)
- [ ] Open new Terminal
- [ ] Run: `python seed_vitals_data.py`
- [ ] See: `✓ Inserted 50 records`
- [ ] Run: `python seed_alerts_data.py`
- [ ] See: `✓ Inserted X records`

---

## Testing Sequence ✓

### Test 1: Health Check
**Endpoint:** `GET /`
- [ ] Click on "Health Check" in collection
- [ ] Click "Send"
- [ ] Status Code: `200` ✓
- [ ] Response contains: `{"status": "ok"}`
- [ ] Tests tab shows: 1/1 passed ✓

### Test 2: Get Vitals for User
**Endpoint:** `GET /vitals/user/{{user_id}}`
- [ ] Click on "Get Vitals for User"
- [ ] Click "Send"
- [ ] Status Code: `200` ✓
- [ ] Response shows array with 10+ vitals
- [ ] Each vital has: `heart_rate`, `blood_pressure`, `blood_sugar`
- [ ] Tests tab shows:
  - [ ] Status code is 200 ✓
  - [ ] Response has data array ✓
  - [ ] Data length > 0 ✓
  - [ ] First vital has vitals_id ✓
  - [ ] patient_id auto-populated in environment ✓

### Test 3: Get Vitals Statistics
**Endpoint:** `GET /vitals/stats/{{patient_id}}`
- [ ] Click on "Get Vitals Statistics"
- [ ] Verify `{{patient_id}}` is populated
- [ ] Click "Send"
- [ ] Status Code: `200` ✓
- [ ] Response shows:
  - [ ] `total` count (should be > 0)
  - [ ] `abnormal` count
  - [ ] `critical` count
  - [ ] `averages` object with `avg_heart_rate`, `avg_systolic_bp`, `avg_blood_sugar`
- [ ] Tests tab shows:
  - [ ] Status code is 200 ✓
  - [ ] Response has statistics ✓
  - [ ] Total count >= abnormal count ✓
  - [ ] Abnormal count >= critical count ✓

### Test 4: Get Latest Vitals
**Endpoint:** `GET /vitals/latest/{{user_id}}`
- [ ] Click on "Get Latest Vitals"
- [ ] Click "Send"
- [ ] Status Code: `200` ✓
- [ ] Response shows 1-5 most recent vitals
- [ ] Data is sorted by timestamp (newest first)
- [ ] Tests tab shows:
  - [ ] Status code is 200 ✓
  - [ ] Response is array ✓
  - [ ] Array length <= 5 ✓

### Test 5: Get Abnormal Vitals
**Endpoint:** `GET /vitals/abnormal/{{patient_id}}`
- [ ] Click on "Get Abnormal Vitals"
- [ ] Click "Send"
- [ ] Status Code: `200` ✓
- [ ] Response shows vitals with `"abnormal": true`
- [ ] All returned vitals have flag issues
- [ ] Tests tab shows:
  - [ ] Status code is 200 ✓
  - [ ] All vitals have abnormal: true ✓
  - [ ] Response has data array ✓

### Test 6: Risk Assessment (MAIN TEST)
**Endpoint:** `POST /assess-risk-from-db`
- [ ] Click on "Risk Assessment"
- [ ] Verify URL has: `?user_id={{user_id}}&patient_id={{patient_id}}&limit=10`
- [ ] Click "Send"
- [ ] Status Code: `200` ✓
- [ ] Response shows:
  - [ ] `total_risk_percentage` (0-100)
  - [ ] `risk_level` (LOW, MEDIUM, HIGH, CRITICAL)
  - [ ] `risk_breakdown` with current/trends/history scores
  - [ ] `action_recommended` (text recommendation)
  - [ ] `alert_generated` (true/false)
  - [ ] `vitals_processed` count > 0
- [ ] Tests tab shows:
  - [ ] Status code is 200 ✓
  - [ ] Response has assessment ✓
  - [ ] Risk percentage is 0-100 ✓
  - [ ] Risk level is valid ✓
  - [ ] Vitals processed count matches limit ✓

---

## Collection Runner Test ✓

### Run All Tests at Once

1. **Open Collection Runner**
   - [ ] Right-click collection name
   - [ ] Select "Run collection"
   - [ ] Window opens with all requests listed

2. **Configure Runner**
   - [ ] Select environment: `Local Development`
   - [ ] Set Iterations: `1`
   - [ ] Keep Delay: `100ms`

3. **Run Tests**
   - [ ] Click "Run Vitals API Collection"
   - [ ] Wait for completion (~5-10 seconds)

4. **Verify Results**
   - [ ] All 6 requests show green checkmarks ✓
   - [ ] Summary shows: `6/6 passed`
   - [ ] No failures or errors
   - [ ] Response times displayed (should be <500ms each)

---

## Advanced Testing

### Test Different Users
- [ ] Change environment variable: `user_id` = `user_2`
- [ ] Re-run tests
- [ ] Should return different vitals

### Test Error Cases
- [ ] Send request with invalid patient_id: `invalid_id`
- [ ] Should get 404 or validation error
- [ ] Error message is helpful

### Test Different Risk Levels
- [ ] Run risk assessment with `limit=5`
- [ ] Run with `limit=20`
- [ ] Compare risk scores
- [ ] Verify limit parameter affects results

### Performance Testing
- [ ] Send 10 rapid requests
- [ ] All should succeed
- [ ] Response times should be consistent
- [ ] No timeouts

---

## Success Criteria ✓

### Minimum Requirements (PASS)
- [x] All 6 requests return HTTP 200
- [x] Response JSON is valid
- [x] No connection errors
- [x] Collection Runner shows 6/6 passed

### Expected Results (EXCELLENT)
- [x] Risk assessment returns valid risk percentage (0-100)
- [x] All GET endpoints return data from seeded database
- [x] Tests validate response structure automatically
- [x] Variables auto-populate (patient_id from user vitals)
- [x] No manual URL editing needed

### Known Behavior
- First request (Get Vitals) may be 1-2s slower
- Subsequent requests should be <500ms
- Risk assessment changes based on limit parameter
- Seeded data is consistent across test runs

---

## Troubleshooting ✓

### Issue: "Cannot connect to 127.0.0.1:8000"
**Solution:**
```powershell
# Make sure server is running
cd c:\karthik\projects\hyderabad_hackathon\MEDTECH\risk_assessment_system
python -m uvicorn src.main:app --host 0.0.0.0 --port 8000
```

### Issue: "patient_id is null/empty"
**Solution:**
- Run "Get Vitals for User" first
- This test auto-populates patient_id in environment
- Then run other tests

### Issue: "No data returned / Empty arrays"
**Solution:**
```powershell
# Reseed the database
python seed_vitals_data.py
python seed_alerts_data.py
```

### Issue: "Tests showing as failed (red X)"
**Solution:**
1. Check Response tab for actual data
2. Compare with expected format in POSTMAN_GUIDE.md
3. Check server logs for errors
4. Run "python run.py" to verify database connection

### Issue: "Invalid JSON response"
**Solution:**
- Check server logs for error messages
- Verify all required fields in request
- Restart server: `Ctrl+C` then re-run uvicorn command

---

## Quick Reference

| Endpoint | Method | Returns | Test Time |
|----------|--------|---------|-----------|
| /vitals/user/{user_id} | GET | 10 vitals | ~200ms |
| /vitals/patient/{patient_id} | GET | 5 vitals | ~200ms |
| /vitals/latest/{user_id} | GET | 1-5 vitals | ~150ms |
| /vitals/abnormal/{patient_id} | GET | abnormal only | ~200ms |
| /vitals/stats/{patient_id} | GET | statistics | ~150ms |
| /assess-risk-from-db | POST | risk score | ~300ms |

**Total Collection Runtime:** ~1-2 seconds

---

## Documentation Files

- **POSTMAN_GUIDE.md** - Full step-by-step setup guide
- **POSTMAN_QUICKSTART.md** - 5-minute quick start
- **Vitals_API_Collection.postman_collection.json** - Import this
- **API_GUIDE.md** - Technical API reference
- **VITALS_API_REFERENCE.md** - Detailed endpoint docs

---

## Success Message

When all tests pass, you should see:

```
✅ Health Check - 1/1 tests passed
✅ Get Vitals for User - 5/5 tests passed
✅ Get Vitals Statistics - 4/4 tests passed
✅ Get Latest Vitals - 3/3 tests passed
✅ Get Abnormal Vitals - 3/3 tests passed
✅ Risk Assessment - 5/5 tests passed

Total: 21/21 assertions passed
Collection time: 1.2 seconds
Status: ALL GREEN ✓
```

---

## Next Steps

After all tests pass:

1. **Document Results**
   - [ ] Take screenshot of collection runner showing all green
   - [ ] Save response examples

2. **Frontend Integration**
   - [ ] Review API response formats
   - [ ] Prepare frontend requests

3. **Load Testing**
   - [ ] Test with multiple concurrent users
   - [ ] Verify response times at scale

4. **Production Deployment**
   - [ ] Deploy to cloud server
   - [ ] Update base_url in environment
   - [ ] Re-run collection tests

---

**Last Updated:** Message 8
**Status:** ✅ Complete and Ready to Test
**Next Action:** Import collection and follow Step 1 above
