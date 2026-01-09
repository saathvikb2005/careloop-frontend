const nodemailer = require('nodemailer');

class EmailService {
    constructor() {
        this.transporter = null;
        this.initializeTransporter();
    }

    initializeTransporter() {
        // Gmail SMTP configuration
        const emailConfig = {
            host: 'smtp.gmail.com',
            port: 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.EMAIL_USER || 'java15lpa@gmail.com',
                pass: process.env.EMAIL_PASSWORD || 'mqax qwhy ghjn akbx'
            },
            tls: {
                rejectUnauthorized: false
            }
        };

        try {
            this.transporter = nodemailer.createTransport(emailConfig);
            console.log('✅ Gmail SMTP email service initialized');
            
            // Verify connection
            this.transporter.verify((error, success) => {
                if (error) {
                    console.log('⚠️ Email service verification failed:', error.message);
                    console.log('📝 Email service running in test mode');
                } else {
                    console.log('✅ Email server connection verified');
                }
            });
        } catch (error) {
            console.error('❌ Failed to initialize email service:', error.message);
        }
    }

    async sendEmergencyEmail(recipientEmail, emergencyData) {
        if (!this.transporter) {
            // Test mode - simulate sending email
            console.log(`📧 [TEST MODE] Would send emergency email to ${recipientEmail}:`);
            console.log(`Subject: 🚨 EMERGENCY ALERT - ${emergencyData.userName}`);
            
            return {
                success: true,
                messageId: 'test_email_' + Date.now(),
                to: recipientEmail,
                sentAt: new Date().toISOString(),
                testMode: true
            };
        }

        const emailContent = this.formatEmergencyEmail(emergencyData);
        
        const mailOptions = {
            from: {
                name: 'CareLoop Emergency System',
                address: process.env.EMAIL_USER || 'java15lpa@gmail.com'
            },
            to: recipientEmail,
            subject: `🚨 EMERGENCY ALERT - ${emergencyData.userName}`,
            html: emailContent.html,
            text: emailContent.text,
            priority: 'high',
            headers: {
                'X-Priority': '1',
                'X-MSMail-Priority': 'High',
                'Importance': 'High'
            }
        };

        try {
            console.log(`📧 Sending emergency email to ${recipientEmail}...`);
            
            const info = await this.transporter.sendMail(mailOptions);
            
            console.log(`✅ Emergency email sent successfully. Message ID: ${info.messageId}`);
            
            return {
                success: true,
                messageId: info.messageId,
                to: recipientEmail,
                sentAt: new Date().toISOString()
            };
        } catch (error) {
            console.error(`❌ Failed to send emergency email to ${recipientEmail}:`, error.message);
            
            return {
                success: false,
                error: error.message,
                to: recipientEmail,
                attemptedAt: new Date().toISOString()
            };
        }
    }

    async sendBulkEmergencyEmail(emailAddresses, emergencyData) {
        const results = [];
        
        console.log(`📧 Sending emergency emails to ${emailAddresses.length} recipients...`);
        
        for (const email of emailAddresses) {
            const result = await this.sendEmergencyEmail(email, emergencyData);
            results.push(result);
            
            // Small delay between emails to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        const successCount = results.filter(r => r.success).length;
        console.log(`📊 Email Delivery Summary: ${successCount}/${results.length} successful`);
        
        return {
            totalSent: emailAddresses.length,
            successfulSent: successCount,
            failedSent: emailAddresses.length - successCount,
            results: results
        };
    }

    formatEmergencyEmail(emergencyData) {
        const { userName, location, timestamp, vitals, emergencyType, patientId } = emergencyData;
        
        const html = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Emergency Alert</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
                .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 10px; padding: 30px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
                .header { background: linear-gradient(135deg, #ff4757, #ff3838); color: white; padding: 20px; border-radius: 10px; text-align: center; margin-bottom: 30px; }
                .alert-icon { font-size: 48px; margin-bottom: 10px; }
                .title { font-size: 28px; font-weight: bold; margin: 0; }
                .subtitle { font-size: 16px; margin: 5px 0 0 0; opacity: 0.9; }
                .content { line-height: 1.6; }
                .info-row { margin: 15px 0; padding: 15px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #ff4757; }
                .label { font-weight: bold; color: #333; }
                .value { color: #555; margin-left: 10px; }
                .vitals-table { width: 100%; border-collapse: collapse; margin: 15px 0; }
                .vitals-table th, .vitals-table td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
                .vitals-table th { background-color: #f8f9fa; font-weight: bold; }
                .status-elevated { color: #ff4757; font-weight: bold; }
                .status-normal { color: #2ed573; font-weight: bold; }
                .status-low { color: #ffa502; font-weight: bold; }
                .footer { margin-top: 30px; padding: 20px; background: #f8f9fa; border-radius: 8px; text-align: center; }
                .emergency-numbers { background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px; padding: 15px; margin: 20px 0; }
                .map-link { display: inline-block; background: #0984e3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 10px; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <div class="alert-icon">🚨</div>
                    <h1 class="title">EMERGENCY ALERT</h1>
                    <p class="subtitle">Immediate attention required</p>
                </div>
                
                <div class="content">
                    <div class="info-row">
                        <span class="label">Patient Name:</span>
                        <span class="value">${userName}</span>
                    </div>
                    
                    <div class="info-row">
                        <span class="label">Emergency Type:</span>
                        <span class="value">${emergencyType || 'Medical Emergency'}</span>
                    </div>
                    
                    <div class="info-row">
                        <span class="label">Alert Time:</span>
                        <span class="value">${new Date(timestamp).toLocaleString()}</span>
                    </div>
                    
                    ${location ? `
                    <div class="info-row">
                        <span class="label">Location:</span>
                        <span class="value">${location.address || 'GPS coordinates available'}</span>
                        ${location.coordinates ? `
                        <br>
                        <a href="https://maps.google.com/?q=${location.coordinates.latitude},${location.coordinates.longitude}" 
                           target="_blank" class="map-link">📍 View on Google Maps</a>
                        ` : ''}
                    </div>
                    ` : ''}
                    
                    ${vitals && vitals.length > 0 ? `
                    <div class="info-row">
                        <span class="label">Recent Vitals:</span>
                        <table class="vitals-table">
                            <thead>
                                <tr>
                                    <th>Vital Sign</th>
                                    <th>Value</th>
                                    <th>Status</th>
                                    <th>Recorded</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${vitals.slice(0, 5).map(vital => `
                                <tr>
                                    <td>${vital.type}</td>
                                    <td>${vital.value} ${vital.unit}</td>
                                    <td><span class="status-${vital.status}">${vital.status.toUpperCase()}</span></td>
                                    <td>${new Date(vital.timestamp || Date.now()).toLocaleTimeString()}</td>
                                </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                    ` : ''}
                    
                    <div class="emergency-numbers">
                        <h3>📞 Emergency Contact Information</h3>
                        <p><strong>Indian Emergency Services:</strong></p>
                        <ul>
                            <li>Police: 100</li>
                            <li>Fire: 101</li>
                            <li>Ambulance: 108</li>
                            <li>Unified Emergency: 112</li>
                        </ul>
                    </div>
                </div>
                
                <div class="footer">
                    <p><strong>This is an automated emergency alert from CareLoop Health Monitoring System.</strong></p>
                    <p>Please respond immediately and contact emergency services if needed.</p>
                    <p><em>Alert generated on ${new Date().toLocaleString()}</em></p>
                </div>
            </div>
        </body>
        </html>`;
        
        // Plain text version for compatibility
        const text = `
🚨 EMERGENCY ALERT 🚨

Patient: ${userName}
Emergency Type: ${emergencyType || 'Medical Emergency'}
Time: ${new Date(timestamp).toLocaleString()}

${location ? `Location: ${location.address || 'GPS coordinates available'}
${location.coordinates ? `GPS: ${location.coordinates.latitude}, ${location.coordinates.longitude}` : ''}` : ''}

${vitals && vitals.length > 0 ? `
Recent Vitals:
${vitals.slice(0, 3).map(vital => `• ${vital.type}: ${vital.value} ${vital.unit} (${vital.status})`).join('\n')}` : ''}

Emergency Services (India):
• Police: 100
• Fire: 101  
• Ambulance: 108
• Unified Emergency: 112

This is an automated emergency alert from CareLoop. Please respond immediately.
        `;
        
        return { html, text };
    }

    async sendTestEmail(recipientEmail) {
        const testData = {
            userName: 'Test Patient',
            emergencyType: 'Test Alert - System Verification',
            timestamp: new Date().toISOString(),
            location: {
                address: 'Test Location, Bangalore, Karnataka',
                coordinates: { latitude: 12.9716, longitude: 77.5946 }
            },
            vitals: [
                { type: 'Heart Rate', value: 120, unit: 'bpm', status: 'elevated', timestamp: new Date().toISOString() },
                { type: 'Blood Pressure', value: '140/90', unit: 'mmHg', status: 'elevated', timestamp: new Date().toISOString() },
                { type: 'Temperature', value: 98.6, unit: '°F', status: 'normal', timestamp: new Date().toISOString() }
            ]
        };
        
        return await this.sendEmergencyEmail(recipientEmail, testData);
    }
}

module.exports = new EmailService();