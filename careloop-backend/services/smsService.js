const twilio = require('twilio');

class SMSService {
    constructor() {
        this.client = null;
        this.initializeClient();
    }

    initializeClient() {
        const accountSid = process.env.TWILIO_ACCOUNT_SID || 'test_account_sid';
        const authToken = process.env.TWILIO_AUTH_TOKEN || 'test_auth_token';
        this.fromNumber = process.env.TWILIO_FROM_NUMBER || '+1234567890';

        if (accountSid === 'test_account_sid') {
            console.log('⚠️ Twilio SMS service running in test mode (no real SMS will be sent)');
            this.client = null;
            return;
        }

        try {
            this.client = twilio(accountSid, authToken);
            console.log('✅ Twilio SMS service initialized');
        } catch (error) {
            console.error('❌ Failed to initialize Twilio SMS service:', error.message);
            console.log('📝 Running in test mode - no real SMS will be sent');
            this.client = null;
        }
    }

    async sendEmergencySMS(phoneNumber, emergencyData) {
        if (!this.client) {
            // Test mode - simulate sending SMS
            console.log(`📱 [TEST MODE] Would send emergency SMS to ${phoneNumber}:`);
            console.log(this.formatEmergencyMessage(emergencyData));
            
            return {
                success: true,
                messageId: 'test_message_' + Date.now(),
                to: phoneNumber,
                sentAt: new Date().toISOString(),
                testMode: true
            };
        }

        const message = this.formatEmergencyMessage(emergencyData);
        
        try {
            console.log(`📱 Sending emergency SMS to ${phoneNumber}...`);
            
            const result = await this.client.messages.create({
                body: message,
                from: this.fromNumber,
                to: phoneNumber
            });

            console.log(`✅ Emergency SMS sent successfully. SID: ${result.sid}`);
            
            return {
                success: true,
                messageId: result.sid,
                to: phoneNumber,
                sentAt: new Date().toISOString()
            };
        } catch (error) {
            console.error(`❌ Failed to send emergency SMS to ${phoneNumber}:`, error.message);
            
            return {
                success: false,
                error: error.message,
                to: phoneNumber,
                attemptedAt: new Date().toISOString()
            };
        }
    }

    async sendBulkEmergencySMS(phoneNumbers, emergencyData) {
        const results = [];
        
        console.log(`📱 Sending emergency SMS to ${phoneNumbers.length} recipients...`);
        
        for (const phoneNumber of phoneNumbers) {
            const result = await this.sendEmergencySMS(phoneNumber, emergencyData);
            results.push(result);
            
            // Small delay between messages to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        const successCount = results.filter(r => r.success).length;
        console.log(`📊 SMS Delivery Summary: ${successCount}/${results.length} successful`);
        
        return {
            totalSent: phoneNumbers.length,
            successfulSent: successCount,
            failedSent: phoneNumbers.length - successCount,
            results: results
        };
    }

    formatEmergencyMessage(emergencyData) {
        const { userName, location, timestamp, vitals, emergencyType } = emergencyData;
        
        let message = `🚨 EMERGENCY ALERT 🚨\n\n`;
        message += `Patient: ${userName}\n`;
        message += `Emergency Type: ${emergencyType || 'Medical Emergency'}\n`;
        message += `Time: ${new Date(timestamp).toLocaleString()}\n`;
        
        if (location) {
            message += `Location: ${location.address || 'GPS coordinates available'}\n`;
            if (location.coordinates) {
                message += `GPS: ${location.coordinates.latitude}, ${location.coordinates.longitude}\n`;
            }
        }
        
        if (vitals && vitals.length > 0) {
            message += `\nRecent Vitals:\n`;
            vitals.slice(0, 3).forEach(vital => {
                message += `• ${vital.type}: ${vital.value} ${vital.unit} (${vital.status})\n`;
            });
        }
        
        message += `\nThis is an automated emergency alert from CareLoop. Please respond immediately.`;
        message += `\nFor emergency services, call 112 (India) or your local emergency number.`;
        
        return message;
    }

    async sendTestSMS(phoneNumber) {
        const testData = {
            userName: 'Test Patient',
            emergencyType: 'Test Alert',
            timestamp: new Date().toISOString(),
            location: {
                address: 'Test Location',
                coordinates: { latitude: 12.9716, longitude: 77.5946 }
            },
            vitals: [
                { type: 'Heart Rate', value: 120, unit: 'bpm', status: 'elevated' }
            ]
        };
        
        return await this.sendEmergencySMS(phoneNumber, testData);
    }
}

module.exports = new SMSService();