// Mock data for frontend development
export const mockUsers = [
  {
    id: 1,
    email: "patient@test.com",
    password: "patient123",
    roles: ["user"], // Users can have multiple roles
    activeRole: "user", // Currently active role
    name: "John Patient",
    phone: "+1-234-567-8900",
    age: 32,
    gender: "Male",
    address: "123 Main St, City, State",
    emergency_contact: "Jane Doe - +1-234-567-8901",
    medical_history: "No major medical conditions",
    isVerified: true,
    created_at: "2024-01-15T10:30:00Z"
  },
  {
    id: 2,
    email: "doctor@test.com",
    password: "doctor123",
    roles: ["user", "doctor"], // Doctor can also access patient features
    activeRole: "doctor",
    name: "Dr. Sarah Smith",
    phone: "+1-234-567-8902",
    age: 38,
    gender: "Female",
    address: "456 Medical Plaza, City, State",
    specialization: "Cardiology",
    experience: 12,
    license_number: "MD123456",
    hospital_affiliation: "City General Hospital",
    availability: "Mon-Fri 9AM-5PM",
    consultation_fee: 150,
    doctorVerified: true, // Doctor-specific verification
    isVerified: true,
    created_at: "2023-06-10T08:15:00Z"
  },
  {
    id: 3,
    email: "admin@test.com",
    password: "admin123",
    roles: ["admin"], // Admin only
    activeRole: "admin",
    name: "Admin User",
    phone: "+1-234-567-8903",
    permissions: ["user_management", "system_monitoring", "data_export"],
    isVerified: true,
    created_at: "2023-01-01T00:00:00Z"
  }
];

export const mockDoctors = [
  {
    doctor_id: 1,
    name: "Dr. Sarah Smith",
    specialization: "Cardiology",
    experience: 12,
    phone: "+1-234-567-8902",
    email: "doctor@test.com",
    availability: "Mon-Fri 9AM-5PM",
    consultation_fee: 150,
    rating: 4.8,
    hospital_affiliation: "City General Hospital",
    education: "Harvard Medical School",
    certifications: ["Board Certified Cardiologist", "Internal Medicine"]
  },
  {
    doctor_id: 2,
    name: "Dr. Michael Johnson",
    specialization: "Neurology",
    experience: 15,
    phone: "+1-234-567-8904",
    email: "dr.johnson@email.com",
    availability: "Mon-Wed-Fri 10AM-4PM",
    consultation_fee: 200,
    rating: 4.9,
    hospital_affiliation: "Metro Medical Center",
    education: "Johns Hopkins University",
    certifications: ["Board Certified Neurologist"]
  },
  {
    doctor_id: 3,
    name: "Dr. Emily Davis",
    specialization: "Pediatrics",
    experience: 8,
    phone: "+1-234-567-8905",
    email: "dr.davis@email.com",
    availability: "Tue-Thu-Sat 8AM-6PM",
    consultation_fee: 120,
    rating: 4.7,
    hospital_affiliation: "Children's Hospital",
    education: "Stanford University",
    certifications: ["Board Certified Pediatrician", "Neonatal Care"]
  }
];

export const mockHospitals = [
  {
    hospital_id: 1,
    name: "City General Hospital",
    location: "123 Healthcare Ave, Downtown",
    contact: "+1-234-567-9000",
    emergency_contact: "+1-234-567-9111",
    facilities: "Emergency Care, Surgery, Cardiology, Neurology",
    rating: 4.5,
    total_beds: 300,
    available_beds: 45,
    departments: ["Emergency", "Cardiology", "Neurology", "Surgery", "Pediatrics"]
  },
  {
    hospital_id: 2,
    name: "Metro Medical Center",
    location: "456 Medical Blvd, Midtown",
    contact: "+1-234-567-9001",
    emergency_contact: "+1-234-567-9112",
    facilities: "Trauma Center, Oncology, Orthopedics, Maternity",
    rating: 4.7,
    total_beds: 450,
    available_beds: 78,
    departments: ["Trauma", "Oncology", "Orthopedics", "Maternity", "Radiology"]
  },
  {
    hospital_id: 3,
    name: "Children's Hospital",
    location: "789 Kids Way, Suburbia",
    contact: "+1-234-567-9002",
    emergency_contact: "+1-234-567-9113",
    facilities: "Pediatric Care, NICU, Pediatric Surgery",
    rating: 4.8,
    total_beds: 200,
    available_beds: 32,
    departments: ["Pediatrics", "NICU", "Pediatric Surgery", "Child Psychology"]
  }
];

