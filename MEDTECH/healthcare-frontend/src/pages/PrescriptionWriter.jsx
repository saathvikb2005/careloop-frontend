import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, Send, Printer, Search, Calendar, User, FileText } from 'lucide-react';
import './PrescriptionWriter.css';

const PrescriptionWriter = ({ patientId, onSave, onClose }) => {
  const [prescription, setPrescription] = useState({
    patientId: patientId || '',
    patientName: '',
    patientAge: '',
    patientGender: '',
    diagnosis: '',
    symptoms: '',
    medications: [],
    instructions: '',
    followUpDate: '',
    tests: [],
    notes: ''
  });

  const [medicationSearch, setMedicationSearch] = useState('');
  const [medicationSuggestions, setMedicationSuggestions] = useState([]);
  const [currentMedication, setCurrentMedication] = useState({
    name: '',
    dosage: '',
    frequency: '',
    duration: '',
    timing: 'after-food',
    instructions: ''
  });

  const commonMedications = [
    'Paracetamol 500mg', 'Amoxicillin 250mg', 'Ibuprofen 400mg',
    'Metformin 500mg', 'Aspirin 75mg', 'Omeprazole 20mg',
    'Cetirizine 10mg', 'Azithromycin 500mg', 'Losartan 50mg'
  ];

  const frequencies = [
    '1-0-0 (Once daily - Morning)',
    '0-1-0 (Once daily - Afternoon)',
    '0-0-1 (Once daily - Evening)',
    '1-0-1 (Twice daily)',
    '1-1-1 (Three times daily)',
    '1-1-1-1 (Four times daily)',
    'SOS (When needed)'
  ];

  useEffect(() => {
    if (patientId) {
      loadPatientDetails(patientId);
    }
  }, [patientId]);

  const loadPatientDetails = async (id) => {
    // Mock data - replace with API call
    setPrescription(prev => ({
      ...prev,
      patientName: 'Rajesh Kumar',
      patientAge: '45',
      patientGender: 'Male'
    }));
  };

  const handleMedicationSearch = (value) => {
    setMedicationSearch(value);
    if (value.length > 1) {
      const suggestions = commonMedications.filter(med =>
        med.toLowerCase().includes(value.toLowerCase())
      );
      setMedicationSuggestions(suggestions);
    } else {
      setMedicationSuggestions([]);
    }
  };

  const addMedication = () => {
    if (!currentMedication.name || !currentMedication.dosage || !currentMedication.frequency) {
      alert('Please fill in medication name, dosage, and frequency');
      return;
    }

    setPrescription({
      ...prescription,
      medications: [...prescription.medications, { ...currentMedication, id: Date.now() }]
    });

    setCurrentMedication({
      name: '',
      dosage: '',
      frequency: '',
      duration: '',
      timing: 'after-food',
      instructions: ''
    });
    setMedicationSearch('');
  };

  const removeMedication = (id) => {
    setPrescription({
      ...prescription,
      medications: prescription.medications.filter(med => med.id !== id)
    });
  };

  const addTest = () => {
    const testName = prompt('Enter test/investigation name:');
    if (testName) {
      setPrescription({
        ...prescription,
        tests: [...prescription.tests, { name: testName, id: Date.now() }]
      });
    }
  };

  const removeTest = (id) => {
    setPrescription({
      ...prescription,
      tests: prescription.tests.filter(test => test.id !== id)
    });
  };

  const handleSavePrescription = async () => {
    try {
      // Save to backend
      const prescriptionData = {
        ...prescription,
        doctorId: localStorage.getItem('userId'),
        createdDate: new Date().toISOString()
      };

      console.log('Saving prescription:', prescriptionData);
      
      if (onSave) {
        onSave(prescriptionData);
      }
      
      alert('Prescription saved successfully!');
    } catch (error) {
      console.error('Failed to save prescription:', error);
      alert('Failed to save prescription');
    }
  };

  const handlePrintPrescription = () => {
    window.print();
  };

  const handleSendToPatient = async () => {
    try {
      // Send via email/SMS
      alert('Prescription sent to patient successfully!');
    } catch (error) {
      console.error('Failed to send prescription:', error);
    }
  };

  return (
    <div className="prescription-writer">
      <div className="prescription-header">
        <h1>Write Prescription</h1>
        <div className="header-actions">
          <button className="action-btn save" onClick={handleSavePrescription}>
            <Save size={20} />
            Save
          </button>
          <button className="action-btn print" onClick={handlePrintPrescription}>
            <Printer size={20} />
            Print
          </button>
          <button className="action-btn send" onClick={handleSendToPatient}>
            <Send size={20} />
            Send
          </button>
        </div>
      </div>

      <div className="prescription-content">
        {/* Patient Details */}
        <div className="section patient-details">
          <h2>Patient Information</h2>
          <div className="details-grid">
            <div className="detail-item">
              <label>Patient Name</label>
              <input
                type="text"
                value={prescription.patientName}
                onChange={(e) => setPrescription({...prescription, patientName: e.target.value})}
                placeholder="Enter patient name"
              />
            </div>
            <div className="detail-item">
              <label>Age</label>
              <input
                type="number"
                value={prescription.patientAge}
                onChange={(e) => setPrescription({...prescription, patientAge: e.target.value})}
                placeholder="Age"
              />
            </div>
            <div className="detail-item">
              <label>Gender</label>
              <select
                value={prescription.patientGender}
                onChange={(e) => setPrescription({...prescription, patientGender: e.target.value})}
              >
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="detail-item">
              <label>Date</label>
              <input
                type="date"
                value={prescription.createdDate || new Date().toISOString().split('T')[0]}
                readOnly
              />
            </div>
          </div>
        </div>

        {/* Diagnosis */}
        <div className="section diagnosis">
          <h2>Diagnosis</h2>
          <input
            type="text"
            value={prescription.diagnosis}
            onChange={(e) => setPrescription({...prescription, diagnosis: e.target.value})}
            placeholder="Enter diagnosis..."
          />
        </div>

        {/* Symptoms */}
        <div className="section symptoms">
          <h2>Symptoms/Complaints</h2>
          <textarea
            value={prescription.symptoms}
            onChange={(e) => setPrescription({...prescription, symptoms: e.target.value})}
            placeholder="Enter patient symptoms and complaints..."
            rows="3"
          />
        </div>

        {/* Medications */}
        <div className="section medications">
          <h2>Medications</h2>
          
          <div className="add-medication">
            <div className="medication-search">
              <Search size={20} />
              <input
                type="text"
                value={medicationSearch}
                onChange={(e) => {
                  handleMedicationSearch(e.target.value);
                  setCurrentMedication({...currentMedication, name: e.target.value});
                }}
                placeholder="Search medication..."
              />
              {medicationSuggestions.length > 0 && (
                <div className="suggestions-dropdown">
                  {medicationSuggestions.map((med, idx) => (
                    <div
                      key={idx}
                      className="suggestion-item"
                      onClick={() => {
                        setCurrentMedication({...currentMedication, name: med});
                        setMedicationSearch(med);
                        setMedicationSuggestions([]);
                      }}
                    >
                      {med}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="medication-details">
              <input
                type="text"
                placeholder="Dosage (e.g., 500mg)"
                value={currentMedication.dosage}
                onChange={(e) => setCurrentMedication({...currentMedication, dosage: e.target.value})}
              />
              
              <select
                value={currentMedication.frequency}
                onChange={(e) => setCurrentMedication({...currentMedication, frequency: e.target.value})}
              >
                <option value="">Select frequency</option>
                {frequencies.map((freq, idx) => (
                  <option key={idx} value={freq}>{freq}</option>
                ))}
              </select>

              <input
                type="text"
                placeholder="Duration (e.g., 5 days)"
                value={currentMedication.duration}
                onChange={(e) => setCurrentMedication({...currentMedication, duration: e.target.value})}
              />

              <select
                value={currentMedication.timing}
                onChange={(e) => setCurrentMedication({...currentMedication, timing: e.target.value})}
              >
                <option value="before-food">Before Food</option>
                <option value="after-food">After Food</option>
                <option value="with-food">With Food</option>
                <option value="empty-stomach">Empty Stomach</option>
              </select>

              <button className="add-btn" onClick={addMedication}>
                <Plus size={20} />
                Add
              </button>
            </div>
          </div>

          {prescription.medications.length > 0 && (
            <div className="medications-list">
              <table>
                <thead>
                  <tr>
                    <th>Medication</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                    <th>Duration</th>
                    <th>Timing</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {prescription.medications.map((med) => (
                    <tr key={med.id}>
                      <td>{med.name}</td>
                      <td>{med.dosage}</td>
                      <td>{med.frequency}</td>
                      <td>{med.duration}</td>
                      <td>{med.timing.replace('-', ' ')}</td>
                      <td>
                        <button className="remove-btn" onClick={() => removeMedication(med.id)}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Tests/Investigations */}
        <div className="section tests">
          <div className="section-header">
            <h2>Tests/Investigations</h2>
            <button className="add-test-btn" onClick={addTest}>
              <Plus size={18} />
              Add Test
            </button>
          </div>
          {prescription.tests.length > 0 && (
            <ul className="tests-list">
              {prescription.tests.map((test) => (
                <li key={test.id}>
                  <FileText size={16} />
                  {test.name}
                  <button onClick={() => removeTest(test.id)}>
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Instructions */}
        <div className="section instructions">
          <h2>Special Instructions</h2>
          <textarea
            value={prescription.instructions}
            onChange={(e) => setPrescription({...prescription, instructions: e.target.value})}
            placeholder="Enter special instructions for the patient..."
            rows="4"
          />
        </div>

        {/* Follow-up */}
        <div className="section follow-up">
          <h2>Follow-up Date</h2>
          <input
            type="date"
            value={prescription.followUpDate}
            onChange={(e) => setPrescription({...prescription, followUpDate: e.target.value})}
            min={new Date().toISOString().split('T')[0]}
          />
        </div>

        {/* Doctor Notes (Private) */}
        <div className="section notes">
          <h2>Private Notes (Not visible to patient)</h2>
          <textarea
            value={prescription.notes}
            onChange={(e) => setPrescription({...prescription, notes: e.target.value})}
            placeholder="Private clinical notes..."
            rows="3"
          />
        </div>
      </div>
    </div>
  );
};

export default PrescriptionWriter;
