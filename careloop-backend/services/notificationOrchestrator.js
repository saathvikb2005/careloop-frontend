const smsService = require('./smsService');
const emailService = require('./emailService');
const User = require('../models/User');
const CaregiverPatient = require('../models/CaregiverPatient');

class NotificationOrchestrator {
    constructor() {
        this.emergencyContacts = [
            { phone: '+917075199255', email: 'siva.10172005@gmail.com', name: 'Emergency Contact 1' },
            { phone: '+918019223611', email: 'saathvikbachali@gmail.com', name: 'Emergency Contact 2' },
            { phone: '+916301124757', email: 'siva.10172005@gmail.com', name: 'Emergency Contact 3' }
        ];
    }

    async sendEmergencyNotifications(emergencyData) {
        console.log(`🚨 Starting emergency notification dispatch for patient: ${emergencyData.userName}`);
        
        const results = {
            sms: { sent: 0, failed: 0, results: [] },
            email: { sent: 0, failed: 0, results: [] },
            totalNotificationsSent: 0,
            startTime: new Date().toISOString()
        };

        try {
            // Get all recipients (patient, caregivers, emergency contacts)
            const recipients = await this.gatherEmergencyRecipients(emergencyData.userId);
            
            console.log(`📋 Found ${recipients.phones.length} phone numbers and ${recipients.emails.length} email addresses`);
            
            // Send SMS notifications
            if (recipients.phones.length > 0) {
                console.log('📱 Dispatching emergency SMS notifications...');
                const smsResults = await smsService.sendBulkEmergencySMS(recipients.phones, emergencyData);
                results.sms = smsResults;
                results.totalNotificationsSent += smsResults.successfulSent;
            }
            
            // Send Email notifications  
            if (recipients.emails.length > 0) {
                console.log('📧 Dispatching emergency email notifications...');
                const emailResults = await emailService.sendBulkEmergencyEmail(recipients.emails, emergencyData);
                results.email = emailResults;
                results.totalNotificationsSent += emailResults.successfulSent;
            }
            
            results.endTime = new Date().toISOString();
            results.duration = new Date(results.endTime) - new Date(results.startTime);
            
            console.log(`✅ Emergency notification dispatch completed: ${results.totalNotificationsSent} notifications sent`);
            
            return results;
            
        } catch (error) {
            console.error('❌ Emergency notification dispatch failed:', error.message);
            results.error = error.message;
            results.endTime = new Date().toISOString();
            return results;
        }
    }

    async gatherEmergencyRecipients(userId) {
        const recipients = {
            phones: [...this.emergencyContacts.map(contact => contact.phone)],
            emails: [...this.emergencyContacts.map(contact => contact.email)]
        };

        try {
            // Get patient's own contact info
            const patient = await User.findOne({ user_id: userId }).select('phone email emergency_contacts');
            
            if (patient) {
                // Add patient's phone and email
                if (patient.phone && !recipients.phones.includes(patient.phone)) {
                    recipients.phones.push(patient.phone);
                }
                if (patient.email && !recipients.emails.includes(patient.email)) {
                    recipients.emails.push(patient.email);
                }
                
                // Add patient's emergency contacts
                if (patient.emergency_contacts && patient.emergency_contacts.length > 0) {
                    patient.emergency_contacts.forEach(contact => {
                        if (contact.phone && !recipients.phones.includes(contact.phone)) {
                            recipients.phones.push(contact.phone);
                        }
                        if (contact.email && !recipients.emails.includes(contact.email)) {
                            recipients.emails.push(contact.email);
                        }
                    });
                }
            }

            // Get caregivers for this patient
            const caregiverRelationships = await CaregiverPatient.find({ 
                patient_id: userId,
                status: 'active'
            }).select('caregiver_id');
            
            if (caregiverRelationships.length > 0) {
                const caregiverIds = caregiverRelationships.map(rel => rel.caregiver_id);
                const caregivers = await User.find({ 
                    user_id: { $in: caregiverIds } 
                }).select('phone email first_name last_name');
                
                caregivers.forEach(caregiver => {
                    if (caregiver.phone && !recipients.phones.includes(caregiver.phone)) {
                        recipients.phones.push(caregiver.phone);
                    }
                    if (caregiver.email && !recipients.emails.includes(caregiver.email)) {
                        recipients.emails.push(caregiver.email);
                    }
                });
                
                console.log(`👥 Added ${caregivers.length} caregivers to emergency notification list`);
            }
            
        } catch (error) {
            console.error('⚠️ Error gathering emergency recipients:', error.message);
            // Continue with default emergency contacts even if database lookup fails
        }

        // Ensure emergency contacts are always included
        recipients.phones = [...new Set(recipients.phones)]; // Remove duplicates
        recipients.emails = [...new Set(recipients.emails)];
        
        console.log(`📊 Final recipient count: ${recipients.phones.length} SMS, ${recipients.emails.length} Email`);
        
        return recipients;
    }

    async sendTestNotifications(testData = null) {
        const testEmergencyData = testData || {
            userId: 'test-user-123',
            userName: 'Test Emergency Patient',
            emergencyType: 'Test Emergency Alert',
            timestamp: new Date().toISOString(),
            location: {
                address: 'Test Hospital, Bangalore, Karnataka',
                coordinates: { latitude: 12.9716, longitude: 77.5946 }
            },
            vitals: [
                { type: 'Heart Rate', value: 110, unit: 'bpm', status: 'elevated' },
                { type: 'Blood Pressure', value: '150/95', unit: 'mmHg', status: 'elevated' }
            ]
        };

        console.log('🧪 Sending test emergency notifications...');
        return await this.sendEmergencyNotifications(testEmergencyData);
    }

    async sendDelayedEmergencyNotification(emergencyData, delaySeconds = 10) {
        console.log(`⏰ Emergency notification scheduled for ${delaySeconds} seconds delay...`);
        
        return new Promise((resolve) => {
            setTimeout(async () => {
                console.log('⏰ Delay completed, sending emergency notifications now...');
                const result = await this.sendEmergencyNotifications(emergencyData);
                resolve(result);
            }, delaySeconds * 1000);
        });
    }
}

module.exports = new NotificationOrchestrator();