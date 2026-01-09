import React from 'react';
import { Video } from 'lucide-react';

const DoctorTelemedicine = () => {
  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Video size={28} />
        <h1>Telemedicine</h1>
      </header>
      <p>Start and manage virtual consultations.</p>
    </div>
  );
};

export default DoctorTelemedicine;
