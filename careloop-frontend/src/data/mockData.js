/**
 * Centralized Mock Data for CareLoop Application
 * Contains realistic sample data for all features
 */

// Generate vitals history for the last 30 days
export const generateVitalsHistory = (days = 30) => {
  const history = [];
  const now = new Date();
  
  for (let i = 0; i < days; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    // Generate 1-3 readings per day
    const readingsPerDay = Math.floor(Math.random() * 3) + 1;
    
    for (let j = 0; j < readingsPerDay; j++) {
      const hour = j === 0 ? 8 : j === 1 ? 14 : 20; // Morning, afternoon, evening
      date.setHours(hour, Math.floor(Math.random() * 60), 0);
      
      // Add some variation and occasional anomalies
      const isAnomaly = Math.random() < 0.05; // 5% chance of anomaly
      
      history.push({
        id: `vitals_${date.getTime()}_${j}`,
        timestamp: date.toISOString(),
        systolic: isAnomaly ? 145 + Math.floor(Math.random() * 20) : 118 + Math.floor(Math.random() * 24),
        diastolic: isAnomaly ? 92 + Math.floor(Math.random() * 15) : 75 + Math.floor(Math.random() * 16),
        heartRate: isAnomaly ? 95 + Math.floor(Math.random() * 20) : 68 + Math.floor(Math.random() * 20),
        spo2: isAnomaly ? 88 + Math.floor(Math.random() * 5) : 95 + Math.floor(Math.random() * 4),
        bloodSugar: isAnomaly ? 160 + Math.floor(Math.random() * 40) : 90 + Math.floor(Math.random() * 40)
      });
    }
  }
  
  return history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
};

// Medical conditions mock data
export const mockConditions = [
  {
    id: 'cond_001',
    name: 'Hypertension (High Blood Pressure)',
    diagnosedDate: '2020-03-15',
    severity: 'moderate',
    notes: 'Stage 2 hypertension. Requires regular monitoring and medication compliance. Patient responds well to ACE inhibitors.'
  },
  {
    id: 'cond_002',
    name: 'Type 2 Diabetes Mellitus',
    diagnosedDate: '2019-07-22',
    severity: 'moderate',
    notes: 'Well-controlled with oral medication. HbA1c levels have been stable at 6.8%. Recommended lifestyle modifications in place.'
  },
  {
    id: 'cond_003',
    name: 'Osteoarthritis',
    diagnosedDate: '2021-11-10',
    severity: 'mild',
    notes: 'Primarily affects knees and hips. Managed with pain medication as needed. Physical therapy recommended.'
  }
];

// Medications mock data
export const mockMedications = [
  {
    id: 'med_001',
    name: 'Lisinopril',
    dosage: '10mg',
    frequency: 'once daily',
    timeOfDay: 'morning',
    startDate: '2020-03-20',
    prescribedBy: 'Dr. Sarah Johnson',
    refillDate: '2026-02-15',
    pillsRemaining: 45,
    status: 'active',
    purpose: 'Blood pressure control',
    takenToday: false
  },
  {
    id: 'med_002',
    name: 'Metformin',
    dosage: '500mg',
    frequency: 'twice daily',
    timeOfDay: 'morning,evening',
    startDate: '2019-07-25',
    prescribedBy: 'Dr. Michael Chen',
    refillDate: '2026-02-01',
    pillsRemaining: 30,
    status: 'active',
    purpose: 'Blood sugar control',
    takenToday: true
  },
  {
    id: 'med_003',
    name: 'Atorvastatin',
    dosage: '20mg',
    frequency: 'once daily',
    timeOfDay: 'evening',
    startDate: '2020-06-10',
    prescribedBy: 'Dr. Sarah Johnson',
    refillDate: '2026-01-28',
    pillsRemaining: 18,
    status: 'active',
    purpose: 'Cholesterol management',
    takenToday: false
  },
  {
    id: 'med_004',
    name: 'Aspirin',
    dosage: '81mg',
    frequency: 'once daily',
    timeOfDay: 'morning',
    startDate: '2020-03-20',
    prescribedBy: 'Dr. Sarah Johnson',
    refillDate: '2026-03-01',
    pillsRemaining: 60,
    status: 'active',
    purpose: 'Cardiovascular protection',
    takenToday: true
  },
  {
    id: 'med_005',
    name: 'Ibuprofen',
    dosage: '400mg',
    frequency: 'as needed',
    timeOfDay: 'any',
    startDate: '2021-11-15',
    prescribedBy: 'Dr. Emily Rodriguez',
    status: 'active',
    purpose: 'Pain relief for arthritis',
    takenToday: false
  }
];