export const mockAppointments = [
  // Pending Video Appointment
  {
    appointment_id: 1,
    user_id: 1,
    patient_id: 1,
    patient_name: "John Patient",
    doctor_id: 2,
    doctor_name: "Dr. Sarah Smith",
    specialization: "Cardiology",
    hospital_name: "City General Hospital",
    appointment_date: "2025-12-11T10:00:00Z",
    appointment_time: "2025-12-11T10:00:00Z",
    appointment_type: "video",
    duration: 30,
    status: "pending",
    symptoms: "Chest pain, shortness of breath during exercise",
    notes: "First consultation for cardiac symptoms",
    created_at: "2025-12-08T09:00:00Z"
  },
  // Pending In-Person Appointment
  {
    appointment_id: 2,
    user_id: 3,
    patient_id: 3,
    patient_name: "Emma Wilson",
    doctor_id: 2,
    doctor_name: "Dr. Sarah Smith",
    specialization: "Cardiology",
    hospital_name: "City General Hospital",
    appointment_date: "2025-12-11T14:00:00Z",
    appointment_time: "2025-12-11T14:00:00Z",
    appointment_type: "in-person",
    duration: 45,
    status: "pending",
    symptoms: "High blood pressure readings, family history of heart disease",
    notes: "Needs ECG and blood work",
    created_at: "2025-12-09T11:30:00Z"
  },
  // Pending Phone Appointment
  {
    appointment_id: 3,
    user_id: 4,
    patient_id: 4,
    patient_name: "Michael Chen",
    doctor_id: 2,
    doctor_name: "Dr. Sarah Smith",
    specialization: "Cardiology",
    hospital_name: "City General Hospital",
    appointment_date: "2025-12-10T16:00:00Z",
    appointment_time: "2025-12-10T16:00:00Z",
    appointment_type: "phone",
    duration: 15,
    status: "pending",
    symptoms: "Follow-up on medication side effects",
    notes: "Quick consultation about current prescriptions",
    created_at: "2025-12-10T08:00:00Z"
  },
  // Confirmed Video Appointment (ready to start)
  {
    appointment_id: 4,
    user_id: 5,
    patient_id: 5,
    patient_name: "Sarah Johnson",
    doctor_id: 2,
    doctor_name: "Dr. Sarah Smith",
    specialization: "Cardiology",
    hospital_name: "City General Hospital",
    appointment_date: "2025-12-10T15:30:00Z",
    appointment_time: "2025-12-10T15:30:00Z",
    appointment_type: "video",
    duration: 30,
    status: "confirmed",
    doctor_accepted: true,
    symptoms: "Irregular heartbeat, palpitations",
    notes: "Patient reports episodes of rapid heartbeat",
    video_link: "https://meet.example.com/room/cardiac-consult-001",
    created_at: "2025-12-08T14:00:00Z"
  },
  // Confirmed In-Person Appointment
  {
    appointment_id: 5,
    user_id: 6,
    patient_id: 6,
    patient_name: "David Martinez",
    doctor_id: 2,
    doctor_name: "Dr. Sarah Smith",
    specialization: "Cardiology",
    hospital_name: "City General Hospital",
    appointment_date: "2025-12-12T09:00:00Z",
    appointment_time: "2025-12-12T09:00:00Z",
    appointment_type: "in-person",
    duration: 60,
    status: "confirmed",
    doctor_accepted: true,
    symptoms: "Stress test results review, chest discomfort",
    notes: "Bring previous test results and medication list",
    created_at: "2025-12-07T10:00:00Z"
  },
  // Confirmed Phone Appointment
  {
    appointment_id: 6,
    user_id: 7,
    patient_id: 7,
    patient_name: "Lisa Anderson",
    doctor_id: 2,
    doctor_name: "Dr. Sarah Smith",
    specialization: "Cardiology",
    hospital_name: "City General Hospital",
    appointment_date: "2025-12-10T17:00:00Z",
    appointment_time: "2025-12-10T17:00:00Z",
    appointment_type: "phone",
    duration: 20,
    status: "confirmed",
    doctor_accepted: true,
    symptoms: "Lab results discussion",
    notes: "Recent cholesterol and lipid panel results available",
    created_at: "2025-12-09T16:00:00Z"
  },
  // Completed Appointment
  {
    appointment_id: 7,
    user_id: 8,
    patient_id: 8,
    patient_name: "Robert Taylor",
    doctor_id: 2,
    doctor_name: "Dr. Sarah Smith",
    specialization: "Cardiology",
    hospital_name: "City General Hospital",
    appointment_date: "2025-12-09T11:00:00Z",
    appointment_time: "2025-12-09T11:00:00Z",
    appointment_type: "video",
    duration: 30,
    status: "completed",
    doctor_accepted: true,
    symptoms: "Post-surgery follow-up",
    notes: "Recovery progressing well, no complications",
    created_at: "2025-12-05T09:00:00Z"
  },
  // Cancelled/Rejected Appointment
  {
    appointment_id: 8,
    user_id: 9,
    patient_id: 9,
    patient_name: "Jennifer White",
    doctor_id: 2,
    doctor_name: "Dr. Sarah Smith",
    specialization: "Cardiology",
    hospital_name: "City General Hospital",
    appointment_date: "2025-12-15T10:00:00Z",
    appointment_time: "2025-12-15T10:00:00Z",
    appointment_type: "in-person",
    duration: 45,
    status: "cancelled",
    doctor_accepted: false,
    rejection_reason: "Emergency cases requiring immediate attention. Please reschedule for next week.",
    symptoms: "Routine cardiac checkup",
    notes: "Annual physical examination",
    created_at: "2025-12-08T13:00:00Z"
  },
  // Another Pending Video for variety
  {
    appointment_id: 9,
    user_id: 10,
    patient_id: 10,
    patient_name: "James Brown",
    doctor_id: 2,
    doctor_name: "Dr. Sarah Smith",
    specialization: "Cardiology",
    hospital_name: "City General Hospital",
    appointment_date: "2025-12-13T11:30:00Z",
    appointment_time: "2025-12-13T11:30:00Z",
    appointment_type: "video",
    duration: 30,
    status: "pending",
    symptoms: "Fatigue, dizziness, possible arrhythmia",
    notes: "Patient recently started new exercise regimen",
    created_at: "2025-12-10T07:00:00Z"
  },
  // Old completed appointment for history
  {
    appointment_id: 10,
    user_id: 1,
    patient_id: 1,
    patient_name: "John Patient",
    doctor_id: 2,
    doctor_name: "Dr. Sarah Smith",
    specialization: "Cardiology",
    hospital_name: "City General Hospital",
    appointment_date: "2025-11-28T14:00:00Z",
    appointment_time: "2025-11-28T14:00:00Z",
    appointment_type: "in-person",
    duration: 45,
    status: "completed",
    doctor_accepted: true,
    symptoms: "Initial cardiac assessment",
    notes: "Baseline tests completed, all normal",
    created_at: "2025-11-20T10:00:00Z"
  }
];

