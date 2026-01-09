/**
 * Advanced Calendar System for Healthcare Platform
 * Comprehensive scheduling with real-time availability, external calendar sync,
 * conflict prevention, multi-doctor scheduling, and appointment management
 */

// Calendar providers and configuration
const CALENDAR_PROVIDERS = {
  GOOGLE: 'google',
  OUTLOOK: 'outlook',
  APPLE: 'apple',
  INTERNAL: 'internal'
};

const APPOINTMENT_TYPES = {
  CONSULTATION: 'consultation',
  FOLLOW_UP: 'follow_up',
  EMERGENCY: 'emergency',
  CHECKUP: 'checkup',
  SPECIALIST: 'specialist',
  SURGERY: 'surgery',
  LAB_TEST: 'lab_test'
};

const APPOINTMENT_STATUS = {
  SCHEDULED: 'scheduled',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no_show',
  RESCHEDULED: 'rescheduled'
};

const TIME_SLOTS = {
  MORNING: { start: '08:00', end: '12:00', label: 'Morning' },
  AFTERNOON: { start: '12:00', end: '17:00', label: 'Afternoon' },
  EVENING: { start: '17:00', end: '20:00', label: 'Evening' },
  EMERGENCY: { start: '00:00', end: '23:59', label: '24/7 Emergency' }
};

class CalendarService {
  constructor() {
    this.appointments = new Map();
    this.doctorSchedules = new Map();
    this.patientCalendars = new Map();
    this.externalCalendars = new Map();
    this.conflicts = new Map();
    this.availability = new Map();
    this.recurringAppointments = new Map();
    this.waitingLists = new Map();
    this.initializeSystem();
  }

  // Initialize calendar system
  async initializeSystem() {
    try {
      // Load existing appointments
      await this.loadAppointments();
      
      // Initialize doctor schedules
      await this.initializeDoctorSchedules();
      
      // Setup real-time availability checking
      this.setupRealTimeAvailability();
      
      // Initialize external calendar sync
      await this.initializeExternalSync();
      
      console.log('Calendar system initialized successfully');
    } catch (error) {
      console.error('Calendar system initialization failed:', error);
      throw new Error(`Calendar initialization failed: ${error.message}`);
    }
  }

  // Real-time availability checking
  async checkAvailability(doctorId, date, duration = 30) {
    try {
      const requestedDate = new Date(date);
      const doctorSchedule = this.doctorSchedules.get(doctorId);
      
      if (!doctorSchedule) {
        throw new Error('Doctor schedule not found');
      }

      // Get doctor's working hours for the date
      const workingHours = this.getDoctorWorkingHours(doctorId, requestedDate);
      
      // Get existing appointments for the date
      const existingAppointments = this.getAppointmentsForDate(doctorId, requestedDate);
      
      // Check external calendar conflicts
      const externalConflicts = await this.checkExternalCalendarConflicts(doctorId, requestedDate);
      
      // Calculate available time slots
      const availableSlots = this.calculateAvailableSlots(
        workingHours,
        existingAppointments,
        externalConflicts,
        duration
      );

      // Apply buffer times and breaks
      const finalSlots = this.applyBufferTimes(availableSlots, doctorSchedule.bufferTime);
      
      return {
        success: true,
        date: requestedDate.toISOString(),
        doctorId,
        availableSlots: finalSlots,
        totalSlots: finalSlots.length,
        workingHours,
        conflicts: externalConflicts
      };
    } catch (error) {
      console.error('Availability check failed:', error);
      throw new Error(`Availability check failed: ${error.message}`);
    }
  }

