#!/usr/bin/env node

/**
 * HealthEase Email Sender - Real Email Test
 * Sends actual test emails using nodemailer
 */

import nodemailer from 'nodemailer';
import readline from 'readline';

// Email template generator
function generateVitalsAlertEmail(alert, recipientName) {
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

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: ${tierColors[escalationTier]}; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
    .content { background: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
    .vital-card { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid ${tierColors[escalationTier]}; border-radius: 4px; }
    .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; background: #f5f5f5; border-radius: 0 0 8px 8px; }
    .button { display: inline-block; padding: 12px 24px; background: ${tierColors[escalationTier]}; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
    ul { padding-left: 20px; }
    li { margin: 8px 0; }
    h1, h2, h3 { margin: 10px 0; }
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
      <p><strong>This is a TEST email from HealthEase Health Monitoring System.</strong></p>
      <p>For urgent concerns, please call emergency services immediately.</p>
      <p style="font-size: 10px; color: #999;">Test sent: ${new Date().toLocaleString()}</p>
    </div>
  </div>
</body>
</html>`;
}

// Test alert data
const testAlerts = {
    normal: {
        id: 'alert_test_001',
        patientName: 'John Doe',
        riskScore: 15,
        escalationTier: 1,
        criticalVitals: [
            { type: 'Blood Pressure', value: '135/88', unit: 'mmHg', message: 'Slightly elevated but within acceptable range' }
        ],
        escalationPlan: {
            actions: ['Monitor blood pressure daily', 'Reduce sodium intake']
        },
        timestamp: new Date().toISOString()
    },
    emergency: {
        id: 'alert_test_002',
        patientName: 'Mary Williams',
        riskScore: 95,
        escalationTier: 4,
        criticalVitals: [
            { type: 'Blood Pressure', value: '185/120', unit: 'mmHg', message: 'CRITICAL - Hypertensive Emergency' },
            { type: 'Heart Rate', value: '125', unit: 'bpm', message: 'Severe tachycardia' },
            { type: 'Blood Oxygen', value: '82', unit: '%', message: 'CRITICAL - Severe hypoxia' }
        ],
        escalationPlan: {
            actions: ['🚨 CALL 911 IMMEDIATELY', 'Patient requires emergency transport', 'Stay with patient until help arrives']
        },
        timestamp: new Date().toISOString()
    }
};

// Create readline interface for user input
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(query) {
    return new Promise(resolve => rl.question(query, resolve));
}

async function sendTestEmail() {
    console.log('\n📧 HealthEase Email Sender - Test Mode\n');
    console.log('='.repeat(60));
    
    // Get recipient email
    const toEmail = await question('\n📬 Enter recipient email address: ');
    
    if (!toEmail || !toEmail.includes('@')) {
        console.log('❌ Invalid email address!');
        rl.close();
        return;
    }
    
    // Choose scenario
    console.log('\n🎭 Choose test scenario:');
    console.log('1. Normal Alert (Tier 1 - Green)');
    console.log('2. Emergency Alert (Tier 4 - Red)');
    
    const choice = await question('\nEnter choice (1 or 2): ');
    const scenario = choice === '2' ? 'emergency' : 'normal';
    const alert = testAlerts[scenario];
    
    // Get recipient name
    const recipientName = await question('\n👤 Enter recipient name: ') || 'Test User';
    
    console.log('\n⚙️  Email Service Configuration:');
    console.log('1. Gmail (requires app password)');
    console.log('2. Test Mode (Ethereal - fake SMTP, shows preview link)');
    
    const serviceChoice = await question('\nEnter choice (1 or 2): ');
    
    let transporter;
    
    if (serviceChoice === '1') {
        // Gmail configuration
        const gmailUser = await question('\n📧 Gmail address: ');
        const gmailPass = await question('🔑 Gmail app password: ');
        
        transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: gmailUser,
                pass: gmailPass
            }
        });
        
        console.log('\n✅ Using Gmail service');
    } else {
        // Ethereal test account (fake SMTP)
        console.log('\n🔧 Creating test email account...');
        const testAccount = await nodemailer.createTestAccount();
        
        transporter = nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass
            }
        });
        
        console.log('✅ Using Ethereal test service (fake SMTP)');
        console.log(`📬 Test account: ${testAccount.user}`);
    }
    
    // Generate email HTML
    const htmlContent = generateVitalsAlertEmail(alert, recipientName);
    
    // Email options
    const tierLabels = {
        1: 'Minor Concern',
        2: 'Moderate Concern',
        3: 'Serious Concern',
        4: 'CRITICAL EMERGENCY'
    };
    
    const mailOptions = {
        from: '"HealthEase Alerts" <alerts@healthease.app>',
        to: toEmail,
        subject: `${alert.escalationTier === 4 ? '🚨 URGENT' : '⚠️'} Health Alert - ${alert.patientName}`,
        html: htmlContent,
        text: `Health Alert for ${alert.patientName}\n\nRisk Score: ${alert.riskScore}%\nLevel: Tier ${alert.escalationTier} - ${tierLabels[alert.escalationTier]}\n\nCritical Vitals:\n${alert.criticalVitals.map(v => `- ${v.type}: ${v.value} ${v.unit} - ${v.message}`).join('\n')}\n\nRecommended Actions:\n${alert.escalationPlan.actions.map((a, i) => `${i + 1}. ${a}`).join('\n')}\n\nView full alert: https://healthease.app/alerts/${alert.id}`
    };
    
    console.log('\n📤 Sending email...');
    console.log('-'.repeat(60));
    console.log(`From: ${mailOptions.from}`);
    console.log(`To: ${toEmail}`);
    console.log(`Subject: ${mailOptions.subject}`);
    console.log(`Scenario: ${scenario.toUpperCase()}`);
    console.log(`Patient: ${alert.patientName}`);
    console.log(`Risk: ${alert.riskScore}%`);
    console.log(`Tier: ${alert.escalationTier}`);
    console.log('-'.repeat(60));
    
    try {
        const info = await transporter.sendMail(mailOptions);
        
        console.log('\n✅ EMAIL SENT SUCCESSFULLY!\n');
        console.log('📊 Delivery Info:');
        console.log(`Message ID: ${info.messageId}`);
        console.log(`Response: ${info.response}`);
        
        if (serviceChoice === '2') {
            console.log('\n🔗 Preview URL (Ethereal):');
            console.log(nodemailer.getTestMessageUrl(info));
            console.log('\n💡 Open this URL in your browser to see the email!');
        } else {
            console.log('\n📬 Email delivered to Gmail inbox!');
            console.log('Check your email at: https://mail.google.com');
        }
        
        console.log('\n' + '='.repeat(60));
        console.log('✨ Test Complete!');
        console.log('='.repeat(60));
        
    } catch (error) {
        console.error('\n❌ EMAIL SEND FAILED!');
        console.error(`Error: ${error.message}`);
        
        if (error.message.includes('Authentication')) {
            console.log('\n💡 Gmail Troubleshooting:');
            console.log('1. Enable 2-factor authentication on your Gmail');
            console.log('2. Generate an "App Password" at: https://myaccount.google.com/apppasswords');
            console.log('3. Use the app password (not your regular password)');
        }
    }
    
    rl.close();
}

// Run the email sender
sendTestEmail().catch(err => {
    console.error('Fatal error:', err);
    rl.close();
});
