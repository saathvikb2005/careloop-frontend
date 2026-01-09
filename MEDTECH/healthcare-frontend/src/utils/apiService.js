// API service for frontend-only development with mock data
import { 
  mockDoctors, 
  mockHospitals, 
  mockAppointments, 
  mockMedicalRecords, 
  mockReminders, 
  mockUsers,
  mockSystemStats,
  mockRecentActivity
} from './mockData.js';
import { authService } from './authService.js';

class ApiService {
  constructor() {
    this.baseURL = 'http://localhost:8000'; // Keep for reference
    this.mockDelay = 500; // Simulate network delay
  }

  // Simulate API delay
  delay(ms = this.mockDelay) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Generic error handler
  handleError(error) {
    console.error('API Error:', error);
    throw error;
  }

  // Check authentication
  checkAuth() {
    if (!authService.isAuthenticated()) {
      throw new Error('User not authenticated');
    }
    if (authService.isTokenExpired()) {
      authService.logout();
      throw new Error('Token expired');
    }
  }

  // User Management APIs
  async getProfile() {
    await this.delay();
    this.checkAuth();
    
    const currentUser = authService.getCurrentUser();
    const fullUser = mockUsers.find(u => u.id === currentUser.id);
    
    if (!fullUser) {
      throw new Error('User not found');
    }

    return { ...fullUser, password: undefined }; // Don't return password
  }

  async updateProfile(userData) {
    await this.delay();
    this.checkAuth();
    
    const currentUser = authService.getCurrentUser();
    const userIndex = mockUsers.findIndex(u => u.id === currentUser.id);
    
    if (userIndex === -1) {
      throw new Error('User not found');
    }

    // Update user data
    mockUsers[userIndex] = { ...mockUsers[userIndex], ...userData };
    
    // Update localStorage user data
    const updatedUser = { ...currentUser, ...userData };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    
    return { ...mockUsers[userIndex], password: undefined };
  }

  // Doctors APIs
  async getDoctors() {
    await this.delay();
    return mockDoctors;
  }

  async getDoctorById(id) {
    await this.delay();
    const doctor = mockDoctors.find(d => d.doctor_id === parseInt(id));
    if (!doctor) {
      throw new Error('Doctor not found');
    }
    return doctor;
  }

  // Hospitals APIs
  async getHospitals() {
    await this.delay();
    return mockHospitals;
  }

  async getHospitalById(id) {
    await this.delay();
    const hospital = mockHospitals.find(h => h.hospital_id === parseInt(id));
    if (!hospital) {
      throw new Error('Hospital not found');
    }
    return hospital;
  }

  // Appointments APIs
  async getAppointments() {
    await this.delay();
    this.checkAuth();
    
    const currentUser = authService.getCurrentUser();
    return mockAppointments.filter(apt => apt.patient_id === currentUser.id);
  }

  async createAppointment(appointmentData) {
    await this.delay();
    this.checkAuth();
    
    const currentUser = authService.getCurrentUser();
    
    const newAppointment = {
      appointment_id: mockAppointments.length + 1,
      patient_id: currentUser.id,
      ...appointmentData,
      status: 'pending',
      created_at: new Date().toISOString(),
      appointment_time: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // Tomorrow
    };

    // Add doctor/hospital name based on type and id
    if (appointmentData.type === 'doctor') {
      const doctor = mockDoctors.find(d => d.doctor_id === appointmentData.id);
      if (doctor) {
        newAppointment.doctor_id = doctor.doctor_id;
        newAppointment.doctor_name = doctor.name;
      }
    } else if (appointmentData.type === 'hospital') {
      const hospital = mockHospitals.find(h => h.hospital_id === appointmentData.id);
      if (hospital) {
        newAppointment.hospital_name = hospital.name;
      }
    }

    mockAppointments.push(newAppointment);
    return newAppointment;
  }

  // Medical Records APIs
  async getMedicalRecords() {
    await this.delay();
    this.checkAuth();
    
    const currentUser = authService.getCurrentUser();
    return mockMedicalRecords.filter(record => record.patient_id === currentUser.id);
  }