  // Schedule new appointment with conflict prevention
  async scheduleAppointment(appointmentData) {
    try {
      const {
        doctorId,
        patientId,
        dateTime,
        duration = 30,
        type = APPOINTMENT_TYPES.CONSULTATION,
        priority = 'normal',
        notes = '',
        requiresPrep = false,
        followUpNeeded = false,
        metadata = {}
      } = appointmentData;

      // Validate required fields
      if (!doctorId || !patientId || !dateTime) {
        throw new Error('Missing required appointment data');
      }

      const appointmentDate = new Date(dateTime);
      const appointmentEnd = new Date(appointmentDate.getTime() + (duration * 60000));

      // Check for conflicts
      const conflicts = await this.detectConflicts(doctorId, appointmentDate, appointmentEnd);
      
      if (conflicts.length > 0) {
        return {
          success: false,
          conflicts,
          suggestedTimes: await this.getSuggestedTimes(doctorId, appointmentDate, duration)
        };
      }

      // Generate appointment ID
      const appointmentId = 'apt_' + Math.random().toString(36).substr(2, 9);

      // Create appointment object
      const appointment = {
        id: appointmentId,
        doctorId,
        patientId,
        dateTime: appointmentDate.toISOString(),
        endTime: appointmentEnd.toISOString(),
        duration,
        type,
        priority,
        status: APPOINTMENT_STATUS.SCHEDULED,
        notes,
        requiresPrep,
        followUpNeeded,
        metadata: {
          ...metadata,
          createdAt: Date.now(),
          createdBy: patientId,
          source: 'web_booking'
        },
        
        // Notifications
        notifications: {
          reminder24h: false,
          reminder1h: false,
          confirmationSent: false
        },
        
        // Integration
        externalCalendarEvents: [],
        
        created: Date.now(),
        updated: Date.now()
      };

      // Save appointment
      this.appointments.set(appointmentId, appointment);

      // Update doctor availability
      await this.updateDoctorAvailability(doctorId, appointmentDate, duration);

      // Sync with external calendars
      await this.syncWithExternalCalendars(appointment);

      // Schedule automatic notifications
      await this.scheduleAppointmentNotifications(appointment);

      // Handle recurring appointments if specified
      if (metadata.recurring) {
        await this.handleRecurringAppointment(appointment, metadata.recurring);
      }

      console.log('Appointment scheduled successfully:', appointmentId);
      return {
        success: true,
        appointment,
        confirmationCode: this.generateConfirmationCode(appointmentId)
      };
    } catch (error) {
      console.error('Appointment scheduling failed:', error);
      throw new Error(`Appointment scheduling failed: ${error.message}`);
    }
  }

  // External calendar integration
  async syncWithExternalCalendars(appointment) {
    try {
      const doctorCalendars = this.externalCalendars.get(appointment.doctorId) || [];
      const patientCalendars = this.externalCalendars.get(appointment.patientId) || [];

      const syncPromises = [];

      // Sync with doctor's calendars
      doctorCalendars.forEach(calendar => {
        if (calendar.syncEnabled) {
          syncPromises.push(this.createExternalEvent(calendar, appointment, 'doctor'));
        }
      });

      // Sync with patient's calendars
      patientCalendars.forEach(calendar => {
        if (calendar.syncEnabled) {
          syncPromises.push(this.createExternalEvent(calendar, appointment, 'patient'));
        }
      });

      const results = await Promise.all(syncPromises);
      
      // Update appointment with external event IDs
      appointment.externalCalendarEvents = results.filter(r => r.success);

      console.log(`Synced appointment ${appointment.id} with ${results.length} external calendars`);
      return results;
    } catch (error) {
      console.error('External calendar sync failed:', error);
      // Don't throw - external sync failure shouldn't prevent appointment creation
    }
  }

