import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Calendar, 
  Plus, 
  Edit, 
  Trash2, 
  Save, 
  X, 
  CheckCircle,
  AlertCircle,
  User,
  MapPin,
  Video,
  Phone,
  Settings,
  RotateCcw,
  Copy
} from 'lucide-react';
import './DoctorAvailability.css';

const DoctorAvailability = () => {
  const [scheduleType, setScheduleType] = useState('weekly'); // weekly, monthly, custom
  const [weeklySchedule, setWeeklySchedule] = useState({
    monday: { enabled: true, slots: [{ start: '09:00', end: '17:00', type: 'in-person' }] },
    tuesday: { enabled: true, slots: [{ start: '09:00', end: '17:00', type: 'in-person' }] },
    wednesday: { enabled: true, slots: [{ start: '09:00', end: '17:00', type: 'in-person' }] },
    thursday: { enabled: true, slots: [{ start: '09:00', end: '17:00', type: 'in-person' }] },
    friday: { enabled: true, slots: [{ start: '09:00', end: '17:00', type: 'in-person' }] },
    saturday: { enabled: true, slots: [{ start: '10:00', end: '16:00', type: 'in-person' }] },
    sunday: { enabled: true, slots: [{ start: '10:00', end: '16:00', type: 'in-person' }] }
  });
  const [customDates, setCustomDates] = useState([]);
  const [blockedDates, setBlockedDates] = useState([]);
  const [consultationTypes, setConsultationTypes] = useState(['in-person', 'online', 'call']);
  const [slotDuration, setSlotDuration] = useState(30);
  const [breakTime, setBreakTime] = useState({ start: '12:00', end: '13:00' });
  const [showAddCustomDate, setShowAddCustomDate] = useState(false);
  const [showBlockDate, setShowBlockDate] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTimeSlots, setSelectedTimeSlots] = useState([]);
  const [blockReason, setBlockReason] = useState('');
  const [advanceBooking, setAdvanceBooking] = useState(30); // days in advance
  const [maxAppointments, setMaxAppointments] = useState(8); // per day
  const [editingDay, setEditingDay] = useState(null); // Track which day is being edited
  const [originalDayData, setOriginalDayData] = useState(null); // Store original data for cancel

  const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const daysDisplayNames = {
    monday: 'Monday',
    tuesday: 'Tuesday',
    wednesday: 'Wednesday',
    thursday: 'Thursday',
    friday: 'Friday',
    saturday: 'Saturday',
    sunday: 'Sunday'
  };

  useEffect(() => {
    // Load saved availability settings
    loadAvailabilitySettings();
  }, []);

  const loadAvailabilitySettings = () => {
    // Load from localStorage or API
    const savedSchedule = localStorage.getItem('doctorWeeklySchedule');
    const savedCustomDates = localStorage.getItem('doctorCustomDates');
    const savedBlockedDates = localStorage.getItem('doctorBlockedDates');
    const savedSettings = localStorage.getItem('doctorAvailabilitySettings');

    if (savedSchedule) {
      const parsedSchedule = JSON.parse(savedSchedule);
      // Ensure Saturday and Sunday are enabled with default slots if they don't exist or are disabled
      if (!parsedSchedule.saturday || !parsedSchedule.saturday.enabled) {
        parsedSchedule.saturday = { enabled: true, slots: [{ start: '10:00', end: '16:00', type: 'in-person' }] };
      }
      if (!parsedSchedule.sunday || !parsedSchedule.sunday.enabled) {
        parsedSchedule.sunday = { enabled: true, slots: [{ start: '10:00', end: '16:00', type: 'in-person' }] };
      }
      setWeeklySchedule(parsedSchedule);
    }
    if (savedCustomDates) {
      setCustomDates(JSON.parse(savedCustomDates));
    }
    if (savedBlockedDates) {
      setBlockedDates(JSON.parse(savedBlockedDates));
    }
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      setSlotDuration(settings.slotDuration || 30);
      setBreakTime(settings.breakTime || { start: '12:00', end: '13:00' });
      setAdvanceBooking(settings.advanceBooking || 30);
      setMaxAppointments(settings.maxAppointments || 8);
    }
  };

  const saveAvailabilitySettings = () => {
    localStorage.setItem('doctorWeeklySchedule', JSON.stringify(weeklySchedule));
    localStorage.setItem('doctorCustomDates', JSON.stringify(customDates));
    localStorage.setItem('doctorBlockedDates', JSON.stringify(blockedDates));
    localStorage.setItem('doctorAvailabilitySettings', JSON.stringify({
      slotDuration,
      breakTime,
      advanceBooking,
      maxAppointments
    }));
    alert('Availability settings saved successfully!');
  };

  const forceEnableWeekends = () => {
    console.log('Forcing weekends to be enabled');
    setWeeklySchedule(prev => ({
      ...prev,
      saturday: { enabled: true, slots: [{ start: '10:00', end: '16:00', type: 'in-person' }] },
      sunday: { enabled: true, slots: [{ start: '10:00', end: '16:00', type: 'in-person' }] }
    }));
  };

  const toggleDayEnabled = (day) => {
    setWeeklySchedule(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        enabled: !prev[day].enabled
      }
    }));
  };

  const addTimeSlot = (day) => {
    const lastSlot = weeklySchedule[day].slots[weeklySchedule[day].slots.length - 1];
    const defaultStart = lastSlot ? lastSlot.end : '09:00';
    const defaultEnd = lastSlot ? 
      String(parseInt(lastSlot.end.split(':')[0]) + 1).padStart(2, '0') + ':00' 
      : '17:00';
    
    setWeeklySchedule(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        slots: [
          ...prev[day].slots,
          { start: defaultStart, end: defaultEnd, type: 'in-person' }
        ]
      }
    }));
  };

  const updateTimeSlot = (day, slotIndex, field, value) => {
    console.log('Updating time slot:', day, slotIndex, field, value);
    setWeeklySchedule(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        slots: prev[day].slots.map((slot, index) =>
          index === slotIndex ? { ...slot, [field]: value } : slot
        )
      }
    }));
  };

  const removeTimeSlot = (day, slotIndex) => {
    console.log('Removing slot:', day, slotIndex);
    console.log('Before removal:', weeklySchedule[day].slots);
    setWeeklySchedule(prev => {
      const newSchedule = {
        ...prev,
        [day]: {
          ...prev[day],
          slots: prev[day].slots.filter((_, index) => index !== slotIndex)
        }
      };
      console.log('After removal:', newSchedule[day].slots);
      return newSchedule;
    });
  };

  const addCustomDate = () => {
    if (selectedDate && selectedTimeSlots.length > 0) {
      const newCustomDate = {
        id: Date.now(),
        date: selectedDate,
        slots: selectedTimeSlots.map(slot => ({ ...slot }))
      };
      setCustomDates(prev => [...prev, newCustomDate]);
      setSelectedDate('');
      setSelectedTimeSlots([]);
      setShowAddCustomDate(false);
    }
  };

  const addBlockedDate = () => {
    if (selectedDate) {
      const newBlockedDate = {
        id: Date.now(),
        date: selectedDate,
        reason: blockReason || 'Not available',
        type: 'full-day'
      };
      setBlockedDates(prev => [...prev, newBlockedDate]);
      setSelectedDate('');
      setBlockReason('');
      setShowBlockDate(false);
    }
  };

  const removeCustomDate = (id) => {
    setCustomDates(prev => prev.filter(date => date.id !== id));
  };

  const removeBlockedDate = (id) => {
    setBlockedDates(prev => prev.filter(date => date.id !== id));
  };

  const startEditDay = (day) => {
    console.log('Starting edit for day:', day);
    console.log('Current schedule:', weeklySchedule[day]);
    // Store the original state for potential cancellation
    setOriginalDayData(JSON.parse(JSON.stringify(weeklySchedule[day])));
    setEditingDay(day);
    console.log('Edit day set to:', day);
  };

  const cancelEditDay = () => {
    console.log('Canceling edit for day:', editingDay);
    if (editingDay && originalDayData) {
      // Restore original data
      setWeeklySchedule(prev => ({
        ...prev,
        [editingDay]: originalDayData
      }));
    }
    setEditingDay(null);
    setOriginalDayData(null);
  };

  const saveEditDay = (day) => {
    console.log('Saving edit for day:', day);
    setEditingDay(null);
    setOriginalDayData(null);
    // Save to localStorage when editing is complete
    const updatedSchedule = { ...weeklySchedule };
    localStorage.setItem('doctorWeeklySchedule', JSON.stringify(updatedSchedule));
    alert('Schedule updated successfully!');
  };

  const copyScheduleToAll = () => {
    const mondaySchedule = weeklySchedule.monday;
    if (confirm('Copy Monday schedule to all weekdays?')) {
      const newSchedule = { ...weeklySchedule };
      ['tuesday', 'wednesday', 'thursday', 'friday'].forEach(day => {
        newSchedule[day] = {
          enabled: mondaySchedule.enabled,
          slots: mondaySchedule.slots.map(slot => ({ ...slot }))
        };
      });
      setWeeklySchedule(newSchedule);
    }
  };

  const resetToDefaults = () => {
    if (confirm('Reset to default schedule? This will clear all current settings.')) {
      setWeeklySchedule({
        monday: { enabled: true, slots: [{ start: '09:00', end: '17:00', type: 'in-person' }] },
        tuesday: { enabled: true, slots: [{ start: '09:00', end: '17:00', type: 'in-person' }] },
        wednesday: { enabled: true, slots: [{ start: '09:00', end: '17:00', type: 'in-person' }] },
        thursday: { enabled: true, slots: [{ start: '09:00', end: '17:00', type: 'in-person' }] },
        friday: { enabled: true, slots: [{ start: '09:00', end: '17:00', type: 'in-person' }] },
        saturday: { enabled: true, slots: [{ start: '10:00', end: '16:00', type: 'in-person' }] },
        sunday: { enabled: true, slots: [{ start: '10:00', end: '16:00', type: 'in-person' }] }
      });
      setCustomDates([]);
      setBlockedDates([]);
      setSlotDuration(30);
      setBreakTime({ start: '12:00', end: '13:00' });
      setAdvanceBooking(30);
      setMaxAppointments(8);
      setEditingDay(null);
      setOriginalDayData(null);
    }
  };

  const getConsultationTypeIcon = (type) => {
    switch (type) {
      case 'online': return <Video size={16} />;
      case 'call': return <Phone size={16} />;
      default: return <MapPin size={16} />;
    }
  };

  const getConsultationTypeBadge = (type) => {
    const config = {
      'in-person': { color: '#3b82f6', bg: '#dbeafe' },
      'online': { color: '#10b981', bg: '#d1fae5' },
      'call': { color: '#f59e0b', bg: '#fef3c7' }
    };
    return config[type] || config['in-person'];
  };

  return (
    <div className="doctor-availability-container">
      {/* Header Section */}
      <div className="availability-header">
        <div className="header-content">
          <div className="header-icon">
            <Clock size={32} />
          </div>
          <div>
            <h1>Availability Settings</h1>
            <p>Manage your schedule and appointment availability</p>
          </div>
        </div>
        <div className="header-actions">
          <button className="action-btn copy-btn" onClick={copyScheduleToAll}>
            <Copy size={18} />
            Copy Monday
          </button>
          <button className="action-btn reset-btn" onClick={forceEnableWeekends}>
            <Calendar size={18} />
            Enable Weekends
          </button>
          <button className="action-btn reset-btn" onClick={resetToDefaults}>
            <RotateCcw size={18} />
            Reset
          </button>
          <button className="action-btn save-btn" onClick={saveAvailabilitySettings}>
            <Save size={18} />
            Save Settings
          </button>
        </div>
      </div>

      <div className="availability-layout">
        {/* Left Panel - Schedule Settings */}
        <div className="schedule-panel">
          {/* General Settings */}
          <div className="settings-card">
            <h3>
              <Settings size={20} />
              General Settings
            </h3>
            <div className="settings-grid">
              <div className="setting-item">
                <label>Slot Duration (minutes)</label>
                <select
                  value={slotDuration}
                  onChange={(e) => setSlotDuration(parseInt(e.target.value))}
                >
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>
              <div className="setting-item">
                <label>Max Appointments/Day</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={maxAppointments}
                  onChange={(e) => setMaxAppointments(parseInt(e.target.value))}
                />
              </div>
              <div className="setting-item">
                <label>Advance Booking (days)</label>
                <input
                  type="number"
                  min="1"
                  max="90"
                  value={advanceBooking}
                  onChange={(e) => setAdvanceBooking(parseInt(e.target.value))}
                />
              </div>
            </div>
            
            <div className="break-time-section">
              <h4>Break Time</h4>
              <div className="time-range">
                <input
                  type="time"
                  value={breakTime.start}
                  onChange={(e) => setBreakTime(prev => ({ ...prev, start: e.target.value }))}
                />
                <span>to</span>
                <input
                  type="time"
                  value={breakTime.end}
                  onChange={(e) => setBreakTime(prev => ({ ...prev, end: e.target.value }))}
                />
              </div>
            </div>
          </div>

          {/* Weekly Schedule */}
          <div className="schedule-card">
            <h3>
              <Calendar size={20} />
              Weekly Schedule
            </h3>
            <div className="days-list">
              {daysOfWeek.map(day => {
                console.log(`Rendering ${day}:`, {
                  enabled: weeklySchedule[day].enabled,
                  editingDay,
                  isEditing: editingDay === day,
                  slotsCount: weeklySchedule[day].slots.length,
                  slots: weeklySchedule[day].slots
                });
                return (
                <div key={day} className={`day-card ${weeklySchedule[day].enabled ? 'enabled' : 'disabled'}`}>
                  <div className="day-header">
                    <div className="day-info">
                      <input
                        type="checkbox"
                        checked={weeklySchedule[day].enabled}
                        onChange={() => toggleDayEnabled(day)}
                        disabled={editingDay && editingDay !== day}
                      />
                      <h4>{daysDisplayNames[day]}</h4>
                    </div>
                    <div className="day-actions">
                      {editingDay === day ? (
                        <>
                          <button 
                            className="add-slot-btn"
                            onClick={() => addTimeSlot(day)}
                          >
                            <Plus size={16} />
                          </button>
                          <button 
                            className="save-day-btn"
                            onClick={() => saveEditDay(day)}
                          >
                            <Save size={16} />
                          </button>
                          <button 
                            className="cancel-day-btn"
                            onClick={() => cancelEditDay()}
                          >
                            <X size={16} />
                          </button>
                        </>
                      ) : (
                        weeklySchedule[day].enabled && !editingDay && (
                          <button 
                            className="edit-day-btn"
                            onClick={() => startEditDay(day)}
                          >
                            <Edit size={16} />
                          </button>
                        )
                      )}
                      {!weeklySchedule[day].enabled && (
                        <span className="disabled-text">Disabled</span>
                      )}
                    </div>
                  </div>
                  
                  {weeklySchedule[day].enabled && (
                    <div className="time-slots">
                      {editingDay === day ? (
                        // Edit Mode - Full editing capabilities
                        <>
                          {weeklySchedule[day].slots.length === 0 && (
                            <div className="no-slots-message">
                              <p>No time slots added. Click + to add your first slot.</p>
                            </div>
                          )}
                          {weeklySchedule[day].slots.map((slot, index) => (
                            <div key={index} className="time-slot editing">
                              <div className="slot-times">
                                <input
                                  type="time"
                                  value={slot.start}
                                  onChange={(e) => updateTimeSlot(day, index, 'start', e.target.value)}
                                  onClick={(e) => e.stopPropagation()}
                                  onFocus={(e) => console.log('Start time focused:', e.target.value)}
                                  className="time-input"
                                  style={{
                                    pointerEvents: 'auto',
                                    zIndex: 100,
                                    position: 'relative'
                                  }}
                                />
                                <span>to</span>
                                <input
                                  type="time"
                                  value={slot.end}
                                  onChange={(e) => updateTimeSlot(day, index, 'end', e.target.value)}
                                  onClick={(e) => e.stopPropagation()}
                                  onFocus={(e) => console.log('End time focused:', e.target.value)}
                                  className="time-input"
                                  style={{
                                    pointerEvents: 'auto',
                                    zIndex: 100,
                                    position: 'relative'
                                  }}
                                />
                              </div>
                              <select
                                value={slot.type}
                                onChange={(e) => updateTimeSlot(day, index, 'type', e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                onFocus={(e) => console.log('Type select focused:', e.target.value)}
                                className="slot-type-edit"
                                style={{
                                  pointerEvents: 'auto',
                                  zIndex: 100,
                                  position: 'relative'
                                }}
                              >
                                <option value="in-person">In-person</option>
                                <option value="online">Online</option>
                                <option value="call">Call</option>
                              </select>
                              <button
                                className="remove-slot-btn"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  console.log('Deleting slot:', day, index);
                                  removeTimeSlot(day, index);
                                }}
                                title="Delete this time slot"
                                style={{
                                  pointerEvents: 'auto',
                                  zIndex: 101,
                                  position: 'relative'
                                }}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          ))}
                        </>
                      ) : (
                        // View Mode - Display only
                        <>
                          {weeklySchedule[day].slots.length === 0 ? (
                            <div className="no-slots-display">
                              <p>No time slots configured</p>
                            </div>
                          ) : (
                            weeklySchedule[day].slots.map((slot, index) => (
                              <div key={index} className="time-slot-display">
                                <div className="slot-info">
                                  <span className="time-range">{slot.start} - {slot.end}</span>
                                  <span className={`consultation-type ${slot.type}`}>
                                    {getConsultationTypeIcon(slot.type)}
                                    {slot.type.charAt(0).toUpperCase() + slot.type.slice(1)}
                                  </span>
                                </div>
                              </div>
                            ))
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Panel - Special Dates */}
        <div className="special-dates-panel">
          {/* Custom Dates */}
          <div className="special-card">
            <div className="card-header">
              <h3>
                <Plus size={20} />
                Custom Availability
              </h3>
              <button 
                className="add-btn"
                onClick={() => setShowAddCustomDate(true)}
              >
                <Plus size={16} />
                Add Date
              </button>
            </div>
            
            <div className="custom-dates-list">
              {customDates.length === 0 ? (
                <div className="empty-state">
                  <Calendar size={48} />
                  <p>No custom dates added</p>
                </div>
              ) : (
                customDates.map(customDate => (
                  <div key={customDate.id} className="custom-date-card">
                    <div className="date-info">
                      <h4>{new Date(customDate.date).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}</h4>
                      <div className="slots-summary">
                        {customDate.slots.map((slot, index) => (
                          <span key={index} className="slot-badge">
                            {getConsultationTypeIcon(slot.type)}
                            {slot.start} - {slot.end}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button 
                      className="remove-btn"
                      onClick={() => removeCustomDate(customDate.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Blocked Dates */}
          <div className="special-card">
            <div className="card-header">
              <h3>
                <X size={20} />
                Blocked Dates
              </h3>
              <button 
                className="add-btn blocked"
                onClick={() => setShowBlockDate(true)}
              >
                <X size={16} />
                Block Date
              </button>
            </div>
            
            <div className="blocked-dates-list">
              {blockedDates.length === 0 ? (
                <div className="empty-state">
                  <AlertCircle size={48} />
                  <p>No blocked dates</p>
                </div>
              ) : (
                blockedDates.map(blockedDate => (
                  <div key={blockedDate.id} className="blocked-date-card">
                    <div className="date-info">
                      <h4>{new Date(blockedDate.date).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}</h4>
                      <p className="block-reason">{blockedDate.reason}</p>
                    </div>
                    <button 
                      className="remove-btn"
                      onClick={() => removeBlockedDate(blockedDate.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Custom Date Modal */}
      {showAddCustomDate && (
        <div className="modal-overlay" onClick={() => setShowAddCustomDate(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Custom Availability</h2>
              <button 
                className="close-btn"
                onClick={() => setShowAddCustomDate(false)}
              >
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label>Select Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="form-field">
                <label>Time Slots</label>
                <div className="time-slots-builder">
                  {selectedTimeSlots.map((slot, index) => (
                    <div key={index} className="slot-builder">
                      <input
                        type="time"
                        value={slot.start}
                        onChange={(e) => {
                          const newSlots = [...selectedTimeSlots];
                          newSlots[index].start = e.target.value;
                          setSelectedTimeSlots(newSlots);
                        }}
                      />
                      <span>to</span>
                      <input
                        type="time"
                        value={slot.end}
                        onChange={(e) => {
                          const newSlots = [...selectedTimeSlots];
                          newSlots[index].end = e.target.value;
                          setSelectedTimeSlots(newSlots);
                        }}
                      />
                      <select
                        value={slot.type}
                        onChange={(e) => {
                          const newSlots = [...selectedTimeSlots];
                          newSlots[index].type = e.target.value;
                          setSelectedTimeSlots(newSlots);
                        }}
                      >
                        <option value="in-person">In-person</option>
                        <option value="online">Online</option>
                        <option value="call">Call</option>
                      </select>
                      <button
                        className="remove-slot-btn"
                        onClick={() => {
                          setSelectedTimeSlots(selectedTimeSlots.filter((_, i) => i !== index));
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  <button
                    className="add-slot-btn"
                    onClick={() => {
                      setSelectedTimeSlots([...selectedTimeSlots, { start: '09:00', end: '17:00', type: 'in-person' }]);
                    }}
                  >
                    <Plus size={16} />
                    Add Time Slot
                  </button>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="cancel-btn"
                onClick={() => setShowAddCustomDate(false)}
              >
                Cancel
              </button>
              <button 
                className="confirm-btn"
                onClick={addCustomDate}
                disabled={!selectedDate || selectedTimeSlots.length === 0}
              >
                Add Availability
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Block Date Modal */}
      {showBlockDate && (
        <div className="modal-overlay" onClick={() => setShowBlockDate(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Block Date</h2>
              <button 
                className="close-btn"
                onClick={() => setShowBlockDate(false)}
              >
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label>Select Date to Block</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="form-field">
                <label>Reason (Optional)</label>
                <input
                  type="text"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  placeholder="e.g., Vacation, Conference, Emergency"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="cancel-btn"
                onClick={() => setShowBlockDate(false)}
              >
                Cancel
              </button>
              <button 
                className="confirm-btn blocked"
                onClick={addBlockedDate}
                disabled={!selectedDate}
              >
                Block Date
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorAvailability;
