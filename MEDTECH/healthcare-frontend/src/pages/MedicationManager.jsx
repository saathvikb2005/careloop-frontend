import React, { useState, useEffect } from 'react';
import { Pill, Clock, Bell, AlertTriangle, CheckCircle, Plus, Phone } from 'lucide-react';
import './MedicationManager.css';

const MedicationManager = () => {
  const [medications, setMedications] = useState([]);
  const [upcomingDoses, setUpcomingDoses] = useState([]);
  const [autoReminders, setAutoReminders] = useState(true);
  const [reminderEscalation, setReminderEscalation] = useState(true);
  const [refillAlerts, setRefillAlerts] = useState(true);
  const [interactionWarnings, setInteractionWarnings] = useState([]);

  useEffect(() => {
    loadMedications();
    setupAutoReminders();
    checkRefillDates();
    checkDrugInteractions();
  }, []);

  const setupAutoReminders = () => {
    if (!autoReminders) return;

    // Check every minute for upcoming doses
    const interval = setInterval(() => {
      checkUpcomingDoses();
    }, 60000);

    return () => clearInterval(interval);
  };

  const checkUpcomingDoses = () => {
    const now = new Date();
    const upcoming = medications.filter(med => {
      const doseTime = new Date(med.nextDose);
      const timeDiff = doseTime - now;
      return timeDiff > 0 && timeDiff <= 15 * 60 * 1000; // 15 minutes
    });

    upcoming.forEach(med => {
      sendMedicationReminder(med);
    });

    setUpcomingDoses(upcoming);
  };

  const sendMedicationReminder = async (medication) => {
    // Push notification
    if ('Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification('💊 Medication Reminder', {
        body: `Time to take ${medication.name}`,
        icon: '/pill-icon.png',
        requireInteraction: true,
        actions: [
          { action: 'taken', title: 'Taken' },
          { action: 'snooze', title: 'Remind me in 10 min' }
        ]
      });

      notification.onclick = () => {
        window.focus();
        markAsTaken(medication.id);
      };
    }

    // Escalation: If not acknowledged in 10 minutes, call caregiver
    if (reminderEscalation) {
      setTimeout(async () => {
        const taken = await checkIfTaken(medication.id);
        if (!taken) {
          await escalateToCaregiver(medication);
        }
      }, 10 * 60 * 1000);
    }
  };

  const escalateToCaregiver = async (medication) => {
    try {
      await fetch('/api/caregiver/medication-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: localStorage.getItem('userId'),
          medication: medication.name,
          timestamp: new Date().toISOString(),
          alertType: 'missed_dose'
        })
      });

      // Also send SMS if configured
      await sendSMSReminder(medication);
    } catch (error) {
      console.error('Escalation failed:', error);
    }
  };

  const sendSMSReminder = async (medication) => {
    try {
      await fetch('/api/sms/medication-reminder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: localStorage.getItem('userId'),
          message: `REMINDER: Time to take ${medication.name}. Reply TAKEN when complete.`
        })
      });
    } catch (error) {
      console.error('SMS failed:', error);
    }
  };

  const checkRefillDates = () => {
    if (!refillAlerts) return;

    const needsRefill = medications.filter(med => {
      const daysRemaining = calculateDaysRemaining(med);
      return daysRemaining <= 7 && daysRemaining > 0;
    });

    needsRefill.forEach(med => {
      sendRefillAlert(med);
    });
  };

  const calculateDaysRemaining = (medication) => {
    const dailyDoses = medication.frequency; // e.g., 2 times per day
    const pillsRemaining = medication.quantity;
    return Math.floor(pillsRemaining / dailyDoses);
  };

  const sendRefillAlert = async (medication) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('🔄 Refill Reminder', {
        body: `${medication.name} is running low. ${calculateDaysRemaining(medication)} days remaining.`,
        icon: '/refill-icon.png'
      });
    }
  };

  const checkDrugInteractions = async () => {
    try {
      const response = await fetch('/api/medications/check-interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medications: medications.map(m => m.name)
        })
      });

      const interactions = await response.json();
      setInteractionWarnings(interactions);

      // Auto-notify if critical interactions found
      if (interactions.some(i => i.severity === 'high')) {
        notifyDoctorOfInteractions(interactions);
      }
    } catch (error) {
      console.error('Interaction check failed:', error);
    }
  };

  const notifyDoctorOfInteractions = async (interactions) => {
    try {
      await fetch('/api/doctor/notify-interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: localStorage.getItem('userId'),
          interactions: interactions,
          timestamp: new Date().toISOString()
        })
      });
    } catch (error) {
      console.error('Doctor notification failed:', error);
    }
  };

  const markAsTaken = async (medicationId) => {
    try {
      await fetch('/api/medications/mark-taken', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicationId,
          timestamp: new Date().toISOString()
        })
      });

      // Update local state
      setMedications(prev => prev.map(med => 
        med.id === medicationId 
          ? { ...med, lastTaken: new Date(), taken: true }
          : med
      ));
    } catch (error) {
      console.error('Failed to mark as taken:', error);
    }
  };

  const loadMedications = async () => {
    // Mock data - replace with API call
    setMedications([
      {
        id: 1,
        name: 'Metformin',
        dosage: '500mg',
        frequency: 2,
        times: ['09:00', '21:00'],
        quantity: 28,
        nextDose: new Date(Date.now() + 30 * 60 * 1000),
        taken: false
      },
      {
        id: 2,
        name: 'Lisinopril',
        dosage: '10mg',
        frequency: 1,
        times: ['09:00'],
        quantity: 15,
        nextDose: new Date(Date.now() + 45 * 60 * 1000),
        taken: false
      }
    ]);
  };

  return (
    <div className="medication-manager">
      <div className="manager-header">
        <h1>My Medications</h1>
        <button className="add-med-btn">
          <Plus size={20} />
          Add Medication
        </button>
      </div>

      {/* Automation Settings */}
      <div className="automation-panel">
        <h3>Smart Reminders</h3>
        <div className="settings-toggles">
          <label>
            <input
              type="checkbox"
              checked={autoReminders}
              onChange={(e) => setAutoReminders(e.target.checked)}
            />
            <span>Auto-remind me before each dose</span>
          </label>
          <label>
            <input
              type="checkbox"
              checked={reminderEscalation}
              onChange={(e) => setReminderEscalation(e.target.checked)}
            />
            <span>Notify caregiver if I miss a dose</span>
          </label>
          <label>
            <input
              type="checkbox"
              checked={refillAlerts}
              onChange={(e) => setRefillAlerts(e.target.checked)}
            />
            <span>Alert me when refills are needed</span>
          </label>
        </div>
      </div>

      {/* Interaction Warnings */}
      {interactionWarnings.length > 0 && (
        <div className="interaction-warnings">
          <h3>
            <AlertTriangle size={24} color="#e74c3c" />
            Drug Interaction Warnings
          </h3>
          {interactionWarnings.map((warning, idx) => (
            <div key={idx} className={`warning-card severity-${warning.severity}`}>
              <strong>{warning.drugs.join(' + ')}</strong>
              <p>{warning.description}</p>
              <button onClick={() => window.location.href = 'tel:doctor'}>
                <Phone size={16} />
                Call Doctor
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Medication List */}
      <div className="medications-list">
        {medications.map(med => (
          <div key={med.id} className="medication-card">
            <div className="med-header">
              <Pill size={32} color="#3498db" />
              <div>
                <h3>{med.name}</h3>
                <p>{med.dosage}</p>
              </div>
              {med.taken ? (
                <CheckCircle size={32} color="#27ae60" />
              ) : (
                <Bell size={32} color="#f39c12" />
              )}
            </div>

            <div className="med-schedule">
              <Clock size={20} />
              <span>Times: {med.times.join(', ')}</span>
            </div>

            <div className="med-supply">
              <span className={calculateDaysRemaining(med) <= 7 ? 'low-supply' : ''}>
                {med.quantity} pills remaining ({calculateDaysRemaining(med)} days)
              </span>
            </div>

            {!med.taken && (
              <button 
                className="take-now-btn"
                onClick={() => markAsTaken(med.id)}
              >
                <CheckCircle size={20} />
                Mark as Taken
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default MedicationManager;