  async createMedicalRecord(recordData) {
    await this.delay();
    this.checkAuth();
    
    const currentUser = authService.getCurrentUser();
    
    const newRecord = {
      record_id: mockMedicalRecords.length + 1,
      patient_id: currentUser.id,
      ...recordData,
      date: new Date().toISOString()
    };

    mockMedicalRecords.push(newRecord);
    return newRecord;
  }

  // Reminders APIs
  async getReminders() {
    await this.delay();
    this.checkAuth();
    
    const currentUser = authService.getCurrentUser();
    return mockReminders.filter(reminder => reminder.patient_id === currentUser.id);
  }

  async createReminder(reminderData) {
    await this.delay();
    this.checkAuth();
    
    const currentUser = authService.getCurrentUser();
    
    const newReminder = {
      reminder_id: mockReminders.length + 1,
      patient_id: currentUser.id,
      ...reminderData,
      is_active: true,
      created_at: new Date().toISOString()
    };

    mockReminders.push(newReminder);
    return newReminder;
  }

  async updateReminder(id, reminderData) {
    await this.delay();
    this.checkAuth();
    
    const reminderIndex = mockReminders.findIndex(r => r.reminder_id === parseInt(id));
    if (reminderIndex === -1) {
      throw new Error('Reminder not found');
    }

    mockReminders[reminderIndex] = { ...mockReminders[reminderIndex], ...reminderData };
    return mockReminders[reminderIndex];
  }

  async deleteReminder(id) {
    await this.delay();
    this.checkAuth();
    
    const reminderIndex = mockReminders.findIndex(r => r.reminder_id === parseInt(id));
    if (reminderIndex === -1) {
      throw new Error('Reminder not found');
    }

    mockReminders.splice(reminderIndex, 1);
    return { message: 'Reminder deleted successfully' };
  }

  // Admin APIs
  async getSystemStats() {
    await this.delay();
    this.checkAuth();
    
    const currentUser = authService.getCurrentUser();
    if (currentUser.role !== 'admin') {
      throw new Error('Access denied');
    }
    
    return mockSystemStats;
  }

  async getAllUsers() {
    await this.delay();
    this.checkAuth();
    
    const currentUser = authService.getCurrentUser();
    if (currentUser.role !== 'admin') {
      throw new Error('Access denied');
    }
    
    return mockUsers.map(user => ({ ...user, password: undefined }));
  }

  async getAllAppointments() {
    await this.delay();
    this.checkAuth();
    
    const currentUser = authService.getCurrentUser();
    if (currentUser.role !== 'admin') {
      throw new Error('Access denied');
    }
    
    return mockAppointments;
  }

  async getRecentActivity() {
    await this.delay();
    this.checkAuth();
    
    const currentUser = authService.getCurrentUser();
    if (currentUser.role !== 'admin') {
      throw new Error('Access denied');
    }
    
    return mockRecentActivity;
  }

  async updateUserStatus(userId, status) {
    await this.delay();
    this.checkAuth();
    
    const currentUser = authService.getCurrentUser();
    if (currentUser.role !== 'admin') {
      throw new Error('Access denied');
    }
    
    const userIndex = mockUsers.findIndex(u => u.id === parseInt(userId));
    if (userIndex === -1) {
      throw new Error('User not found');
    }

    mockUsers[userIndex].status = status;
    return { ...mockUsers[userIndex], password: undefined };
  }

  async deleteUser(userId) {
    await this.delay();
    this.checkAuth();
    
    const currentUser = authService.getCurrentUser();
    if (currentUser.role !== 'admin') {
      throw new Error('Access denied');
    }
    
    const userIndex = mockUsers.findIndex(u => u.id === parseInt(userId));
    if (userIndex === -1) {
      throw new Error('User not found');
    }

    mockUsers.splice(userIndex, 1);
    return { message: 'User deleted successfully' };
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService;