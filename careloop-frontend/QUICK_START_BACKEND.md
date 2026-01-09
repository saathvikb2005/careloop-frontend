# Backend Integration Quick Start

## What Was Done

Your CareLoop frontend is now **backend-ready**! Here's what was completed:

### ✅ Created Files
1. **`src/services/apiService.js`** - Complete API service with 78 endpoints
2. **`.env.example`** - Environment configuration template
3. **`API_DOCUMENTATION.md`** - Full API specification (500+ lines)
4. **`BACKEND_INTEGRATION.md`** - Detailed integration guide (400+ lines)
5. **`BACKEND_INTEGRATION_SUMMARY.md`** - Summary of all changes
6. **`BACKEND_INTEGRATION_CHECKLIST.md`** - Task tracking

### ✅ Modified Files
1. **`src/context/HealthDataContext.jsx`** - All methods now async with API integration

## How to Use

### Option 1: Development Without Backend (Mock Mode)

```bash
# Copy environment template
cp .env.example .env

# Enable mock mode
echo "VITE_USE_MOCK_API=true" > .env

# Start development server
npm run dev
```

App will work exactly as before using localStorage only.

### Option 2: Development With Backend (API Mode)

```bash
# Set API mode
echo "VITE_API_URL=http://localhost:8000/api" > .env
echo "VITE_USE_MOCK_API=false" >> .env

# Start backend (in separate terminal)
cd ../fitbit_backend
python main.py

# Start frontend
npm run dev
```

App will sync all data with backend API.

## Quick Examples

### Using API Service Directly

```javascript
import apiService from '../services/apiService';

// Submit vitals
const result = await apiService.vitals.submit({
  patientId: 'patient_001',
  heartRate: 75,
  bloodPressure: { systolic: 120, diastolic: 80 }
});

// Get alerts
const alerts = await apiService.alerts.getForPatient('patient_001');

// Create alert
await apiService.alerts.create({
  patientId: 'patient_001',
  type: 'warning',
  message: 'High blood pressure'
});
```

### Using Context API (Recommended)

```javascript
import { useHealthData } from '../context/HealthDataContext';

function MyComponent() {
  const {
    currentVitals,
    loading,
    error,
    updateVitals,
    addAlert
  } = useHealthData();

  const handleSubmit = async () => {
    await updateVitals({ heartRate: 75, bloodPressure: { systolic: 120, diastolic: 80 } });
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return <div>...</div>;
}
```

## What You Need to Do Next

### For Frontend Developers

1. **Update Components to Handle Async**
   ```javascript
   // Before
   const handleSubmit = () => {
     addMedication(medication);
   };

   // After
   const handleSubmit = async () => {
     await addMedication(medication);
   };
   ```

2. **Add Loading Indicators**
   ```javascript
   const { loading } = useHealthData();
   if (loading) return <LoadingSpinner />;
   ```

3. **Display Error Messages**
   ```javascript
   const { error } = useHealthData();
   if (error) return <ErrorAlert message={error} />;
   ```

4. **Create Authentication Pages**
   - Create `src/pages/Login.jsx`
   - Create `src/pages/Register.jsx`
   - Use `apiService.auth.login()` and `apiService.auth.register()`

### For Backend Developers

1. **Read API Documentation**
   - Open `API_DOCUMENTATION.md`
   - Implement all 78 endpoints as specified
   - Match request/response schemas exactly

2. **Start With Authentication**
   ```python
   # Example FastAPI endpoints
   @app.post("/api/auth/login")
   async def login(credentials: LoginRequest):
       # Verify credentials
       # Generate JWT token
       return {"token": token, "user": user}

   @app.post("/api/auth/register")
   async def register(user_data: RegisterRequest):
       # Create user
       # Generate JWT token
       return {"token": token, "user": user}
   ```

3. **Then Implement Vitals**
   ```python
   @app.post("/api/vitals")
   async def submit_vitals(vitals: VitalsRequest):
       # Save to database
       return {"id": id, "vitals": vitals}

   @app.get("/api/vitals/latest/{patient_id}")
   async def get_latest_vitals(patient_id: str):
       # Query database
       return vitals
   ```

## Important Notes

### ⚠️ Breaking Changes
All context methods are now **async**. Update your components:

```javascript
// OLD - Won't work anymore
addMedication(medication);

// NEW - Required
await addMedication(medication);
```

### ✅ Backwards Compatible
- App still works without backend (mock mode)
- LocalStorage used as fallback
- Existing features continue to work
- No data loss

### 🔄 How Fallback Works
```javascript
try {
  // Try backend API
  await apiService.vitals.submit(data);
} catch (error) {
  // Falls back to localStorage
  console.error('API error, using localStorage');
}
// App continues working!
```

## Testing Checklist