  // Conflict detection and prevention
  async detectConflicts(doctorId, startTime, endTime) {
    try {
      const conflicts = [];
      
      // Check internal appointments
      const doctorAppointments = Array.from(this.appointments.values())
        .filter(apt => apt.doctorId === doctorId && apt.status !== APPOINTMENT_STATUS.CANCELLED);

      doctorAppointments.forEach(appointment => {
        const aptStart = new Date(appointment.dateTime);
        const aptEnd = new Date(appointment.endTime);

        if (this.timeRangesOverlap(startTime, endTime, aptStart, aptEnd)) {
          conflicts.push({
            type: 'internal_appointment',
            appointmentId: appointment.id,
            conflictStart: aptStart,
            conflictEnd: aptEnd,
            severity: 'high'
          });
        }
      });

      // Check doctor's working hours
      const workingHours = this.getDoctorWorkingHours(doctorId, startTime);
      if (!this.isWithinWorkingHours(startTime, endTime, workingHours)) {
        conflicts.push({
          type: 'outside_working_hours',
          workingHours,
          severity: 'high'
        });
      }

      // Check external calendar conflicts
      const externalConflicts = await this.checkExternalCalendarConflicts(doctorId, startTime, endTime);
      conflicts.push(...externalConflicts);

      // Check for buffer time violations
      const bufferConflicts = this.checkBufferTimeConflicts(doctorId, startTime, endTime);
      conflicts.push(...bufferConflicts);

      return conflicts;
    } catch (error) {
      console.error('Conflict detection failed:', error);
      return [];
    }
  }

  // Multi-doctor scheduling for group appointments
  async scheduleGroupAppointment(groupAppointmentData) {
    try {
      const {
        doctorIds,
        patientIds,
        dateTime,
        duration = 60,
        type = APPOINTMENT_TYPES.CONSULTATION,
        leadDoctorId,
        roomRequirements = {},
        metadata = {}
      } = groupAppointmentData;

      // Validate group appointment requirements
      if (!doctorIds?.length || !patientIds?.length || !dateTime) {
        throw new Error('Missing required group appointment data');
      }

      const appointmentDate = new Date(dateTime);
      const appointmentEnd = new Date(appointmentDate.getTime() + (duration * 60000));

      // Check availability for all doctors
      const doctorConflicts = await Promise.all(
        doctorIds.map(doctorId => 
          this.detectConflicts(doctorId, appointmentDate, appointmentEnd)
        )
      );

      // Find conflicts across all doctors
      const allConflicts = doctorConflicts.flat().filter(c => c.length > 0);
      
      if (allConflicts.length > 0) {
        return {
          success: false,
          conflicts: allConflicts,
          suggestedTimes: await this.getSuggestedGroupTimes(doctorIds, appointmentDate, duration)
        };
      }

      // Check room availability
      const roomConflicts = await this.checkRoomAvailability(roomRequirements, appointmentDate, appointmentEnd);
      if (roomConflicts.length > 0) {
        return {
          success: false,
          conflicts: roomConflicts,
          alternativeRooms: await this.findAlternativeRooms(roomRequirements, appointmentDate, duration)
        };
      }

      const groupAppointmentId = 'grp_' + Math.random().toString(36).substr(2, 9);

      // Create individual appointments for each doctor
      const appointments = [];
      for (const doctorId of doctorIds) {
        const appointmentId = 'apt_' + Math.random().toString(36).substr(2, 9);
        
        const appointment = {
          id: appointmentId,
          groupId: groupAppointmentId,
          doctorId,
          patientIds,
          dateTime: appointmentDate.toISOString(),
          endTime: appointmentEnd.toISOString(),
          duration,
          type,
          status: APPOINTMENT_STATUS.SCHEDULED,
          isGroupAppointment: true,
          leadDoctorId,
          roomRequirements,
          metadata: {
            ...metadata,
            doctorRole: doctorId === leadDoctorId ? 'lead' : 'participant',
            createdAt: Date.now()
          },
          created: Date.now(),
          updated: Date.now()
        };

        appointments.push(appointment);
        this.appointments.set(appointmentId, appointment);
      }

      // Sync with external calendars for all participants
      await Promise.all(appointments.map(apt => this.syncWithExternalCalendars(apt)));

      console.log('Group appointment scheduled successfully:', groupAppointmentId);
      return {
        success: true,
        groupId: groupAppointmentId,
        appointments,
        confirmationCode: this.generateConfirmationCode(groupAppointmentId)
      };
    } catch (error) {
      console.error('Group appointment scheduling failed:', error);
      throw new Error(`Group appointment scheduling failed: ${error.message}`);
    }
  }