export const mockMedicalRecords = [
  {
    record_id: 1,
    patient_id: 1,
    doctor_id: 1,
    doctor_name: "Dr. Sarah Smith",
    date: "2024-11-20T10:00:00Z",
    diagnosis: "Hypertension, Stage 1",
    treatment: "Prescribed Lisinopril 10mg daily, dietary changes",
    medications: ["Lisinopril 10mg - Once daily", "Aspirin 81mg - Once daily"],
    lab_results: "Blood Pressure: 142/90 mmHg, Cholesterol: 210 mg/dL",
    next_visit: "2024-12-20T10:00:00Z",
    notes: "Patient responding well to treatment. Continue current medication."
  },
  {
    record_id: 2,
    patient_id: 1,
    doctor_id: 2,
    doctor_name: "Dr. Michael Johnson",
    date: "2024-10-15T14:30:00Z",
    diagnosis: "Migraine with aura",
    treatment: "Prescribed Sumatriptan for acute episodes, lifestyle modifications",
    medications: ["Sumatriptan 50mg - As needed for migraines"],
    lab_results: "MRI: Normal brain structure, no abnormalities detected",
    next_visit: "2025-01-15T14:30:00Z",
    notes: "Advised to maintain headache diary. Avoid known triggers."
  }
];

export const mockReminders = [
  {
    reminder_id: 1,
    patient_id: 1,
    title: "Take Blood Pressure Medication",
    description: "Lisinopril 10mg - Once daily with breakfast",
    reminder_time: "08:00",
    frequency: "daily",
    is_active: true,
    created_at: "2024-11-20T10:00:00Z"
  },
  {
    reminder_id: 2,
    patient_id: 1,
    title: "Cardiology Appointment",
    description: "Follow-up appointment with Dr. Sarah Smith",
    reminder_time: "2024-12-05T13:30:00Z",
    frequency: "once",
    is_active: true,
    created_at: "2024-12-02T10:00:00Z"
  }
];

// System statistics for admin dashboard
export const mockSystemStats = {
  total_users: 1247,
  total_doctors: 156,
  total_hospitals: 23,
  total_appointments: 3428,
  appointments_today: 47,
  pending_appointments: 128,
  active_users_today: 234,
  revenue_this_month: 125000,
  user_growth_percentage: 12.5,
  appointment_completion_rate: 94.2
};

export const mockRecentActivity = [
  {
    id: 1,
    type: "appointment",
    message: "New appointment booked by John Doe with Dr. Sarah Smith",
    timestamp: "2024-12-02T14:30:00Z",
    status: "info"
  },
  {
    id: 2,
    type: "user",
    message: "New user registration: jane.smith@email.com",
    timestamp: "2024-12-02T13:15:00Z",
    status: "success"
  },
  {
    id: 3,
    type: "system",
    message: "System backup completed successfully",
    timestamp: "2024-12-02T02:00:00Z",
    status: "success"
  },
  {
    id: 4,
    type: "error",
    message: "Payment processing timeout for appointment #1234",
    timestamp: "2024-12-02T11:45:00Z",
    status: "warning"
  }
];