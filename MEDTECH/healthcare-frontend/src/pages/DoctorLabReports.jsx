import React from 'react';
import { Microscope } from 'lucide-react';

const DoctorLabReports = () => {
  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ 
        background: 'white', 
        padding: '2rem', 
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <Microscope size={32} color="#10b981" />
          <h1 style={{ margin: 0, fontSize: '2rem' }}>Lab Reports</h1>
        </div>
        <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>
          View and analyze patient lab reports.
        </p>
        <div style={{ 
          marginTop: '2rem', 
          padding: '1.5rem', 
          background: '#d1fae5', 
          borderRadius: '8px',
          border: '2px dashed #10b981'
        }}>
          <p style={{ margin: 0, textAlign: 'center', color: '#047857', fontWeight: '600' }}>
            🔬 Lab reports viewer coming soon...
          </p>
        </div>
      </div>
    </div>
  );
};

export default DoctorLabReports;