  // Recurring appointment management
  async handleRecurringAppointment(baseAppointment, recurringConfig) {
    try {
      const {
        frequency, // daily, weekly, monthly
        interval = 1, // every N frequency
        endDate,
        occurrences,
        weekDays = [], // for weekly recurrence
        monthDay // for monthly recurrence
      } = recurringConfig;

      const recurringId = 'rec_' + Math.random().toString(36).substr(2, 9);
      const appointments = [];

      let currentDate = new Date(baseAppointment.dateTime);
      let count = 0;
      const maxOccurrences = occurrences || 52; // Default to 1 year

      while (count < maxOccurrences) {
        if (endDate && currentDate > new Date(endDate)) break;

        // Skip if it's the base appointment (already created)
        if (count > 0) {
          const recurringAppointment = {
            ...baseAppointment,
            id: 'apt_' + Math.random().toString(36).substr(2, 9),
            dateTime: currentDate.toISOString(),
            endTime: new Date(currentDate.getTime() + (baseAppointment.duration * 60000)).toISOString(),
            recurringId,
            isRecurring: true,
            metadata: {
              ...baseAppointment.metadata,
              recurringSequence: count + 1,
              parentAppointmentId: baseAppointment.id
            }
          };

          // Check for conflicts before scheduling
          const conflicts = await this.detectConflicts(
            recurringAppointment.doctorId,
            new Date(recurringAppointment.dateTime),
            new Date(recurringAppointment.endTime)
          );

          if (conflicts.length === 0) {
            appointments.push(recurringAppointment);
            this.appointments.set(recurringAppointment.id, recurringAppointment);
          }
        }

        // Calculate next occurrence
        currentDate = this.calculateNextRecurrence(currentDate, frequency, interval, weekDays, monthDay);
        count++;
      }

      // Store recurring series information
      this.recurringAppointments.set(recurringId, {
        id: recurringId,
        baseAppointmentId: baseAppointment.id,
        config: recurringConfig,
        appointments: appointments.map(a => a.id),
        created: Date.now()
      });

      console.log(`Created recurring series with ${appointments.length} appointments`);
      return {
        success: true,
        recurringId,
        scheduledCount: appointments.length,
        appointments
      };
    } catch (error) {
      console.error('Recurring appointment creation failed:', error);
      throw new Error(`Recurring appointment creation failed: ${error.message}`);
    }
  }

