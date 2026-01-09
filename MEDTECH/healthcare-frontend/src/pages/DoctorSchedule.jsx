import React from 'react';
import { Calendar } from 'lucide-react';

const DoctorSchedule = () => {
  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ 
        background: 'white', 
        padding: '2rem', 
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <Calendar size={32} color="#3b82f6" />
          <h1 style={{ margin: 0, fontSize: '2rem' }}>My Schedule</h1>
        </div>
        <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>
          View and manage your appointments schedule here.
        </p>
        <div style={{ 
          marginTop: '2rem', 
          padding: '1.5rem', 
          background: '#eff6ff', 
          borderRadius: '8px',
          border: '2px dashed #3b82f6'
        }}>
          <p style={{ margin: 0, textAlign: 'center', color: '#1e40af', fontWeight: '600' }}>
            📅 Schedule view coming soon...
          </p>
        </div>
      </div>
    </div>
  );
};

export default DoctorSchedule;
