# Backend Integration Guide

This document explains how the CareLoop frontend is integrated with the backend API and how to use the API service layer.

## Overview

The frontend now supports **dual-mode operation**:
1. **Backend API Mode** (default) - All operations sync with backend server
2. **Mock Mode** - Uses localStorage only (for development without backend)

## Architecture

```
Components/Pages
    ↓
HealthDataContext (State Management)
    ↓
API Service Layer (apiService.js)
    ↓
Backend REST API (FastAPI on localhost:8000)
```

## Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:8000/api
VITE_USE_MOCK_API=false
```

**Configuration Options:**
- `VITE_API_URL`: Backend API base URL
- `VITE_USE_MOCK_API`: Set to `true` to use localStorage-only mode (no backend calls)

### Toggle Between Modes

```javascript
// .env file
VITE_USE_MOCK_API=false  // Use real backend API
VITE_USE_MOCK_API=true   // Use mock localStorage mode
```

## API Service Usage

### Import the Service

```javascript
import apiService from '../services/apiService';
```

### Authentication

```javascript
// Login
const { token, user } = await apiService.auth.login('user@example.com', 'password');

// Register
const { token, user } = await apiService.auth.register({
  email: 'newuser@example.com',
  password: 'securePassword123',
  name: 'John Doe',
  role: 'patient'
});

// Logout
await apiService.auth.logout();

// Check auth status
const status = await apiService.auth.checkStatus();
```

### Vitals Management

```javascript
// Submit new vitals
await apiService.vitals.submit({
  patientId: 'patient_001',
  heartRate: 75,
  bloodPressure: { systolic: 120, diastolic: 80 },
  oxygenSaturation: 98,
  temperature: 98.6,
  timestamp: new Date().toISOString()
});

// Get latest vitals
const vitals = await apiService.vitals.getLatest('patient_001');

// Get vitals history
const history = await apiService.vitals.getHistory('patient_001', {
  startDate: '2024-01-01',
  endDate: '2024-01-31',
  limit: 100
});

// Get statistics
const stats = await apiService.vitals.getStats('patient_001', '7days');
```

### Alerts Management

```javascript
// Create alert
await apiService.alerts.create({
  patientId: 'patient_001',
  type: 'critical',
  message: 'High blood pressure detected',
  severity: 'high',
  vitalType: 'bloodPressure',
  value: { systolic: 180, diastolic: 120 }
});

// Get alerts
const alerts = await apiService.alerts.getForPatient('patient_001', {
  status: 'pending',
  severity: 'high',
  limit: 50
});

// Acknowledge alert
await apiService.alerts.acknowledge('alert_123', 'caregiver_001', 'Will check on patient');

// Resolve alert
await apiService.alerts.resolve('alert_123', 'doctor_001', 'Medication adjusted', false);
```

### Patient Profile

```javascript
// Get patient profile
const profile = await apiService.patient.getProfile('patient_001');

// Update profile
await apiService.patient.updateProfile('patient_001', {
  phoneNumber: '+1234567890',
  address: '123 Main St, City, State 12345'
});

// Manage caregivers
const caregivers = await apiService.patient.getCaregivers('patient_001');
await apiService.patient.addCaregiver('patient_001', {
  name: 'Jane Doe',
  relationship: 'daughter',
  phoneNumber: '+1234567890',
  email: 'jane@example.com'
});
```

### Medical History

```javascript
// Get complete medical history
const history = await apiService.medicalHistory.get('patient_001');

// Add condition
await apiService.medicalHistory.addCondition('patient_001', {
  name: 'Hypertension',
  diagnosedDate: '2020-01-15',
  status: 'active',
  severity: 'moderate'
});

// Add medication
await apiService.medicalHistory.addMedication('patient_001', {
  name: 'Lisinopril',
  dosage: '10mg',
  frequency: 'once daily',
  prescribedDate: '2020-01-15',
  status: 'active'
});

// Log medication intake
await apiService.medicalHistory.logMedicationIntake(
  'patient_001',
  'med_123',
  new Date().toISOString(),
  'morning'
);

// Get adherence stats
const adherence = await apiService.medicalHistory.getMedicationAdherence(
  'patient_001',
  'med_123',
  '30days'
);
```

### Emergency Services

```javascript
// Trigger emergency
await apiService.emergency.trigger({
  patientId: 'patient_001',
  type: 'medical',
  severity: 'critical',
  location: { latitude: 40.7128, longitude: -74.0060 },
  description: 'Patient unconscious'
});

// Dispatch ambulance
await apiService.emergency.dispatchAmbulance({
  patientId: 'patient_001',
  location: { latitude: 40.7128, longitude: -74.0060 },
  priority: 'critical',
  notes: 'Heart attack suspected'
});

// Search nearby hospitals
const hospitals = await apiService.emergency.searchHospitals(
  40.7128,
  -74.0060,
  'emergency',
  10000
);

// Get emergency profile (for QR code)
const profile = await apiService.emergency.getProfile('patient_001');

// Generate QR code token
const qrData = await apiService.emergency.generateQRCode('patient_001');
```

### Notifications

```javascript
// Send notification
await apiService.notifications.send({
  recipientId: 'caregiver_001',
  type: 'alert',
  title: 'High Blood Pressure Alert',
  message: 'Patient BP: 180/120',
  priority: 'high'
});

// Send SMS
await apiService.notifications.sendSMS(
  '+1234567890',
  'Emergency: Check patient immediately',
  'critical'
);

// Make emergency call
await apiService.notifications.makeCall(
  '+1234567890',
  'Emergency alert for patient',
  'patient_001',
  'critical'
);
```

## Using Context API (Recommended)

The `HealthDataContext` provides a simpler interface and handles API integration automatically:

```javascript
import { useHealthData } from '../context/HealthDataContext';

function MyComponent() {
  const {
    currentVitals,
    alerts,
    patientInfo,
    loading,
    error,
    updateVitals,
    addAlert,
    addMedication
  } = useHealthData();

  // Submit vitals (automatically syncs with backend)
  const handleSubmitVitals = async () => {
    await updateVitals({
      heartRate: 75,
      bloodPressure: { systolic: 120, diastolic: 80 },
      oxygenSaturation: 98
    });
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h1>Current Vitals</h1>
      <pre>{JSON.stringify(currentVitals, null, 2)}</pre>
    </div>
  );
}
```

## Error Handling

The API service includes comprehensive error handling:

```javascript
try {
  const vitals = await apiService.vitals.getLatest('patient_001');
} catch (error) {
  console.error('Error:', error);
  // Error object structure:
  // {
  //   status: 404,
  //   message: 'Patient not found',
  //   code: 'PATIENT_NOT_FOUND',
  //   details: { ... }
  // }
}
```

### Common Error Codes

- `NETWORK_ERROR` - Could not connect to server
- `AUTH_REQUIRED` - Authentication token missing or expired
- `INVALID_REQUEST` - Request validation failed
- `NOT_FOUND` - Resource not found
- `PERMISSION_DENIED` - Insufficient permissions
- `RATE_LIMIT_EXCEEDED` - Too many requests

## Fallback Behavior

All context methods follow this pattern:

1. **Try API call** - Attempt to sync with backend
2. **Fallback to localStorage** - If API fails, continue with local storage
3. **Log error** - Console error for debugging
4. **Update state** - Always update local state regardless of API status

This ensures the app continues working even when:
- Backend is down
- Network connection is lost
- API returns errors

## Loading States

All async operations set loading states:

```javascript
const { loading, error } = useHealthData();

// Show loading spinner
if (loading) return <LoadingSpinner />;

// Show error message
if (error) return <ErrorAlert message={error} />;
```

## Authentication Flow

1. **User logs in** → Token stored in localStorage
2. **All API calls** → Automatically include Bearer token
3. **Token expires** → Return 401, redirect to login
4. **User logs out** → Token removed from localStorage

```javascript
// Check if user is authenticated
const token = apiService.getAuthToken();
if (!token) {
  // Redirect to login
}
```

## Development vs Production

### Development (with backend)
```env
VITE_API_URL=http://localhost:8000/api
VITE_USE_MOCK_API=false
```

### Development (without backend)
```env
VITE_USE_MOCK_API=true
```

### Production
```env
VITE_API_URL=https://api.careloop.com/api
VITE_USE_MOCK_API=false
```

## Testing

### Test with Mock API
```bash
# Set mock mode
echo "VITE_USE_MOCK_API=true" > .env
npm run dev
```

### Test with Real Backend
```bash
# Start backend server
cd ../fitbit_backend
python main.py

# Start frontend
cd ../careloop-frontend
echo "VITE_USE_MOCK_API=false" > .env
npm run dev
```

## API Endpoints Reference

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for complete API endpoint documentation including:
- Request/response schemas
- Authentication requirements
- Error codes
- Rate limits
- Example requests

## Migration Checklist

- [x] API service layer created (`apiService.js`)
- [x] Environment configuration (`.env.example`)
- [x] HealthDataContext updated with API integration
- [x] Loading and error states added
- [x] Fallback to localStorage for resilience
- [x] All CRUD operations support async/await
- [ ] Authentication system implementation (login/register pages)
- [ ] Token refresh mechanism
- [ ] WebSocket integration for real-time alerts
- [ ] Error boundary components
- [ ] Retry logic for failed requests
- [ ] Offline mode detection

## Next Steps

1. **Implement Authentication Pages**
   - Create Login.jsx and Register.jsx
   - Add protected routes
   - Implement token refresh

2. **Add Loading Components**
   - Create LoadingSpinner component
   - Add skeleton screens
   - Show progress indicators

3. **Enhance Error Handling**
   - Create ErrorBoundary component
   - Add toast notifications
   - Implement retry logic

4. **Real-time Features**
   - WebSocket connection for alerts
   - Live vitals monitoring
   - Push notifications

5. **Backend Development**
   - Implement all documented endpoints
   - Add database persistence
   - Set up authentication middleware

## Support

For API issues or questions:
- Check [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- Review error logs in browser console
- Ensure backend server is running on correct port
- Verify `.env` configuration

## Contributing

When adding new API endpoints:
1. Add method to `apiService.js`
2. Update `API_DOCUMENTATION.md`
3. Add context method if needed
4. Update this README with usage examples
5. Test both API and mock modes
