import React from 'react';
import { FileText } from 'lucide-react';

const DoctorPrescriptions = () => {
  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ 
        background: 'white', 
        padding: '2rem', 
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <FileText size={32} color="#8b5cf6" />
          <h1 style={{ margin: 0, fontSize: '2rem' }}>Prescriptions</h1>
        </div>
        <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>
          Create and manage patient prescriptions.
        </p>
        <div style={{ 
          marginTop: '2rem', 
          padding: '1.5rem', 
          background: '#f5f3ff', 
          borderRadius: '8px',
          border: '2px dashed #8b5cf6'
        }}>
          <p style={{ margin: 0, textAlign: 'center', color: '#6d28d9', fontWeight: '600' }}>
            💊 Prescription management coming soon...
          </p>
        </div>
      </div>
    </div>
  );
};

export default DoctorPrescriptions;