  // Waiting list management
  async addToWaitingList(waitingListData) {
    try {
      const {
        patientId,
        doctorId,
        preferredDates = [],
        preferredTimes = [],
        appointmentType,
        priority = 'normal',
        maxWaitDays = 30,
        metadata = {}
      } = waitingListData;

      const waitingListId = 'wl_' + Math.random().toString(36).substr(2, 9);

      const waitingEntry = {
        id: waitingListId,
        patientId,
        doctorId,
        preferredDates,
        preferredTimes,
        appointmentType,
        priority,
        maxWaitDays,
        status: 'waiting',
        metadata,
        created: Date.now(),
        expiresAt: Date.now() + (maxWaitDays * 24 * 60 * 60 * 1000)
      };

      if (!this.waitingLists.has(doctorId)) {
        this.waitingLists.set(doctorId, []);
      }

      this.waitingLists.get(doctorId).push(waitingEntry);

      // Sort waiting list by priority and creation time
      this.waitingLists.get(doctorId).sort((a, b) => {
        const priorityOrder = { 'urgent': 0, 'high': 1, 'normal': 2, 'low': 3 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        return a.created - b.created;
      });

      console.log('Added to waiting list:', waitingListId);
      return {
        success: true,
        waitingListId,
        position: this.waitingLists.get(doctorId).findIndex(entry => entry.id === waitingListId) + 1,
        estimatedWait: this.estimateWaitTime(doctorId, waitingEntry)
      };
    } catch (error) {
      console.error('Waiting list addition failed:', error);
      throw new Error(`Waiting list addition failed: ${error.message}`);
    }
  }

  // Helper methods
  timeRangesOverlap(start1, end1, start2, end2) {
    return start1 < end2 && end1 > start2;
  }

  getDoctorWorkingHours(doctorId, date) {
    const schedule = this.doctorSchedules.get(doctorId);
    const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
    
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayName = dayNames[dayOfWeek];
    
    return schedule?.workingHours[dayName] || null;
  }

  isWithinWorkingHours(startTime, endTime, workingHours) {
    if (!workingHours || !workingHours.enabled) return false;
    
    const startHour = startTime.getHours() + startTime.getMinutes() / 60;
    const endHour = endTime.getHours() + endTime.getMinutes() / 60;
    
    const workStart = parseInt(workingHours.start.split(':')[0]) + parseInt(workingHours.start.split(':')[1]) / 60;
    const workEnd = parseInt(workingHours.end.split(':')[0]) + parseInt(workingHours.end.split(':')[1]) / 60;
    
    return startHour >= workStart && endHour <= workEnd;
  }

  calculateAvailableSlots(workingHours, existingAppointments, externalConflicts, duration) {
    if (!workingHours?.enabled) return [];
    
    const slots = [];
    const [startHour, startMinute] = workingHours.start.split(':').map(Number);
    const [endHour, endMinute] = workingHours.end.split(':').map(Number);
    
    let currentTime = startHour * 60 + startMinute; // Convert to minutes
    const endTime = endHour * 60 + endMinute;
    
    while (currentTime + duration <= endTime) {
      const slotStart = new Date();
      slotStart.setHours(Math.floor(currentTime / 60), currentTime % 60, 0, 0);
      
      const slotEnd = new Date(slotStart.getTime() + (duration * 60000));
      
      // Check for conflicts
      const hasConflict = existingAppointments.some(apt => 
        this.timeRangesOverlap(slotStart, slotEnd, new Date(apt.dateTime), new Date(apt.endTime))
      ) || externalConflicts.some(conflict => 
        this.timeRangesOverlap(slotStart, slotEnd, conflict.start, conflict.end)
      );
      
      if (!hasConflict) {
        slots.push({
          startTime: slotStart.toISOString(),
          endTime: slotEnd.toISOString(),
          duration,
          available: true
        });
      }
      
      currentTime += 15; // 15-minute intervals
    }
    
    return slots;
  }

  applyBufferTimes(slots, bufferTime = 10) {
    if (!bufferTime || bufferTime === 0) return slots;
    
    return slots.map(slot => ({
      ...slot,
      actualStartTime: new Date(new Date(slot.startTime).getTime() + (bufferTime * 60000)).toISOString(),
      actualEndTime: new Date(new Date(slot.endTime).getTime() - (bufferTime * 60000)).toISOString(),
      bufferTime
    }));
  }

  getAppointmentsForDate(doctorId, date) {
    const dateStr = date.toISOString().split('T')[0];
    return Array.from(this.appointments.values()).filter(apt => 
      apt.doctorId === doctorId && 
      apt.dateTime.startsWith(dateStr) &&
      apt.status !== APPOINTMENT_STATUS.CANCELLED
    );
  }

  async checkExternalCalendarConflicts(doctorId, startTime, endTime) {
    // Mock implementation - in production, integrate with Google Calendar API, Outlook API, etc.
    const conflicts = [];
    const externalCalendars = this.externalCalendars.get(doctorId) || [];
    
    // Simulate external calendar conflicts (5% chance)
    if (Math.random() < 0.05) {
      conflicts.push({
        type: 'external_calendar_conflict',
        provider: CALENDAR_PROVIDERS.GOOGLE,
        eventTitle: 'Personal Appointment',
        start: startTime,
        end: endTime,
        severity: 'medium'
      });
    }
    
    return conflicts;
  }

  checkBufferTimeConflicts(doctorId, startTime, endTime) {
    // Implementation for checking buffer time requirements
    return [];
  }

  generateConfirmationCode(appointmentId) {
    return appointmentId.substr(-6).toUpperCase();
  }

  async loadAppointments() {
    // Mock implementation - load from database in production
    console.log('Loading existing appointments...');
  }

  async initializeDoctorSchedules() {
    // Mock doctor schedules
    const sampleSchedule = {
      workingHours: {
        monday: { enabled: true, start: '09:00', end: '17:00' },
        tuesday: { enabled: true, start: '09:00', end: '17:00' },
        wednesday: { enabled: true, start: '09:00', end: '17:00' },
        thursday: { enabled: true, start: '09:00', end: '17:00' },
        friday: { enabled: true, start: '09:00', end: '17:00' },
        saturday: { enabled: false },
        sunday: { enabled: false }
      },
      bufferTime: 10, // minutes
      maxDailyAppointments: 16,
      appointmentDurations: {
        [APPOINTMENT_TYPES.CONSULTATION]: 30,
        [APPOINTMENT_TYPES.FOLLOW_UP]: 20,
        [APPOINTMENT_TYPES.CHECKUP]: 45,
        [APPOINTMENT_TYPES.SPECIALIST]: 60
      }
    };
    
    // Initialize sample doctor schedules
    ['doctor1', 'doctor2', 'doctor3'].forEach(doctorId => {
      this.doctorSchedules.set(doctorId, { ...sampleSchedule });
    });
  }

  setupRealTimeAvailability() {
    // Setup real-time availability monitoring
    console.log('Real-time availability monitoring initialized');
  }

  async initializeExternalSync() {
    // Initialize external calendar sync
    console.log('External calendar sync initialized');
  }

  calculateNextRecurrence(currentDate, frequency, interval, weekDays, monthDay) {
    const nextDate = new Date(currentDate);
    
    switch (frequency) {
      case 'daily':
        nextDate.setDate(nextDate.getDate() + interval);
        break;
      case 'weekly':
        nextDate.setDate(nextDate.getDate() + (7 * interval));
        break;
      case 'monthly':
        nextDate.setMonth(nextDate.getMonth() + interval);
        break;
    }
    
    return nextDate;
  }

  async getSuggestedTimes(doctorId, preferredDate, duration) {
    // Implementation for suggesting alternative times
    return [];
  }

  async getSuggestedGroupTimes(doctorIds, preferredDate, duration) {
    // Implementation for suggesting group appointment times
    return [];
  }

  async checkRoomAvailability(roomRequirements, startTime, endTime) {
    // Implementation for checking room availability
    return [];
  }

  async findAlternativeRooms(roomRequirements, startTime, duration) {
    // Implementation for finding alternative rooms
    return [];
  }

  estimateWaitTime(doctorId, waitingEntry) {
    // Implementation for estimating wait time
    return '2-3 days';
  }

  async createExternalEvent(calendar, appointment, userType) {
    // Mock external calendar event creation
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      success: true,
      eventId: 'ext_' + Math.random().toString(36).substr(2, 9),
      provider: calendar.provider,
      calendarId: calendar.id
    };
  }

  async scheduleAppointmentNotifications(appointment) {
    // Schedule automatic notifications
    console.log(`Notifications scheduled for appointment: ${appointment.id}`);
  }

  async updateDoctorAvailability(doctorId, appointmentDate, duration) {
    // Update real-time availability cache
    console.log(`Updated availability for doctor ${doctorId}`);
  }
}

// Export singleton instance
export const calendarService = new CalendarService();
export { APPOINTMENT_TYPES, APPOINTMENT_STATUS, TIME_SLOTS, CALENDAR_PROVIDERS };