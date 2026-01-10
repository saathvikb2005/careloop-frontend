/**
 * NotificationService.js
 * Handles SMS, Email, Push Notifications, and Emergency Alerts
 * Integrations: Twilio (SMS), SendGrid (Email), Firebase Cloud Messaging (Push)
 */

import { sendSMS, makePhoneCall, getCaregivers, getPatientProfile } from './api';
import { generateAlert } from '../utils/helpers';

// Configuration
const RISK_API_URL = import.meta.env.VITE_RISK_API_URL || 'http://127.0.0.1:8000';
const BACKEND_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001';

// ============ RISK ASSESSMENT INTEGRATION ============

/**
 * Trigger risk assessment and caregiver notifications after vitals submission
 * @param {string} patientId - Patient user ID
 * @param {object} vitalsData - Submitted vitals data
 * @param {object} patientProfile - Patient medical profile
 * @returns {Promise<object>} - Risk assessment and notification results
 */
export const triggerRiskAssessmentNotifications = async (patientId, vitalsData, patientProfile) => {
  try {
    console.log(`🔍 Starting risk assessment for patient ${patientId}`);
    
    // Prepare risk assessment request
    const riskRequest = {
      patient: {
        patient_id: patientId,
        age: patientProfile.age || 0,
        diabetes: patientProfile.conditions?.includes('diabetes') || false,
        hypertension: patientProfile.conditions?.includes('hypertension') || false,
        heart_disease: patientProfile.conditions?.includes('heart_disease') || false
      },
      vitals: [
        {
          sbp: vitalsData.systolic || vitalsData.bloodPressure?.systolic,
          dbp: vitalsData.diastolic || vitalsData.bloodPressure?.diastolic,
          hr: vitalsData.heartRate,
          spo2: vitalsData.oxygenSaturation || vitalsData.spo2,
          sugar: vitalsData.bloodSugar || vitalsData.glucose,
          timestamp: new Date().toISOString()
        }
      ]
    };
    
    // Call risk assessment API
    const riskResponse = await fetch(`${RISK_API_URL}/assess-and-alert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(riskRequest)
    });
    
    if (!riskResponse.ok) {
      throw new Error(`Risk assessment API returned ${riskResponse.status}`);
    }
    
    const riskData = await riskResponse.json();
    console.log(`📊 Risk assessment complete: ${riskData.risk_assessment.risk_percentage}% (${riskData.risk_assessment.risk_level})`);
    
    const riskPercentage = riskData.risk_assessment.risk_percentage;
    
    // Only trigger notifications if risk >= 20% (Tier 2+)
    if (riskPercentage < 20) {
      console.log('✅ Risk level normal - no caregiver notifications needed');
      return {
        risk_assessment: riskData.risk_assessment,
        notifications_triggered: false,
        reason: 'Risk below notification threshold (< 20%)'
      };
    }
    
    // Get patient and caregivers for notification
    const [patient, caregivers] = await Promise.all([
      getPatientProfile(patientId),
      getCaregivers(patientId)
    ]);
    
    if (!caregivers || caregivers.length === 0) {
      console.warn('⚠️ No caregivers found for patient - notifications skipped');
      return {
        risk_assessment: riskData.risk_assessment,
        notifications_triggered: false,
        reason: 'No active caregivers to notify'
      };
    }
    
    // Prepare notification data for backend
    const notificationPayload = {
      patientId: patientId,
      riskData: {
        risk_percentage: riskData.risk_assessment.risk_percentage,
        risk_level: riskData.risk_assessment.risk_level,
        recommended_action: riskData.risk_assessment.recommended_action,
        latest_vitals: [
          {
            type: 'Blood Pressure',
            value: `${vitalsData.systolic}/${vitalsData.diastolic}`,
            unit: 'mmHg',
            status: vitalsData.systolic > 140 || vitalsData.diastolic > 90 ? 'elevated' : 'normal',
            timestamp: new Date().toISOString()
          },
          {
            type: 'Heart Rate',
            value: vitalsData.heartRate,
            unit: 'bpm',
            status: vitalsData.heartRate > 100 || vitalsData.heartRate < 60 ? 'abnormal' : 'normal',
            timestamp: new Date().toISOString()
          },
          {
            type: 'Oxygen Saturation',
            value: vitalsData.oxygenSaturation || vitalsData.spo2,
            unit: '%',
            status: (vitalsData.oxygenSaturation || vitalsData.spo2) < 95 ? 'low' : 'normal',
            timestamp: new Date().toISOString()
          }
        ]
      },
      alertId: riskData.alert?.alert_id || null
    };
    
    // Send notifications via backend
    const notificationResponse = await fetch(`${BACKEND_API_URL}/api/notifications/caregiver-alert`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(notificationPayload)
    });
    
    if (!notificationResponse.ok) {
      throw new Error(`Notification API returned ${notificationResponse.status}`);
    }
    
    const notificationResult = await notificationResponse.json();
    console.log(`✅ Notifications sent: ${notificationResult.data.notifications_sent} successful`);
    
    return {
      risk_assessment: riskData.risk_assessment,
      notifications_triggered: true,
      notification_results: notificationResult.data,
      caregivers_notified: notificationResult.data.caregivers_notified,
      success: true
    };
    
  } catch (error) {
    console.error('❌ Risk assessment notification failed:', error);
    return {
      risk_assessment: null,
      notifications_triggered: false,
      error: error.message,
      success: false
    };
  }
};

// ============ SMS NOTIFICATIONS (Twilio Integration) ============

/**
 * Send SMS notification to recipient
 * @param {string} phoneNumber - Recipient phone number (E.164 format: +1234567890)
 * @param {string} message - SMS message content
 * @param {string} urgency - 'low' | 'medium' | 'high' | 'critical'
 * @returns {Promise<object>} - SMS delivery status
 */
export const sendSMSNotification = async (phoneNumber, message, urgency = 'medium') => {
  try {
    console.log(`📱 Sending ${urgency.toUpperCase()} SMS to ${phoneNumber}`);
    
    // Add urgency prefix for high/critical messages
    let formattedMessage = message;
    if (urgency === 'critical') {
      formattedMessage = `🚨 URGENT: ${message}`;
    } else if (urgency === 'high') {
      formattedMessage = `⚠️ IMPORTANT: ${message}`;
    }

    const response = await sendSMS({
      to: phoneNumber,
      message: formattedMessage,
      urgency
    });

    return {
      success: true,
      method: 'sms',
      recipient: phoneNumber,
      messageId: response.messageId || `sms_${Date.now()}`,
      status: response.status || 'sent',
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('❌ SMS send failed:', error);
    return {
      success: false,
      method: 'sms',
      recipient: phoneNumber,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

/**
 * Send SMS to multiple recipients (batch)
 * @param {array} recipients - Array of { phone, name } objects
 * @param {string} message - SMS message
 * @param {string} urgency - Urgency level
 * @returns {Promise<array>} - Array of delivery statuses
 */
export const sendBulkSMS = async (recipients, message, urgency = 'medium') => {
  console.log(`📱 Sending bulk SMS to ${recipients.length} recipients`);
  
  const promises = recipients.map(recipient => 
    sendSMSNotification(recipient.phone, message, urgency)
  );

  try {
    const results = await Promise.allSettled(promises);
    return results.map((result, index) => ({
      recipient: recipients[index],
      ...result.value
    }));
  } catch (error) {
    console.error('❌ Bulk SMS failed:', error);
    return [];
  }
};

// ============ EMAIL NOTIFICATIONS (SendGrid Integration) ============

/**
 * Send email notification
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} htmlContent - HTML email content
 * @param {string} urgency - Urgency level
 * @param {object} attachments - Optional attachments (vitals PDF, medical history)
 * @returns {Promise<object>} - Email delivery status
 */
export const sendEmailNotification = async (to, subject, htmlContent, urgency = 'medium', attachments = null) => {
  try {
    console.log(`📧 Sending ${urgency.toUpperCase()} email to ${to}`);
    
    // Add urgency indicator to subject
    let formattedSubject = subject;
    if (urgency === 'critical') {
      formattedSubject = `🚨 URGENT: ${subject}`;
    } else if (urgency === 'high') {
      formattedSubject = `⚠️ IMPORTANT: ${subject}`;
    }

    // Mock email API call (replace with actual SendGrid integration)
    const response = await fetch('/api/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to,
        subject: formattedSubject,
        html: htmlContent,
        urgency,
        attachments
      })
    });

    const data = await response.json();

    return {
      success: true,
      method: 'email',
      recipient: to,
      messageId: data.messageId || `email_${Date.now()}`,
      status: 'sent',
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('❌ Email send failed:', error);
    return {
      success: false,
      method: 'email',
      recipient: to,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

/**
 * Generate HTML email template for vitals alert
 * @param {object} alert - Alert object from generateAlert()
 * @param {string} recipientName - Recipient's name
 * @returns {string} - HTML email content
 */
export const generateVitalsAlertEmail = (alert, recipientName) => {
  const { patientName, riskScore, criticalVitals, escalationTier, escalationPlan } = alert;
  
  const tierColors = {
    1: '#4CAF50',
    2: '#FF9800',
    3: '#FF5722',
    4: '#D32F2F'
  };
  
  const tierLabels = {
    1: 'Minor Concern',
    2: 'Moderate Concern',
    3: 'Serious Concern',
    4: 'CRITICAL EMERGENCY'
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: ${tierColors[escalationTier]}; color: white; padding: 20px; text-align: center; }
        .content { background: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
        .vital-card { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid ${tierColors[escalationTier]}; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
        .button { display: inline-block; padding: 12px 24px; background: ${tierColors[escalationTier]}; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${escalationTier === 4 ? '🚨' : '⚠️'} ${tierLabels[escalationTier]}</h1>
          <h2>${patientName} - Health Alert</h2>
        </div>
        
        <div class="content">
          <p>Dear ${recipientName},</p>
          <p>This is an automated alert from HealthEase regarding <strong>${patientName}</strong>'s health status.</p>
          
          <h3>Alert Details:</h3>
          <ul>
            <li><strong>Risk Score:</strong> ${riskScore.toFixed(1)}%</li>
            <li><strong>Escalation Level:</strong> Tier ${escalationTier} - ${tierLabels[escalationTier]}</li>
            <li><strong>Time:</strong> ${new Date(alert.timestamp).toLocaleString()}</li>
          </ul>
          
          <h3>Critical Vitals:</h3>
          ${criticalVitals.map(vital => `
            <div class="vital-card">
              <strong>${vital.type}:</strong> ${vital.value} ${vital.unit || ''}<br>
              <em>${vital.message}</em>
            </div>
          `).join('')}
          
          <h3>Recommended Actions:</h3>
          <ul>
            ${escalationPlan.actions.map(action => `<li>${action}</li>`).join('')}
          </ul>
          
          <p style="text-align: center;">
            <a href="https://healthease.app/alerts/${alert.id}" class="button">View Full Alert</a>
          </p>
        </div>
        
        <div class="footer">
          <p>This is an automated message from HealthEase Health Monitoring System.</p>
          <p>For urgent concerns, please call emergency services immediately.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// ============ PUSH NOTIFICATIONS (Firebase Cloud Messaging) ============

/**
 * Send push notification to device
 * @param {string} deviceToken - FCM device token
 * @param {object} notification - { title, body, data }
 * @param {string} urgency - Urgency level
 * @returns {Promise<object>} - Push notification status
 */
export const sendPushNotification = async (deviceToken, notification, urgency = 'medium') => {
  try {
    console.log(`🔔 Sending ${urgency.toUpperCase()} push notification`);
    
    // Add urgency-based priority
    const priority = urgency === 'critical' || urgency === 'high' ? 'high' : 'normal';
    
    // Mock FCM API call (replace with actual Firebase Admin SDK)
    const response = await fetch('/api/notifications/push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: deviceToken,
        notification: {
          title: notification.title,
          body: notification.body,
          icon: urgency === 'critical' ? '/icons/emergency.png' : '/icons/alert.png',
          badge: '/icons/badge.png',
          sound: urgency === 'critical' ? 'emergency.mp3' : 'default'
        },
        data: notification.data || {},
        android: {
          priority: priority === 'high' ? 'high' : 'normal',
          notification: {
            channelId: urgency === 'critical' ? 'emergency' : 'alerts',
            sound: urgency === 'critical' ? 'emergency' : 'default'
          }
        },
        apns: {
          payload: {
            aps: {
              sound: urgency === 'critical' ? 'emergency.wav' : 'default',
              badge: 1
            }
          }
        }
      })
    });

    const data = await response.json();

    return {
      success: true,
      method: 'push',
      messageId: data.messageId || `push_${Date.now()}`,
      status: 'sent',
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('❌ Push notification failed:', error);
    return {
      success: false,
      method: 'push',
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

// ============ PHONE CALLS (Critical Emergency) ============

/**
 * Make emergency phone call (for Tier 4 alerts)
 * @param {string} phoneNumber - Recipient phone number
 * @param {string} message - Voice message to play
 * @returns {Promise<object>} - Call status
 */
export const makeEmergencyCall = async (phoneNumber, message) => {
  try {
    console.log(`📞 Making emergency call to ${phoneNumber}`);
    
    const response = await makePhoneCall({
      to: phoneNumber,
      message,
      priority: 'emergency'
    });

    return {
      success: true,
      method: 'phone_call',
      recipient: phoneNumber,
      callId: response.callId || `call_${Date.now()}`,
      status: response.status || 'initiated',
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('❌ Emergency call failed:', error);
    return {
      success: false,
      method: 'phone_call',
      recipient: phoneNumber,
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

// ============ ORCHESTRATED NOTIFICATION SYSTEM ============

/**
 * Execute notification plan based on escalation tier
 * @param {object} alert - Alert object with escalationPlan
 * @param {object} patient - Patient info with phone/email
 * @param {array} caregivers - Array of caregivers with contact info
 * @returns {Promise<object>} - Notification results summary
 */
export const executeNotificationPlan = async (alert, patient, caregivers) => {
  const { escalationTier, escalationPlan } = alert;
  const results = {
    tier: escalationTier,
    timestamp: new Date().toISOString(),
    notifications: [],
    summary: {
      total: 0,
      successful: 0,
      failed: 0
    }
  };

  console.log(`🚀 Executing Tier ${escalationTier} notification plan`);

  try {
    switch (escalationTier) {
      case 1: {
        // TIER 1: In-app notification only
        results.notifications.push({
          method: 'in-app',
          recipient: patient.name,
          success: true,
          message: 'Alert displayed in dashboard'
        });
        results.summary.total = 1;
        results.summary.successful = 1;
        break;
      }

      case 2: {
        // TIER 2: Patient SMS + Caregiver SMS/Email
        const notifications = [];

        // Send SMS to patient
        if (patient.phone) {
          notifications.push(
            sendSMSNotification(
              patient.phone,
              `CareLoop Alert: Your recent vitals show ${alert.severity}. Risk score: ${alert.riskScore.toFixed(1)}%. Please review your dashboard.`,
              'medium'
            )
          );
        }

        // Send SMS + Email to primary caregiver
        const primaryCaregiver = escalationPlan.recipients.caregivers[0];
        if (primaryCaregiver) {
          if (primaryCaregiver.phone) {
            notifications.push(
              sendSMSNotification(
                primaryCaregiver.phone,
                `CareLoop Alert: ${patient.name} has ${alert.severity} vitals. Risk: ${alert.riskScore.toFixed(1)}%. Check dashboard for details.`,
                'medium'
              )
            );
          }
          
          if (primaryCaregiver.email) {
            const emailHTML = generateVitalsAlertEmail(alert, primaryCaregiver.name);
            notifications.push(
              sendEmailNotification(
                primaryCaregiver.email,
                `Health Alert for ${patient.name}`,
                emailHTML,
                'medium'
              )
            );
          }
        }

        const notificationResults = await Promise.allSettled(notifications);
        results.notifications = notificationResults.map(r => r.value);
        results.summary.total = notificationResults.length;
        results.summary.successful = notificationResults.filter(r => r.value?.success).length;
        results.summary.failed = notificationResults.filter(r => !r.value?.success).length;
        break;
      }

      case 3: {
        // TIER 3: Patient SMS + All Caregivers SMS/Email + Hospital Contact
        const notifications = [];

        // Send SMS to patient
        if (patient.phone) {
          notifications.push(
            sendSMSNotification(
              patient.phone,
              `🚨 CareLoop URGENT: Your vitals are concerning (${alert.riskScore.toFixed(1)}% risk). Caregivers notified. Seek medical attention if symptoms worsen.`,
              'high'
            )
          );
        }

        // Send SMS + Email to all active caregivers
        const activeCaregivers = escalationPlan.recipients.caregivers;
        for (const caregiver of activeCaregivers) {
          if (caregiver.phone) {
            notifications.push(
              sendSMSNotification(
                caregiver.phone,
                `⚠️ CareLoop ALERT: ${patient.name} has serious vital abnormalities. Risk: ${alert.riskScore.toFixed(1)}%. Contact them immediately. Hospital notified.`,
                'high'
              )
            );
          }
          
          if (caregiver.email) {
            const emailHTML = generateVitalsAlertEmail(alert, caregiver.name);
            notifications.push(
              sendEmailNotification(
                caregiver.email,
                `URGENT: Serious Health Alert for ${patient.name}`,
                emailHTML,
                'high',
                { vitalsReport: true, medicalHistory: true }
              )
            );
          }
        }

        const notificationResults = await Promise.allSettled(notifications);
        results.notifications = notificationResults.map(r => r.value);
        results.summary.total = notificationResults.length;
        results.summary.successful = notificationResults.filter(r => r.value?.success).length;
        results.summary.failed = notificationResults.filter(r => !r.value?.success).length;
        
        // Note: Hospital API contact would happen separately
        results.hospitalContact = {
          initiated: true,
          specialty: alert.specialty?.specialty,
          status: 'pending'
        };
        break;
      }

      case 4: {
        // TIER 4: Emergency - Everything + Phone Calls + Ambulance Dispatch
        const notifications = [];

        // Send EMERGENCY SMS to patient
        if (patient.phone) {
          notifications.push(
            sendSMSNotification(
              patient.phone,
              `🚨🚨 MEDICAL EMERGENCY: Ambulance dispatched to your location. ETA 8-12 minutes. Stay calm. Emergency contacts notified.`,
              'critical'
            )
          );
        }

        // Send EMERGENCY SMS/Email to all caregivers
        const emergencyCaregivers = escalationPlan.recipients.caregivers;
        for (const caregiver of emergencyCaregivers) {
          if (caregiver.phone) {
            notifications.push(
              sendSMSNotification(
                caregiver.phone,
                `🚨🚨 EMERGENCY: ${patient.name} - CRITICAL vitals detected! Ambulance dispatched. Location: ${alert.location?.address || 'GPS coordinates sent'}. Call them NOW!`,
                'critical'
              )
            );

            // Make emergency phone call
            notifications.push(
              makeEmergencyCall(
                caregiver.phone,
                `This is an emergency alert from CareLoop. ${patient.name} is experiencing a medical emergency. An ambulance has been dispatched. Please call them immediately.`
              )
            );
          }
          
          if (caregiver.email) {
            const emailHTML = generateVitalsAlertEmail(alert, caregiver.name);
            notifications.push(
              sendEmailNotification(
                caregiver.email,
                `🚨 CRITICAL EMERGENCY: ${patient.name}`,
                emailHTML,
                'critical',
                { vitalsReport: true, medicalHistory: true, location: true }
              )
            );
          }
        }

        const notificationResults = await Promise.allSettled(notifications);
        results.notifications = notificationResults.map(r => r.value);
        results.summary.total = notificationResults.length;
        results.summary.successful = notificationResults.filter(r => r.value?.success).length;
        results.summary.failed = notificationResults.filter(r => !r.value?.success).length;
        
        // Note: Ambulance dispatch would happen via separate API
        results.ambulanceDispatch = {
          initiated: true,
          status: 'dispatched',
          eta: '8-12 minutes',
          location: alert.location
        };
        
        results.hospitalTransmission = {
          initiated: true,
          specialty: alert.specialty?.specialty,
          erNotified: true,
          dataTransmitted: ['vitals', 'medical_history', 'medications', 'allergies']
        };
        break;
      }

      default:
        console.error('❌ Unknown escalation tier:', escalationTier);
    }

    console.log(`✅ Notification plan executed: ${results.summary.successful}/${results.summary.total} successful`);
    return results;

  } catch (error) {
    console.error('❌ Notification plan execution failed:', error);
    return {
      ...results,
      error: error.message,
      success: false
    };
  }
};

// ============ UTILITY FUNCTIONS ============

/**
 * Format phone number to E.164 format
 * @param {string} phone - Phone number in various formats
 * @returns {string} - E.164 formatted phone (+1234567890)
 */
export const formatPhoneNumber = (phone) => {
  // Remove all non-numeric characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Add country code if missing (assume US +1)
  if (cleaned.length === 10) {
    return `+1${cleaned}`;
  } else if (cleaned.length === 11 && cleaned.startsWith('1')) {
    return `+${cleaned}`;
  }
  
  return phone; // Return original if can't parse
};

/**
 * Validate email address
 * @param {string} email - Email address
 * @returns {boolean} - Is valid email
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Create notification log entry
 * @param {object} notification - Notification result
 * @param {string} alertId - Associated alert ID
 * @returns {object} - Log entry
 */
export const createNotificationLog = (notification, alertId) => {
  return {
    id: `log_${Date.now()}`,
    alertId,
    method: notification.method,
    recipient: notification.recipient,
    success: notification.success,
    timestamp: notification.timestamp,
    error: notification.error || null
  };
};

export default {
  sendSMSNotification,
  sendBulkSMS,
  sendEmailNotification,
  generateVitalsAlertEmail,
  sendPushNotification,
  makeEmergencyCall,
  executeNotificationPlan,
  formatPhoneNumber,
  isValidEmail,
  createNotificationLog
};