// Allergies mock data
export const mockAllergies = [
  {
    id: 'allergy_001',
    allergen: 'Penicillin',
    severity: 'severe',
    reaction: 'Anaphylaxis, difficulty breathing, hives',
    diagnosedDate: '1998-05-12'
  },
  {
    id: 'allergy_002',
    allergen: 'Shellfish',
    severity: 'moderate',
    reaction: 'Hives, swelling, nausea',
    diagnosedDate: '2005-08-20'
  }
];

// Appointments mock data
export const mockAppointments = [
  {
    id: 'appt_001',
    type: 'doctor',
    title: 'Routine Checkup',
    doctorName: 'Dr. Sarah Johnson',
    specialty: 'Primary Care',
    date: '2026-01-15T10:00:00',
    duration: 30,
    location: 'CareLoop Medical Center - Suite 201',
    address: '123 Health St, Medical District',
    status: 'upcoming',
    notes: 'Annual physical examination. Bring current medications list.',
    reminderSet: true,
    appointmentType: 'in-person'
  },
  {
    id: 'appt_002',
    type: 'specialist',
    title: 'Cardiology Follow-up',
    doctorName: 'Dr. Michael Chen',
    specialty: 'Cardiology',
    date: '2026-01-22T14:30:00',
    duration: 45,
    location: 'Heart & Vascular Institute',
    address: '456 Cardiac Ave, Building B',
    status: 'upcoming',
    notes: 'Review recent blood pressure readings and medication effectiveness.',
    reminderSet: true,
    appointmentType: 'in-person'
  },
  {
    id: 'appt_003',
    type: 'test',
    title: 'Blood Work - A1C & Lipid Panel',
    doctorName: 'Lab Technician',
    specialty: 'Laboratory',
    date: '2026-01-18T08:00:00',
    duration: 15,
    location: 'CareLoop Lab Services',
    address: '123 Health St, Ground Floor',
    status: 'upcoming',
    notes: 'Fasting required - no food or drink (except water) for 12 hours before test.',
    reminderSet: true,
    appointmentType: 'lab'
  },
  {
    id: 'appt_004',
    type: 'followup',
    title: 'Diabetes Management Review',
    doctorName: 'Dr. Michael Chen',
    specialty: 'Endocrinology',
    date: '2026-02-05T11:00:00',
    duration: 30,
    location: 'Virtual Appointment',
    status: 'upcoming',
    notes: 'Telehealth appointment. Review A1C results and adjust treatment plan if needed.',
    reminderSet: true,
    appointmentType: 'telehealth'
  },
  {
    id: 'appt_005',
    type: 'doctor',
    title: 'Annual Physical',
    doctorName: 'Dr. Sarah Johnson',
    specialty: 'Primary Care',
    date: '2025-12-15T10:00:00',
    duration: 30,
    location: 'CareLoop Medical Center - Suite 201',
    status: 'completed',
    notes: 'Completed physical. All vitals within acceptable range. Continue current medication regimen.',
    reminderSet: false,
    appointmentType: 'in-person'
  }
];

