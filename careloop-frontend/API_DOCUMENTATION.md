# CareLoop API Documentation

**Version:** 1.0.0  
**Last Updated:** January 8, 2026  
**Base URL:** `http://localhost:8000/api` (Development)

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Data Models](#data-models)
4. [API Endpoints](#api-endpoints)
   - [Vitals Management](#vitals-management)
   - [Alerts Management](#alerts-management)
   - [Patient Management](#patient-management)
   - [Medical History](#medical-history)
   - [Emergency Services](#emergency-services)
   - [Notifications](#notifications)
5. [Error Handling](#error-handling)
6. [Rate Limiting](#rate-limiting)

---

## Overview

The CareLoop API provides endpoints for managing elderly patient health monitoring, vitals tracking, alerts, medical history, and emergency services. This API is designed to support real-time health monitoring with automatic risk assessment and escalation protocols.

### Key Features
- ✅ Real-time vitals monitoring
- ✅ Automated risk assessment and alerting
- ✅ Comprehensive medical history management
- ✅ Emergency dispatch integration
- ✅ Multi-stakeholder notifications (patient, caregiver, doctor, hospital)
- ✅ Medication adherence tracking
- ✅ Fitbit and medical device integration

---

## Authentication

All API requests require authentication using JWT Bearer tokens.

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "patient@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "patient_001",
    "email": "patient@example.com",
    "name": "John Doe",
    "role": "patient"
  }
}
```

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "patient@example.com",
  "password": "securepassword123",
  "role": "patient",
  "dob": "1954-03-15",
  "phone": "+1234567890"
}
```

### Using Authentication
Include the JWT token in the Authorization header for all subsequent requests:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Data Models

### Patient
```typescript
{
  id: string;                   // UUID
  name: string;                 // "John Doe"
  email: string;                // "patient@example.com"
  age: number;                  // 70
  gender: "male" | "female" | "other";
  dob: string;                  // ISO date "1954-03-15"
  bloodType: string;            // "O+", "A+", "B+", "AB+", etc.
  phone: string;                // "+1234567890"
  createdAt: string;            // ISO timestamp
  updatedAt: string;            // ISO timestamp
}
```

### Vitals
```typescript
{
  id: string;                   // UUID
  patientId: string;            // Foreign key
  systolic: number;             // 40-250 mmHg
  diastolic: number;            // 30-150 mmHg
  heartRate: number;            // 30-220 bpm
  spo2: number;                 // 60-100 %
  bloodSugar: number;           // 20-600 mg/dL
  temperature?: number;         // Optional, 90-110 °F
  source: "manual" | "fitbit" | "device";
  timestamp: string;            // ISO timestamp
  createdAt: string;            // ISO timestamp
}
```

### Alert
```typescript
{
  id: string;                   // UUID
  patientId: string;            // Foreign key
  severity: string;             // "Normal" | "Mild Concern" | "Moderate Risk" | "High Risk" | "Emergency"
  severityLevel: number;        // 0-4
  riskScore: number;            // 0-100
  criticalVitals: Array<{       // Vitals that triggered the alert
    name: string;
    value: number;
    risk: number;
  }>;
  alerts: string[];             // Array of alert messages
  specialty?: {                 // Medical specialty recommendation
    specialty: string;
    urgencyLevel: string;
    reason: string;
  };
  escalationTier: number;       // 1-4
  escalationPlan: {
    tier: number;
    notify: string[];
    actions: string[];
    timeframe: string;
  };
  patientContext: {
    age: number;
    conditions: string[];
    medications: string[];
    allergies: string[];
  };
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  status: "pending" | "acknowledged" | "resolved";
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
  timestamp: string;
}
```

### Medical Condition
```typescript
{
  id: string;                   // UUID
  patientId: string;
  name: string;                 // "Hypertension"
  diagnosedDate: string;        // ISO date
  severity: "mild" | "moderate" | "severe" | "life-threatening";
  notes?: string;
  createdAt: string;
}
```

### Medication
```typescript
{
  id: string;                   // UUID
  patientId: string;
  name: string;                 // "Lisinopril"
  dosage: string;               // "10mg"
  frequency: string;            // "Once daily"
  timeOfDay: "morning" | "afternoon" | "evening" | "night";
  startDate: string;            // ISO date
  endDate?: string;             // ISO date (if discontinued)
  prescribedBy: string;         // Doctor name
  refillDate?: string;          // ISO date
  pillsRemaining?: number;
  status: "active" | "discontinued";
  createdAt: string;
}
```

### Allergy
```typescript
{
  id: string;                   // UUID
  patientId: string;
  allergen: string;             // "Penicillin"
  severity: "mild" | "moderate" | "severe" | "life-threatening";
  reaction: string;             // "Rash, difficulty breathing"
  diagnosedDate: string;        // ISO date
  createdAt: string;
}
```

### Emergency Contact
```typescript
{
  id: string;                   // UUID
  patientId: string;
  name: string;
  relationship: string;         // "Son", "Daughter", "Spouse", etc.
  phone: string;
  email?: string;
  address?: string;
  priority: number;             // 1 = primary, 2 = secondary, etc.
  createdAt: string;
}
```

---

## API Endpoints

### Vitals Management

#### Submit New Vitals
```http
POST /api/vitals
Authorization: Bearer {token}
Content-Type: application/json

{
  "patientId": "patient_001",
  "systolic": 145,
  "diastolic": 90,
  "heartRate": 88,
  "spo2": 94,
  "bloodSugar": 135,
  "temperature": 98.6,
  "source": "manual"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "vitals_12345",
    "patientId": "patient_001",
    "systolic": 145,
    "diastolic": 90,
    "heartRate": 88,
    "spo2": 94,
    "bloodSugar": 135,
    "temperature": 98.6,
    "source": "manual",
    "timestamp": "2026-01-08T14:30:00.000Z",
    "createdAt": "2026-01-08T14:30:00.000Z"
  },
  "riskAnalysis": {
    "severity": {
      "level": 2,
      "label": "Moderate Risk",
      "color": "#f97316",
      "notifyRoles": ["patient", "caregiver"]
    },
    "riskScore": 65,
    "actionPlan": [
      "Monitor blood pressure closely",
      "Take prescribed medication",
      "Contact caregiver if symptoms worsen"
    ]
  },
  "alertGenerated": true,
  "alertId": "alert_67890"
}
```

**Validation Rules:**
- `systolic`: 40-250 mmHg (required)
- `diastolic`: 30-150 mmHg (required)
- `heartRate`: 30-220 bpm (required)
- `spo2`: 60-100% (required)
- `bloodSugar`: 20-600 mg/dL (required)
- `temperature`: 90-110°F (optional)

---

#### Get Latest Vitals
```http
GET /api/vitals/latest/:patientId
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "vitals_12345",
    "patientId": "patient_001",
    "systolic": 145,
    "diastolic": 90,
    "heartRate": 88,
    "spo2": 94,
    "bloodSugar": 135,
    "temperature": 98.6,
    "source": "manual",
    "timestamp": "2026-01-08T14:30:00.000Z"
  }
}
```

---

#### Get Vitals History
```http
GET /api/vitals/history/:patientId?startDate=2026-01-01&endDate=2026-01-08&limit=100&offset=0
Authorization: Bearer {token}
```

**Query Parameters:**
- `startDate` (optional): ISO date string - Start of date range
- `endDate` (optional): ISO date string - End of date range
- `limit` (optional): Number of records to return (default: 100, max: 1000)
- `offset` (optional): Number of records to skip for pagination (default: 0)

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "vitals_12345",
      "systolic": 145,
      "diastolic": 90,
      "heartRate": 88,
      "spo2": 94,
      "bloodSugar": 135,
      "timestamp": "2026-01-08T14:30:00.000Z"
    }
  ],
  "pagination": {
    "total": 250,
    "limit": 100,
    "offset": 0,
    "hasMore": true
  }
}
```

---

#### Get Vitals Statistics
```http
GET /api/vitals/stats/:patientId?range=7days
Authorization: Bearer {token}
```

**Query Parameters:**
- `range`: "7days" | "30days" | "90days" | "1year" (default: "7days")

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "bloodPressure": {
      "systolic": { "avg": 132, "min": 110, "max": 150, "std": 12.5 },
      "diastolic": { "avg": 85, "min": 70, "max": 95, "std": 8.2 }
    },
    "heartRate": { "avg": 78, "min": 62, "max": 95, "std": 9.3 },
    "spo2": { "avg": 96, "min": 92, "max": 99, "std": 2.1 },
    "bloodSugar": { "avg": 115, "min": 90, "max": 145, "std": 18.7 }
  }
}
```

---

#### Get Vitals from Fitbit
```http
GET /api/vitals/fitbit
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "heartRate": 75,
    "spo2": 97,
    "source": "fitbit",
    "timestamp": "2026-01-08T14:30:00.000Z",
    "deviceInfo": {
      "model": "Fitbit Charge 5",
      "lastSync": "2026-01-08T14:28:00.000Z"
    }
  }
}
```

---

### Alerts Management

#### Create Alert
```http
POST /api/alerts
Authorization: Bearer {token}
Content-Type: application/json

{
  "patientId": "patient_001",
  "severity": "Moderate Risk",
  "severityLevel": 2,
  "riskScore": 65,
  "criticalVitals": [
    { "name": "Blood Pressure", "value": 145, "risk": 70 }
  ],
  "alerts": ["Blood pressure elevated: 145/90 mmHg"],
  "escalationTier": 2,
  "patientContext": {
    "age": 70,
    "conditions": ["Hypertension"],
    "medications": ["Lisinopril 10mg"],
    "allergies": []
  }
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "alert_67890",
    "patientId": "patient_001",
    "severity": "Moderate Risk",
    "status": "pending",
    "timestamp": "2026-01-08T14:30:00.000Z"
  },
  "notificationsSent": {
    "patient": { "sms": true, "push": true },
    "caregiver": { "sms": true, "email": true }
  }
}
```

---

#### Get Alerts for Patient
```http
GET /api/alerts/:patientId?status=pending&limit=50&offset=0
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "alert_67890",
      "severity": "Moderate Risk",
      "status": "pending",
      "timestamp": "2026-01-08T14:30:00.000Z"
    }
  ],
  "pagination": {
    "total": 125,
    "limit": 50,
    "offset": 0,
    "hasMore": true
  }
}
```

---

#### Acknowledge Alert
```http
PATCH /api/alerts/:alertId/acknowledge
Authorization: Bearer {token}
Content-Type: application/json

{
  "acknowledgedBy": "caregiver_001",
  "notes": "Contacted patient, vitals improving"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "alert_67890",
    "status": "acknowledged",
    "acknowledgedBy": "caregiver_001",
    "acknowledgedAt": "2026-01-08T14:45:00.000Z"
  }
}
```

---

### Patient Management

#### Get Patient Profile
```http
GET /api/patients/:patientId
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "patient_001",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "age": 70,
    "gender": "male",
    "dob": "1954-03-15",
    "bloodType": "O+",
    "phone": "+1234567890"
  }
}
```

---

#### Get Patient Caregivers
```http
GET /api/patients/:patientId/caregivers
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "caregiver_001",
      "name": "Jane Doe",
      "relationship": "Daughter",
      "phone": "+1234567891",
      "permissions": {
        "viewVitals": true,
        "editVitals": true,
        "viewAlerts": true,
        "acknowledgeAlerts": true
      }
    }
  ]
}
```

---

### Medical History

#### Get Complete Medical History
```http
GET /api/patients/:patientId/medical-history
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "conditions": [
      {
        "id": "cond_001",
        "name": "Hypertension",
        "diagnosedDate": "2015-03-20",
        "severity": "moderate"
      }
    ],
    "medications": [
      {
        "id": "med_001",
        "name": "Lisinopril",
        "dosage": "10mg",
        "frequency": "Once daily",
        "status": "active"
      }
    ],
    "allergies": [
      {
        "id": "allergy_001",
        "allergen": "Penicillin",
        "severity": "severe"
      }
    ]
  }
}
```

---

#### Add Medical Condition
```http
POST /api/patients/:patientId/conditions
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Type 2 Diabetes",
  "diagnosedDate": "2020-08-15",
  "severity": "moderate",
  "notes": "Diet and medication controlled"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "cond_002",
    "name": "Type 2 Diabetes",
    "diagnosedDate": "2020-08-15",
    "severity": "moderate"
  }
}
```

---

#### Add Medication
```http
POST /api/patients/:patientId/medications
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Metformin",
  "dosage": "500mg",
  "frequency": "Twice daily",
  "timeOfDay": "morning",
  "startDate": "2020-08-20",
  "prescribedBy": "Dr. Johnson",
  "status": "active"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "med_002",
    "name": "Metformin",
    "dosage": "500mg",
    "status": "active"
  }
}
```

---

#### Log Medication Intake
```http
POST /api/patients/:patientId/medications/:medicationId/log
Authorization: Bearer {token}
Content-Type: application/json

{
  "takenAt": "2026-01-08T08:00:00.000Z",
  "timeOfDay": "morning"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "log_001",
    "medicationId": "med_002",
    "takenAt": "2026-01-08T08:00:00.000Z"
  }
}
```

---

#### Get Medication Adherence
```http
GET /api/patients/:patientId/medications/:medicationId/adherence?range=30days
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "expectedDoses": 60,
    "takenDoses": 52,
    "adherenceRate": 86.67,
    "missedDoses": 8
  }
}
```

---

#### Add Allergy
```http
POST /api/patients/:patientId/allergies
Authorization: Bearer {token}
Content-Type: application/json

{
  "allergen": "Sulfa drugs",
  "severity": "moderate",
  "reaction": "Rash, itching",
  "diagnosedDate": "2018-04-10"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "allergy_002",
    "allergen": "Sulfa drugs",
    "severity": "moderate"
  }
}
```

---

### Emergency Services

#### Trigger Emergency Alert
```http
POST /api/emergency/trigger
Authorization: Bearer {token}
Content-Type: application/json

{
  "patientId": "patient_001",
  "type": "manual",
  "severity": "critical",
  "vitals": {
    "systolic": 180,
    "heartRate": 120,
    "spo2": 88
  },
  "location": {
    "latitude": 37.7749,
    "longitude": -122.4194
  }
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "emergencyId": "emergency_001",
    "status": "active",
    "ambulanceETA": "8-12 minutes"
  }
}
```

---

#### Dispatch Ambulance
```http
POST /api/emergency/ambulance/dispatch
Authorization: Bearer {token}
Content-Type: application/json

{
  "patientId": "patient_001",
  "location": {
    "latitude": 37.7749,
    "longitude": -122.4194
  },
  "urgency": "critical"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "dispatchId": "dispatch_001",
    "eta": "8-12 minutes",
    "status": "dispatched"
  }
}
```

---

#### Search Nearby Hospitals
```http
POST /api/hospitals/search
Authorization: Bearer {token}
Content-Type: application/json

{
  "latitude": 37.7749,
  "longitude": -122.4194,
  "specialty": "Cardiology",
  "radius": 10000
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "hospital_001",
      "name": "San Francisco General Hospital",
      "distance": 2.3,
      "travelTime": "8 minutes"
    }
  ]
}
```

---

#### Get Emergency Contacts
```http
GET /api/patients/:patientId/emergency-contacts
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "id": "contact_001",
      "name": "Jane Doe",
      "relationship": "Daughter",
      "phone": "+1234567891",
      "priority": 1
    }
  ]
}
```

---

#### Add Emergency Contact
```http
POST /api/patients/:patientId/emergency-contacts
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Alice Johnson",
  "relationship": "Neighbor",
  "phone": "+1234567893",
  "priority": 3
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "contact_003",
    "name": "Alice Johnson",
    "phone": "+1234567893"
  }
}
```

---

### Notifications

#### Send Notification
```http
POST /api/notifications/send
Authorization: Bearer {token}
Content-Type: application/json

{
  "recipients": ["caregiver", "doctor"],
  "type": "alert",
  "message": "Patient vitals alert",
  "priority": "high",
  "patientId": "patient_001"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "sent": 2,
    "failed": 0
  }
}
```

---

#### Send SMS
```http
POST /api/notifications/sms
Authorization: Bearer {token}
Content-Type: application/json

{
  "to": "+1234567891",
  "message": "ALERT: Patient vitals elevated",
  "priority": "high"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "messageId": "sms_123",
    "status": "sent"
  }
}
```

---

## Error Handling

All API errors follow a consistent format:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      {
        "field": "systolic",
        "message": "Value must be between 40 and 250"
      }
    ]
  }
}
```

### Error Codes

| Code | Status | Description |
|------|--------|-------------|
| `VALIDATION_ERROR` | 400 | Request validation failed |
| `UNAUTHORIZED` | 401 | Invalid authentication |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `INTERNAL_SERVER_ERROR` | 500 | Server error |

---

## Rate Limiting

- **General endpoints:** 100 requests/minute
- **Vitals submission:** 20 requests/minute
- **Emergency endpoints:** No limit

---

## Integration Example

```javascript
const submitVitals = async (vitalsData) => {
  try {
    const response = await fetch('http://localhost:8000/api/vitals', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(vitalsData)
    });

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.error.message);
    }

    return result.data;
  } catch (error) {
    console.error('Failed to submit vitals:', error);
    throw error;
  }
};
```

---

**End of API Documentation**
