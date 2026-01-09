/**
 * Sample Data Loader
 * Run this in browser console to load sample appointments for testing
 */

import { mockAppointments, mockDoctors } from './mockData';

export const loadSampleAppointments = () => {
  try {
    // Load appointments
    localStorage.setItem('appointments', JSON.stringify(mockAppointments));
    
    // Load doctors
    localStorage.setItem('doctors', JSON.stringify(mockDoctors));
    
    console.log('✅ Sample data loaded successfully!');
    console.log(`📋 ${mockAppointments.length} appointments loaded`);
    console.log(`👨‍⚕️ ${mockDoctors.length} doctors loaded`);
    console.log('\nAppointment breakdown:');
    console.log(`- Pending: ${mockAppointments.filter(a => a.status === 'pending').length}`);
    console.log(`- Confirmed: ${mockAppointments.filter(a => a.status === 'confirmed').length}`);
    console.log(`- Completed: ${mockAppointments.filter(a => a.status === 'completed').length}`);
    console.log(`- Cancelled: ${mockAppointments.filter(a => a.status === 'cancelled').length}`);
    console.log('\nAppointment types:');
    console.log(`- Video: ${mockAppointments.filter(a => a.appointment_type === 'video').length}`);
    console.log(`- In-Person: ${mockAppointments.filter(a => a.appointment_type === 'in-person').length}`);
    console.log(`- Phone: ${mockAppointments.filter(a => a.appointment_type === 'phone').length}`);
    
    return true;
  } catch (error) {
    console.error('❌ Error loading sample data:', error);
    return false;
  }
};

export const clearAllData = () => {
  try {
    localStorage.removeItem('appointments');
    localStorage.removeItem('doctors');
    localStorage.removeItem('healthRecords');
    localStorage.removeItem('vaccinations');
    localStorage.removeItem('labResults');
    localStorage.removeItem('insuranceCards');
    localStorage.removeItem('telemedicineDocuments');
    
    console.log('🗑️ All sample data cleared from localStorage');
    return true;
  } catch (error) {
    console.error('❌ Error clearing data:', error);
    return false;
  }
};

// Auto-load on import (optional - uncomment to enable)
// loadSampleAppointments();