// Emergency contacts mock data
export const mockEmergencyContacts = [
  {
    id: 'contact_001',
    name: 'Mary Johnson',
    relationship: 'Spouse',
    phone: '+1-555-0198',
    email: 'mary.johnson@email.com',
    isPrimary: true,
    address: '789 Oak Street, Springfield, IL 62701',
    notes: 'Primary emergency contact. Available 24/7.'
  },
  {
    id: 'contact_002',
    name: 'Robert Johnson',
    relationship: 'Son',
    phone: '+1-555-0167',
    email: 'robert.j@email.com',
    isPrimary: false,
    address: '321 Maple Ave, Chicago, IL 60601',
    notes: 'Contact if spouse unavailable. Works Mon-Fri 9-5.'
  },
  {
    id: 'contact_003',
    name: 'Dr. Sarah Johnson',
    relationship: 'Primary Care Physician',
    phone: '+1-555-0123',
    email: 'dr.johnson@careloopclinic.com',
    isPrimary: false,
    address: 'CareLoop Medical Center, 123 Health St',
    notes: 'Primary care physician. Contact for medical emergencies.'
  }
];

// Caregivers mock data
export const mockCaregivers = [
  {
    id: 'caregiver_001',
    name: 'Mary Johnson',
    email: 'mary.johnson@email.com',
    phone: '+1-555-0198',
    relationship: 'Spouse',
    status: 'active',
    permissions: {
      viewVitals: true,
      editVitals: false,
      viewAlerts: true,
      acknowledgeAlerts: true,
      viewHistory: true,
      emergencyControl: true,
      receiveNotifications: true
    },
    dateAdded: '2025-06-15',
    lastActive: new Date().toISOString()
  },
  {
    id: 'caregiver_002',
    name: 'Robert Johnson',
    email: 'robert.j@email.com',
    phone: '+1-555-0167',
    relationship: 'Son',
    status: 'active',
    permissions: {
      viewVitals: true,
      editVitals: false,
      viewAlerts: true,
      acknowledgeAlerts: true,
      viewHistory: true,
      emergencyControl: false,
      receiveNotifications: true
    },
    dateAdded: '2025-06-15',
    lastActive: '2026-01-08T15:30:00'
  }
];

// Hospitalizations mock data
export const mockHospitalizations = [
  {
    id: 'hosp_001',
    date: '2022-08-15',
    hospital: 'Springfield General Hospital',
    reason: 'Hypertensive Crisis',
    duration: '3 days',
    outcome: 'Successfully stabilized. Medication adjusted. Discharged in good condition.',
    admittingDoctor: 'Dr. Michael Chen'
  },
  {
    id: 'hosp_002',
    date: '2021-03-10',
    hospital: 'CareLoop Medical Center',
    reason: 'Routine Knee Surgery (Arthroscopy)',
    duration: '1 day',
    outcome: 'Successful arthroscopic procedure. Recovery as expected. Physical therapy initiated.',
    admittingDoctor: 'Dr. Emily Rodriguez'
  }
];

// Family history mock data
export const mockFamilyHistory = [
  {
    id: 'fh_001',
    condition: 'Type 2 Diabetes',
    relation: 'Father',
    ageOfOnset: '55',
    notes: 'Diagnosed at age 55. Managed with medication and diet.'
  },
  {
    id: 'fh_002',
    condition: 'Cardiovascular Disease',
    relation: 'Father',
    ageOfOnset: '62',
    notes: 'Coronary artery disease. Had bypass surgery at 65.'
  },
  {
    id: 'fh_003',
    condition: 'Hypertension',
    relation: 'Mother',
    ageOfOnset: '50',
    notes: 'Chronic hypertension. Well controlled with medication.'
  }
];