### Test Mock Mode
```bash
echo "VITE_USE_MOCK_API=true" > .env
npm run dev
```
- [ ] Can submit vitals
- [ ] Can view vitals history
- [ ] Can create alerts
- [ ] Can manage caregivers
- [ ] Can add medications
- [ ] All features work

### Test API Mode
```bash
echo "VITE_USE_MOCK_API=false" > .env
npm run dev
```
- [ ] Backend is running
- [ ] Can login (once implemented)
- [ ] API calls succeed
- [ ] Errors handled gracefully
- [ ] Falls back to localStorage on error

## Common Issues

### Issue: "Failed to fetch"
**Solution**: Backend not running or wrong URL
```bash
# Check backend is running
curl http://localhost:8000/api/vitals/latest/patient_001

# Update .env with correct URL
VITE_API_URL=http://localhost:8000/api
```

### Issue: "401 Unauthorized"
**Solution**: Not logged in or token expired
```javascript
// Check token exists
const token = apiService.getAuthToken();
if (!token) {
  // Redirect to login
}
```

### Issue: Components not updating
**Solution**: Forgot to use `await`
```javascript
// Wrong
const handleSubmit = () => {
  addMedication(medication); // Missing await!
};

// Correct
const handleSubmit = async () => {
  await addMedication(medication);
};
```

## File Structure Overview

```
careloop-frontend/
├── .env                           # Your local configuration
├── .env.example                   # Template
├── API_DOCUMENTATION.md            # 📖 API reference (read this!)
├── BACKEND_INTEGRATION.md          # 📖 Integration guide
├── BACKEND_INTEGRATION_SUMMARY.md  # 📋 Summary of changes
├── BACKEND_INTEGRATION_CHECKLIST.md # ✅ Task list
├── QUICK_START_BACKEND.md          # 🚀 This file
├── src/
│   ├── services/
│   │   └── apiService.js          # ⭐ All API calls (78 endpoints)
│   └── context/
│       └── HealthDataContext.jsx  # ⭐ Updated with async (read this!)
```

## Need Help?

### Read These First
1. **`BACKEND_INTEGRATION.md`** - How to use the API service (100+ examples)
2. **`API_DOCUMENTATION.md`** - What endpoints exist and how they work
3. **`BACKEND_INTEGRATION_SUMMARY.md`** - What changed and why

### Check These Files
- **`src/services/apiService.js`** - See all available API methods
- **`src/context/HealthDataContext.jsx`** - See how context uses API

### Debug Steps
1. Check `.env` file exists and has correct values
2. Check backend is running: `curl http://localhost:8000`
3. Check browser console for errors
4. Check network tab in DevTools
5. Try mock mode: `VITE_USE_MOCK_API=true`

## Environment Variables Reference

```env
# Backend API URL (required)
VITE_API_URL=http://localhost:8000/api

# Use mock mode (true = localStorage only, false = use backend)
VITE_USE_MOCK_API=false

# Optional features
VITE_ENABLE_FITBIT=true
VITE_ENABLE_DEVICE_INTEGRATION=true
VITE_ENABLE_EMERGENCY_MODE=true
VITE_ENABLE_REAL_TIME_ALERTS=true

# WebSocket for real-time updates
VITE_WS_URL=ws://localhost:8000/ws

# Session timeout (minutes)
VITE_SESSION_TIMEOUT=30
```

## Next Steps Priority

### HIGH Priority (Do First)
1. Test that mock mode works
2. Create Login and Register pages
3. Implement authentication flow
4. Test basic API calls (vitals, alerts)

### MEDIUM Priority
1. Update all components to handle async
2. Add loading spinners
3. Add error messages
4. Implement protected routes

### LOW Priority
1. WebSocket integration
2. Push notifications
3. Advanced error handling
4. Offline mode

## Success Criteria

You'll know it's working when:
- ✅ Mock mode works (no backend needed)
- ✅ API mode works (syncs with backend)
- ✅ Errors are handled gracefully
- ✅ Loading states show/hide correctly
- ✅ Data persists across page refreshes
- ✅ Fallback to localStorage works when backend is down

## Resources

- **API Documentation**: `API_DOCUMENTATION.md` (500+ lines)
- **Integration Guide**: `BACKEND_INTEGRATION.md` (400+ lines)
- **Change Summary**: `BACKEND_INTEGRATION_SUMMARY.md`
- **Task Checklist**: `BACKEND_INTEGRATION_CHECKLIST.md`

## Questions?

Common questions answered in `BACKEND_INTEGRATION.md`:
- How do I make API calls?
- How do I handle errors?
- How do I show loading states?
- How does authentication work?
- How do I test without backend?
- What if backend is down?

---

**TL;DR**: Everything is ready! Just set `VITE_USE_MOCK_API=true` in `.env` to test without backend, or `false` to use backend. Read `BACKEND_INTEGRATION.md` for examples.
