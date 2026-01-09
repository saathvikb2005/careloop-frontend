import React, { useState, useEffect } from 'react';
import { useHealthData } from '../context/HealthDataContext';
import Card from './Card';
import Button from './Button';
import './MedicationTracker.css';

const MedicationTracker = () => {
  const { medicalHistory, addMedication, updateMedicalHistory } = useHealthData();
  const [showAddForm, setShowAddForm] = useState(false);
  const [medicationLogs, setMedicationLogs] = useState({});
  const [reminderEnabled, setReminderEnabled] = useState(false);
  
  const [newMedication, setNewMedication] = useState({
    name: '',
    dosage: '',
    frequency: 'once daily',
    timeOfDay: 'morning',
    startDate: new Date().toISOString().split('T')[0],
    prescribedBy: '',
    refillDate: '',
    pillsRemaining: ''
  });

  // Load medication logs from localStorage
  useEffect(() => {
    const savedLogs = localStorage.getItem('careloop_medication_logs');
    if (savedLogs) {
      setMedicationLogs(JSON.parse(savedLogs));
    }
  }, []);

  // Save medication logs to localStorage
  useEffect(() => {
    localStorage.setItem('careloop_medication_logs', JSON.stringify(medicationLogs));
  }, [medicationLogs]);

  // Calculate adherence percentage
  const calculateAdherence = (medicationId) => {
    const logs = medicationLogs[medicationId] || {};
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    let expectedDoses = 0;
    let takenDoses = 0;

    for (let d = new Date(thirtyDaysAgo); d <= today; d.setDate(d.getDate() + 1)) {
      const dateKey = d.toISOString().split('T')[0];
      expectedDoses++;
      if (logs[dateKey]?.taken) {
        takenDoses++;
      }
    }

    return expectedDoses > 0 ? Math.round((takenDoses / expectedDoses) * 100) : 0;
  };

  // Mark medication as taken
  const markAsTaken = (medicationId, timeOfDay) => {
    const today = new Date().toISOString().split('T')[0];
    setMedicationLogs(prev => ({
      ...prev,
      [medicationId]: {
        ...prev[medicationId],
        [today]: {
          taken: true,
          time: new Date().toLocaleTimeString(),
          timeOfDay
        }
      }
    }));

    // Show notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Medication Taken ✅', {
        body: `${getMedicationName(medicationId)} marked as taken`,
        icon: '/icons/medication.png'
      });
    }
  };

  // Get medication name by ID
  const getMedicationName = (medicationId) => {
    const med = medicalHistory.medications?.find(m => m.id === medicationId);
    return med ? med.name : 'Medication';
  };

  // Check if medication is taken today
  const isTakenToday = (medicationId) => {
    const today = new Date().toISOString().split('T')[0];
    return medicationLogs[medicationId]?.[today]?.taken || false;
  };

  // Calculate days until refill
  const daysUntilRefill = (refillDate) => {
    if (!refillDate) return null;
    const today = new Date();
    const refill = new Date(refillDate);
    const diffTime = refill - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Handle add medication
  const handleAddMedication = () => {
    if (newMedication.name && newMedication.dosage) {
      addMedication({
        ...newMedication,
        id: `med_${Date.now()}`
      });
      setNewMedication({
        name: '',
        dosage: '',
        frequency: 'once daily',
        timeOfDay: 'morning',
        startDate: new Date().toISOString().split('T')[0],
        prescribedBy: '',
        refillDate: '',
        pillsRemaining: ''
      });
      setShowAddForm(false);
    }
  };

  // Request notification permission
  const enableReminders = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          setReminderEnabled(true);
          alert('✅ Medication reminders enabled! You\'ll receive notifications at scheduled times.');
        }
      });
    }
  };

  // Group medications by time of day
  const groupedMedications = {
    morning: medicalHistory.medications?.filter(m => m.timeOfDay === 'morning') || [],
    afternoon: medicalHistory.medications?.filter(m => m.timeOfDay === 'afternoon') || [],
    evening: medicalHistory.medications?.filter(m => m.timeOfDay === 'evening') || [],
    night: medicalHistory.medications?.filter(m => m.timeOfDay === 'night') || []
  };

  return (
    <div className="medication-tracker">
      {/* Header with Statistics */}
      <Card className="stats-card">
        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-value">{medicalHistory.medications?.length || 0}</div>
            <div className="stat-label">Active Medications</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">
              {medicalHistory.medications?.reduce((acc, med) => {
                return acc + (isTakenToday(med.id) ? 1 : 0);
              }, 0) || 0}
            </div>
            <div className="stat-label">Taken Today</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">
              {medicalHistory.medications?.length > 0
                ? Math.round(
                    medicalHistory.medications.reduce((acc, med) => 
                      acc + calculateAdherence(med.id), 0
                    ) / medicalHistory.medications.length
                  )
                : 0}%
            </div>
            <div className="stat-label">Adherence (30 days)</div>
          </div>
          <div className="stat-item">
            <Button 
              size="small" 
              onClick={enableReminders}
              variant={reminderEnabled ? 'success' : 'primary'}
            >
              {reminderEnabled ? '🔔 Reminders On' : '🔕 Enable Reminders'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Add Medication Button */}
      {!showAddForm && (
        <Button onClick={() => setShowAddForm(true)} fullWidth>
          + Add Medication
        </Button>
      )}

      {/* Add Medication Form */}
      {showAddForm && (
        <Card className="add-medication-form">
          <h3>Add New Medication</h3>
          <div className="form-grid">
            <input
              type="text"
              placeholder="Medication name *"
              value={newMedication.name}
              onChange={(e) => setNewMedication({ ...newMedication, name: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Dosage (e.g., 50mg) *"
              value={newMedication.dosage}
              onChange={(e) => setNewMedication({ ...newMedication, dosage: e.target.value })}
              required
            />
            <select
              value={newMedication.frequency}
              onChange={(e) => setNewMedication({ ...newMedication, frequency: e.target.value })}
            >
              <option value="once daily">Once Daily</option>
              <option value="twice daily">Twice Daily</option>
              <option value="three times daily">Three Times Daily</option>
              <option value="four times daily">Four Times Daily</option>
              <option value="every other day">Every Other Day</option>
              <option value="weekly">Weekly</option>
              <option value="as needed">As Needed</option>
            </select>
            <select
              value={newMedication.timeOfDay}
              onChange={(e) => setNewMedication({ ...newMedication, timeOfDay: e.target.value })}
            >
              <option value="morning">Morning</option>
              <option value="afternoon">Afternoon</option>
              <option value="evening">Evening</option>
              <option value="night">Night</option>
            </select>
            <input
              type="date"
              value={newMedication.startDate}
              onChange={(e) => setNewMedication({ ...newMedication, startDate: e.target.value })}
            />
            <input
              type="text"
              placeholder="Prescribed by"
              value={newMedication.prescribedBy}
              onChange={(e) => setNewMedication({ ...newMedication, prescribedBy: e.target.value })}
            />
            <input
              type="date"
              placeholder="Refill date"
              value={newMedication.refillDate}
              onChange={(e) => setNewMedication({ ...newMedication, refillDate: e.target.value })}
            />
            <input
              type="number"
              placeholder="Pills remaining"
              value={newMedication.pillsRemaining}
              onChange={(e) => setNewMedication({ ...newMedication, pillsRemaining: e.target.value })}
            />
          </div>
          <div className="form-actions">
            <Button onClick={handleAddMedication}>Add Medication</Button>
            <Button variant="ghost" onClick={() => setShowAddForm(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      {/* Medication Schedule Grid */}
      <div className="schedule-grid">
        {/* Morning */}
        <Card className="time-slot morning">
          <div className="time-slot-header">
            <h3>🌅 Morning</h3>
            <span className="pill-count">{groupedMedications.morning.length} medications</span>
          </div>
          <div className="medications-list">
            {groupedMedications.morning.length === 0 ? (
              <p className="empty-state">No morning medications</p>
            ) : (
              groupedMedications.morning.map(med => (
                <div key={med.id} className={`medication-card ${isTakenToday(med.id) ? 'taken' : ''}`}>
                  <div className="medication-info">
                    <h4>{med.name}</h4>
                    <p className="dosage">{med.dosage}</p>
                    <p className="frequency">{med.frequency}</p>
                    {med.refillDate && (
                      <p className={`refill-reminder ${daysUntilRefill(med.refillDate) <= 7 ? 'urgent' : ''}`}>
                        Refill in {daysUntilRefill(med.refillDate)} days
                      </p>
                    )}
                    <div className="adherence-bar">
                      <div 
                        className="adherence-fill" 
                        style={{ width: `${calculateAdherence(med.id)}%` }}
                      />
                      <span className="adherence-text">{calculateAdherence(med.id)}% adherence</span>
                    </div>
                  </div>
                  <Button
                    variant={isTakenToday(med.id) ? 'success' : 'primary'}
                    size="small"
                    onClick={() => markAsTaken(med.id, 'morning')}
                    disabled={isTakenToday(med.id)}
                  >
                    {isTakenToday(med.id) ? '✅ Taken' : 'Mark as Taken'}
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Afternoon */}
        <Card className="time-slot afternoon">
          <div className="time-slot-header">
            <h3>☀️ Afternoon</h3>
            <span className="pill-count">{groupedMedications.afternoon.length} medications</span>
          </div>
          <div className="medications-list">
            {groupedMedications.afternoon.length === 0 ? (
              <p className="empty-state">No afternoon medications</p>
            ) : (
              groupedMedications.afternoon.map(med => (
                <div key={med.id} className={`medication-card ${isTakenToday(med.id) ? 'taken' : ''}`}>
                  <div className="medication-info">
                    <h4>{med.name}</h4>
                    <p className="dosage">{med.dosage}</p>
                    <p className="frequency">{med.frequency}</p>
                    {med.refillDate && (
                      <p className={`refill-reminder ${daysUntilRefill(med.refillDate) <= 7 ? 'urgent' : ''}`}>
                        Refill in {daysUntilRefill(med.refillDate)} days
                      </p>
                    )}
                    <div className="adherence-bar">
                      <div 
                        className="adherence-fill" 
                        style={{ width: `${calculateAdherence(med.id)}%` }}
                      />
                      <span className="adherence-text">{calculateAdherence(med.id)}% adherence</span>
                    </div>
                  </div>
                  <Button
                    variant={isTakenToday(med.id) ? 'success' : 'primary'}
                    size="small"
                    onClick={() => markAsTaken(med.id, 'afternoon')}
                    disabled={isTakenToday(med.id)}
                  >
                    {isTakenToday(med.id) ? '✅ Taken' : 'Mark as Taken'}
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Evening */}
        <Card className="time-slot evening">
          <div className="time-slot-header">
            <h3>🌆 Evening</h3>
            <span className="pill-count">{groupedMedications.evening.length} medications</span>
          </div>
          <div className="medications-list">
            {groupedMedications.evening.length === 0 ? (
              <p className="empty-state">No evening medications</p>
            ) : (
              groupedMedications.evening.map(med => (
                <div key={med.id} className={`medication-card ${isTakenToday(med.id) ? 'taken' : ''}`}>
                  <div className="medication-info">
                    <h4>{med.name}</h4>
                    <p className="dosage">{med.dosage}</p>
                    <p className="frequency">{med.frequency}</p>
                    {med.refillDate && (
                      <p className={`refill-reminder ${daysUntilRefill(med.refillDate) <= 7 ? 'urgent' : ''}`}>
                        Refill in {daysUntilRefill(med.refillDate)} days
                      </p>
                    )}
                    <div className="adherence-bar">
                      <div 
                        className="adherence-fill" 
                        style={{ width: `${calculateAdherence(med.id)}%` }}
                      />
                      <span className="adherence-text">{calculateAdherence(med.id)}% adherence</span>
                    </div>
                  </div>
                  <Button
                    variant={isTakenToday(med.id) ? 'success' : 'primary'}
                    size="small"
                    onClick={() => markAsTaken(med.id, 'evening')}
                    disabled={isTakenToday(med.id)}
                  >
                    {isTakenToday(med.id) ? '✅ Taken' : 'Mark as Taken'}
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Night */}
        <Card className="time-slot night">
          <div className="time-slot-header">
            <h3>🌙 Night</h3>
            <span className="pill-count">{groupedMedications.night.length} medications</span>
          </div>
          <div className="medications-list">
            {groupedMedications.night.length === 0 ? (
              <p className="empty-state">No night medications</p>
            ) : (
              groupedMedications.night.map(med => (
                <div key={med.id} className={`medication-card ${isTakenToday(med.id) ? 'taken' : ''}`}>
                  <div className="medication-info">
                    <h4>{med.name}</h4>
                    <p className="dosage">{med.dosage}</p>
                    <p className="frequency">{med.frequency}</p>
                    {med.refillDate && (
                      <p className={`refill-reminder ${daysUntilRefill(med.refillDate) <= 7 ? 'urgent' : ''}`}>
                        Refill in {daysUntilRefill(med.refillDate)} days
                      </p>
                    )}
                    <div className="adherence-bar">
                      <div 
                        className="adherence-fill" 
                        style={{ width: `${calculateAdherence(med.id)}%` }}
                      />
                      <span className="adherence-text">{calculateAdherence(med.id)}% adherence</span>
                    </div>
                  </div>
                  <Button
                    variant={isTakenToday(med.id) ? 'success' : 'primary'}
                    size="small"
                    onClick={() => markAsTaken(med.id, 'night')}
                    disabled={isTakenToday(med.id)}
                  >
                    {isTakenToday(med.id) ? '✅ Taken' : 'Mark as Taken'}
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default MedicationTracker;
