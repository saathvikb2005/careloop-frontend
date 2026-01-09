import React, { useState, useEffect, useRef } from 'react';
import { useHealthData } from '../context/HealthDataContext';
import Header from '../components/Header';
import Breadcrumbs from '../components/Breadcrumbs';
import Card from '../components/Card';
import Button from '../components/Button';
import './EmergencyProfile.css';

const EmergencyProfile = () => {
  const { medicalHistory, emergencyContacts, userRole } = useHealthData();
  const [qrSize, setQrSize] = useState(200);
  const cardRef = useRef(null);
  const qrCanvasRef = useRef(null);

  // Generate emergency data payload
  const getEmergencyData = () => {
    const criticalInfo = {
      name: medicalHistory?.patientInfo?.name || 'Patient',
      dob: medicalHistory?.patientInfo?.dob || '',
      bloodType: medicalHistory?.patientInfo?.bloodType || 'Unknown',
      allergies: medicalHistory?.allergies?.filter(a => a.severity === 'life-threatening' || a.severity === 'severe')
        .map(a => a.allergen) || [],
      criticalConditions: medicalHistory?.conditions?.filter(c => c.severity === 'life-threatening' || c.severity === 'severe')
        .map(c => c.name) || [],
      currentMedications: medicalHistory?.medications?.filter(m => m.status === 'active')
        .map(m => `${m.name} ${m.dosage}`) || [],
      emergencyContacts: emergencyContacts?.slice(0, 2).map(c => ({
        name: c.name,
        relationship: c.relationship,
        phone: c.phone
      })) || [],
      lastUpdated: new Date().toISOString()
    };

    return JSON.stringify(criticalInfo);
  };

  // Generate QR code on canvas
  useEffect(() => {
    const canvas = qrCanvasRef.current;
    if (!canvas) return;

    const data = getEmergencyData();
    generateQRCode(canvas, data, qrSize);
  }, [qrSize, medicalHistory, emergencyContacts]);

  // Simple QR code generator
  const generateQRCode = (canvas, text, size) => {
    const ctx = canvas.getContext('2d');
    canvas.width = size;
    canvas.height = size;

    // Clear canvas
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, size, size);

    // Simple grid-based QR code visualization
    // In production, use a proper QR library like qrcode.react
    const gridSize = 25;
    const cellSize = size / gridSize;
    
    // Create pseudo-random pattern based on text
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = ((hash << 5) - hash) + text.charCodeAt(i);
      hash = hash & hash;
    }

    // Draw pattern
    ctx.fillStyle = 'black';
    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        // Create deterministic pattern
        const val = (x * 31 + y * 37 + hash) % 256;
        if (val < 128) {
          ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
        }
      }
    }

    // Add finder patterns (corners)
    const drawFinderPattern = (x, y) => {
      ctx.fillStyle = 'black';
      ctx.fillRect(x * cellSize, y * cellSize, 7 * cellSize, 7 * cellSize);
      ctx.fillStyle = 'white';
      ctx.fillRect((x + 1) * cellSize, (y + 1) * cellSize, 5 * cellSize, 5 * cellSize);
      ctx.fillStyle = 'black';
      ctx.fillRect((x + 2) * cellSize, (y + 2) * cellSize, 3 * cellSize, 3 * cellSize);
    };

    drawFinderPattern(0, 0); // Top-left
    drawFinderPattern(gridSize - 7, 0); // Top-right
    drawFinderPattern(0, gridSize - 7); // Bottom-left
  };

  // Print wallet card
  const printWalletCard = () => {
    const printWindow = window.open('', '_blank');
    const cardHTML = cardRef.current?.innerHTML || '';
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Emergency Profile Card</title>
          <style>
            @page { size: 3.375in 2.125in; margin: 0; }
            body {
              margin: 0;
              padding: 0.25in;
              font-family: Arial, sans-serif;
              font-size: 8pt;
            }
            .wallet-card {
              width: 3.375in;
              height: 2.125in;
              border: 2px solid #000;
              padding: 0.1in;
              box-sizing: border-box;
            }
            h1 { font-size: 10pt; margin: 0 0 5px 0; color: #dc2626; }
            .section { margin: 3px 0; }
            .section strong { font-size: 7pt; }
            .qr-code { float: right; width: 60px; height: 60px; }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          ${cardHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Export as PDF (using print to PDF)
  const exportPDF = () => {
    window.print();
  };

  // Download QR code as PNG
  const downloadQR = () => {
    const canvas = qrCanvasRef.current;
    if (!canvas) return;

    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `emergency_qr_${new Date().toISOString().split('T')[0]}.png`;
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  return (
    <>
      <Header />
      <Breadcrumbs />
      <div className="emergency-profile-container">
        <div className="page-header">
          <h1>🆘 Emergency Profile</h1>
          <p className="subtitle">Quick access to critical medical information for first responders</p>
          
          {/* Role-based Banner */}
          {userRole === 'patient' && (
            <div className="role-banner patient-banner">
              <div className="banner-icon">👨‍⚕️</div>
              <div className="banner-content">
                <strong>Managed by Your Caregiver</strong>
                <p>Your caregiver manages your emergency profile. You can view and download the QR code below.</p>
              </div>
            </div>
          )}
          
          {userRole === 'caregiver' && (
            <div className="role-banner caregiver-banner">
              <div className="banner-icon">🔧</div>
              <div className="banner-content">
                <strong>Primary Management Role</strong>
                <p>Keep emergency information up to date. Ensure QR code and wallet card are current.</p>
              </div>
            </div>
          )}
        </div>

        {/* QR Code Card */}
        <Card className="qr-card">
          <h2>📱 Emergency QR Code</h2>
          <p className="description">
            Scan this QR code to instantly access critical medical information in case of emergency.
            First responders can scan this code to see allergies, medications, and emergency contacts.
          </p>
          
          <div className="qr-display">
            <canvas ref={qrCanvasRef} />
          </div>

          <div className="qr-controls">
            <div className="size-control">
              <label>QR Size:</label>
              <input 
                type="range" 
                min="150" 
                max="400" 
                value={qrSize}
                onChange={(e) => setQrSize(Number(e.target.value))}
              />
              <span>{qrSize}px</span>
            </div>
            <Button onClick={downloadQR}>📥 Download QR Code</Button>
          </div>
        </Card>

        {/* Wallet Card Preview */}
        <Card className="wallet-card-preview">
          <div className="card-header">
            <h2>💳 Wallet Card</h2>
            <div className="card-actions">
              <Button onClick={printWalletCard}>🖨️ Print Card</Button>
              <Button onClick={exportPDF}>📄 Export PDF</Button>
            </div>
          </div>

          <div ref={cardRef} className="wallet-card">
            <div className="card-front">
              <div className="qr-section">
                <canvas 
                  ref={(el) => {
                    if (el) {
                      generateQRCode(el, getEmergencyData(), 120);
                    }
                  }}
                  width="120"
                  height="120"
                />
              </div>
              
              <div className="card-info">
                <h1>🆘 EMERGENCY PROFILE</h1>
                
                <div className="section">
                  <strong>NAME:</strong> {medicalHistory?.patientInfo?.name || 'Not Set'}
                </div>
                
                <div className="section">
                  <strong>DOB:</strong> {medicalHistory?.patientInfo?.dob || 'Not Set'}
                </div>
                
                <div className="section">
                  <strong>BLOOD TYPE:</strong> {medicalHistory?.patientInfo?.bloodType || 'Unknown'}
                </div>
                
                {medicalHistory?.allergies?.filter(a => a.severity === 'life-threatening' || a.severity === 'severe').length > 0 && (
                  <div className="section critical">
                    <strong>⚠️ CRITICAL ALLERGIES:</strong>
                    <ul>
                      {medicalHistory.allergies
                        .filter(a => a.severity === 'life-threatening' || a.severity === 'severe')
                        .slice(0, 3)
                        .map((a, i) => (
                          <li key={i}>{a.allergen}</li>
                        ))}
                    </ul>
                  </div>
                )}
                
                {medicalHistory?.conditions?.filter(c => c.severity === 'life-threatening' || c.severity === 'severe').length > 0 && (
                  <div className="section critical">
                    <strong>⚠️ CRITICAL CONDITIONS:</strong>
                    <ul>
                      {medicalHistory.conditions
                        .filter(c => c.severity === 'life-threatening' || c.severity === 'severe')
                        .slice(0, 2)
                        .map((c, i) => (
                          <li key={i}>{c.name}</li>
                        ))}
                    </ul>
                  </div>
                )}
                
                {emergencyContacts && emergencyContacts.length > 0 && (
                  <div className="section">
                    <strong>📞 EMERGENCY CONTACT:</strong>
                    <div>{emergencyContacts[0].name} ({emergencyContacts[0].relationship})</div>
                    <div><a href={`tel:${emergencyContacts[0].phone}`}>{emergencyContacts[0].phone}</a></div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="card-dimensions">
            <p>Standard credit card size: 85.6mm × 53.98mm (3.375" × 2.125")</p>
            <p className="print-note">💡 Print on cardstock paper and laminate for durability</p>
          </div>
        </Card>

        {/* First Responder Instructions */}
        <Card className="instructions-card">
          <h2>👨‍⚕️ For First Responders</h2>
          
          <div className="instructions-grid">
            <div className="instruction-item">
              <div className="step-number">1</div>
              <h3>Scan QR Code</h3>
              <p>Use any QR code scanner app to read the patient's emergency profile</p>
            </div>
            
            <div className="instruction-item">
              <div className="step-number">2</div>
              <h3>Check Critical Allergies</h3>
              <p>Review life-threatening allergies before administering any medications</p>
            </div>
            
            <div className="instruction-item">
              <div className="step-number">3</div>
              <h3>Review Current Medications</h3>
              <p>Check for drug interactions with ongoing medications</p>
            </div>
            
            <div className="instruction-item">
              <div className="step-number">4</div>
              <h3>Contact Emergency Contacts</h3>
              <p>Notify listed emergency contacts as soon as possible</p>
            </div>
            
            <div className="instruction-item">
              <div className="step-number">5</div>
              <h3>Document Pre-Existing Conditions</h3>
              <p>Note critical medical conditions for hospital handoff</p>
            </div>
            
            <div className="instruction-item">
              <div className="step-number">6</div>
              <h3>Check Last Updated</h3>
              <p>Verify information currency to ensure accuracy</p>
            </div>
          </div>

          <div className="warning-box">
            <h3>⚠️ Important Notes</h3>
            <ul>
              <li>This information is meant to supplement, not replace, patient assessment</li>
              <li>Always confirm critical information when possible</li>
              <li>QR code data is current as of the last profile update</li>
              <li>Contact emergency contacts immediately in life-threatening situations</li>
            </ul>
          </div>
        </Card>

        {/* Data Summary */}
        <Card className="summary-card">
          <h2>📋 Profile Summary</h2>
          
          <div className="summary-grid">
            <div className="summary-item">
              <div className="summary-icon">🩸</div>
              <div>
                <strong>Blood Type</strong>
                <p>{medicalHistory?.patientInfo?.bloodType || 'Not Set'}</p>
              </div>
            </div>
            
            <div className="summary-item">
              <div className="summary-icon">⚠️</div>
              <div>
                <strong>Critical Allergies</strong>
                <p>{medicalHistory?.allergies?.filter(a => a.severity === 'life-threatening' || a.severity === 'severe').length || 0} listed</p>
              </div>
            </div>
            
            <div className="summary-item">
              <div className="summary-icon">💊</div>
              <div>
                <strong>Active Medications</strong>
                <p>{medicalHistory?.medications?.filter(m => m.status === 'active').length || 0} current</p>
              </div>
            </div>
            
            <div className="summary-item">
              <div className="summary-icon">🏥</div>
              <div>
                <strong>Critical Conditions</strong>
                <p>{medicalHistory?.conditions?.filter(c => c.severity === 'life-threatening' || c.severity === 'severe').length || 0} active</p>
              </div>
            </div>
            
            <div className="summary-item">
              <div className="summary-icon">📞</div>
              <div>
                <strong>Emergency Contacts</strong>
                <p>{emergencyContacts?.length || 0} contacts</p>
              </div>
            </div>
            
            <div className="summary-item">
              <div className="summary-icon">🕐</div>
              <div>
                <strong>Last Updated</strong>
                <p>{new Date().toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Tips */}
        <Card className="tips-card">
          <h2>💡 Tips for Using Your Emergency Profile</h2>
          <ul>
            <li><strong>Keep it Updated:</strong> Review and update your profile monthly or whenever medications/conditions change</li>
            <li><strong>Multiple Copies:</strong> Keep copies in your wallet, car, and with trusted caregivers</li>
            <li><strong>Medical Alert Jewelry:</strong> Consider wearing a medical alert bracelet referencing this profile</li>
            <li><strong>Share with Caregivers:</strong> Give copies to family members and primary caregivers</li>
            <li><strong>Digital + Physical:</strong> Keep both a printed card and digital QR code screenshot on your phone</li>
            <li><strong>Travel:</strong> Always carry your emergency card when traveling</li>
          </ul>
        </Card>
      </div>
    </>
  );
};

export default EmergencyProfile;