// Immunizations mock data
export const mockImmunizations = [
  {
    id: 'imm_001',
    vaccine: 'Influenza (Flu Shot)',
    date: '2025-10-15',
    boosterDue: '2026-10-15',
    administeredBy: 'CareLoop Medical Center',
    lotNumber: 'FL2025-4567'
  },
  {
    id: 'imm_002',
    vaccine: 'COVID-19 Booster',
    date: '2025-09-20',
    boosterDue: '2026-09-20',
    administeredBy: 'CareLoop Medical Center',
    lotNumber: 'CV2025-8901'
  },
  {
    id: 'imm_003',
    vaccine: 'Pneumococcal (Pneumonia)',
    date: '2024-01-10',
    administeredBy: 'CareLoop Medical Center',
    lotNumber: 'PN2024-1234'
  },
  {
    id: 'imm_004',
    vaccine: 'Shingles (Shingrix)',
    date: '2023-06-15',
    boosterDue: '2025-06-15',
    administeredBy: 'Springfield Pharmacy',
    lotNumber: 'SH2023-5678'
  },
  {
    id: 'imm_005',
    vaccine: 'Tetanus, Diphtheria (Td)',
    date: '2021-03-22',
    boosterDue: '2031-03-22',
    administeredBy: 'CareLoop Medical Center',
    lotNumber: 'TD2021-9012'
  }
];

// Alerts/Notifications mock data
export const mockAlerts = [
  {
    id: 'alert_001',
    severity: 3,
    message: 'Blood pressure reading significantly elevated (152/95). Please monitor closely and contact your doctor if readings remain high.',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    criticalVitals: [
      { name: 'Systolic BP', value: 152, risk: 'high' },
      { name: 'Diastolic BP', value: 95, risk: 'high' }
    ],
    status: 'pending',
    acknowledgedBy: null,
    acknowledgedAt: null
  },
  {
    id: 'alert_002',
    severity: 2,
    message: 'Heart rate elevated above normal range (92 bpm). Consider rest and hydration.',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
    criticalVitals: [
      { name: 'Heart Rate', value: 92, risk: 'moderate' }
    ],
    status: 'acknowledged',
    acknowledgedBy: 'Mary Johnson (Caregiver)',
    acknowledgedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'alert_003',
    severity: 1,
    message: 'Blood sugar slightly elevated (145 mg/dL). Check if meal timing affected reading.',
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), // 8 hours ago
    criticalVitals: [
      { name: 'Blood Sugar', value: 145, risk: 'mild' }
    ],
    status: 'resolved',
    acknowledgedBy: 'Patient',
    acknowledgedAt: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'alert_004',
    severity: 2,
    message: 'Reminder: Cardiology appointment with Dr. Chen on Jan 22 at 2:30 PM',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    status: 'acknowledged',
    acknowledgedBy: 'Patient',
    acknowledgedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString()
  },
  {
    id: 'alert_005',
    severity: 2,
    message: 'Medication refill needed: Atorvastatin expires in 18 days',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    status: 'pending',
    acknowledgedBy: null,
    acknowledgedAt: null
  },
  {
    id: 'alert_006',
    severity: 1,
    message: 'Weekly health summary: Average BP 128/82, HR 75, SpO2 96%',
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
    status: 'resolved',
    acknowledgedBy: 'Patient',
    acknowledgedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// Patient information mock data
export const mockPatientInfo = {
  id: 'patient_001',
  first_name: 'John',
  last_name: 'Doe',
  name: 'John Doe',
  date_of_birth: '1954-03-15',
  dob: '1954-03-15',
  age: 72,
  blood_type: 'A+',
  bloodType: 'A+',
  gender: 'Male',
  email: 'john.doe@email.com',
  phone: '+1-555-0123',
  address: '789 Oak Street, Springfield, IL 62701',
  insurance: {
    provider: 'Medicare',
    policyNumber: 'MED-123456789',
    groupNumber: 'GRP-001'
  },
  preferredLanguage: 'English',
  maritalStatus: 'Married'
};

// Export all mock data as a single object
export const mockData = {
  vitalsHistory: generateVitalsHistory(30),
  conditions: mockConditions,
  medications: mockMedications,
  allergies: mockAllergies,
  appointments: mockAppointments,
  emergencyContacts: mockEmergencyContacts,
  caregivers: mockCaregivers,
  hospitalizations: mockHospitalizations,
  familyHistory: mockFamilyHistory,
  immunizations: mockImmunizations,
  alerts: mockAlerts,
  patientInfo: mockPatientInfo
};

export default mockData;
