#!/usr/bin/env node

/**
 * Email Notification System Test - Node.js Version
 * Run: node email-test-node.js
 */

// Test Data
const testAlerts = {
    normal: {
        id: 'alert_001',
        patientName: 'John Doe',
        riskScore: 15,
        escalationTier: 1,
        criticalVitals: [
            { type: 'Blood Pressure', value: '135/88', unit: 'mmHg', message: 'Slightly elevated' }
        ],
        escalationPlan: {
            actions: ['Monitor blood pressure daily', 'Reduce sodium intake']
        },
        timestamp: new Date().toISOString()
    },
    moderate: {
        id: 'alert_002',
        patientName: 'Jane Smith',
        riskScore: 45,
        escalationTier: 2,
        criticalVitals: [
            { type: 'Blood Pressure', value: '145/95', unit: 'mmHg', message: 'Elevated' },
            { type: 'Heart Rate', value: '95', unit: 'bpm', message: 'Higher than normal' }
        ],
        escalationPlan: {
            actions: ['Contact physician within 24 hours', 'Monitor every 4 hours']
        },
        timestamp: new Date().toISOString()
    },
    high: {
        id: 'alert_003',
        patientName: 'Robert Johnson',
        riskScore: 72,
        escalationTier: 3,
        criticalVitals: [
            { type: 'Blood Pressure', value: '165/105', unit: 'mmHg', message: 'Dangerously high' },
            { type: 'Heart Rate', value: '110', unit: 'bpm', message: 'Tachycardia' },
            { type: 'Blood Oxygen', value: '90', unit: '%', message: 'Below normal' }
        ],
        escalationPlan: {
            actions: ['Seek immediate medical attention', 'Contact doctor IMMEDIATELY']
        },
        timestamp: new Date().toISOString()
    },
    emergency: {
        id: 'alert_004',
        patientName: 'Mary Williams',
        riskScore: 95,
        escalationTier: 4,
        criticalVitals: [
            { type: 'Blood Pressure', value: '185/120', unit: 'mmHg', message: 'CRITICAL' },
            { type: 'Heart Rate', value: '125', unit: 'bpm', message: 'Severe tachycardia' },
            { type: 'Blood Oxygen', value: '82', unit: '%', message: 'CRITICAL hypoxia' },
            { type: 'Blood Sugar', value: '45', unit: 'mg/dL', message: 'CRITICAL hypoglycemia' }
        ],
        escalationPlan: {
            actions: ['🚨 CALL 911 IMMEDIATELY', 'Patient requires emergency transport']
        },
        timestamp: new Date().toISOString()
    }
};

// Email Generator Function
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
</html>`;
}

// Test Functions
console.log('\n🧪 HealthEase Email Notification Test Suite\n');
console.log('='.repeat(60));

let totalTests = 0;
let passedTests = 0;

// Test 1: Template Generation
console.log('\n📝 Test 1: Email Template Generation');
console.log('-'.repeat(60));

Object.entries(testAlerts).forEach(([severity, alert]) => {
    totalTests++;
    try {
        const html = generateVitalsAlertEmail(alert, 'Test User');
        
        const hasHTML = html.includes('<!DOCTYPE html>');
        const hasPatient = html.includes(alert.patientName);
        const hasRisk = html.includes(alert.riskScore.toFixed(1));
        const hasTier = html.includes(`Tier ${alert.escalationTier}`);
        
        if (hasHTML && hasPatient && hasRisk && hasTier) {
            console.log(`✅ ${severity.toUpperCase()}: Generated successfully`);
            console.log(`   - Patient: ${alert.patientName}`);
            console.log(`   - Risk: ${alert.riskScore}%`);
            console.log(`   - Tier: ${alert.escalationTier}`);
            console.log(`   - Size: ${html.length} chars`);
            passedTests++;
        } else {
            console.log(`❌ ${severity.toUpperCase()}: Validation failed`);
        }
    } catch (error) {
        console.log(`❌ ${severity.toUpperCase()}: Error - ${error.message}`);
    }
});

// Test 2: HTML Structure
console.log('\n🏗️  Test 2: HTML Structure Validation');
console.log('-'.repeat(60));

const testHTML = generateVitalsAlertEmail(testAlerts.moderate, 'Test User');
const structures = [
    { name: 'DOCTYPE', pattern: /<!DOCTYPE html>/i },
    { name: 'HTML tags', pattern: /<html>.*<\/html>/s },
    { name: 'CSS styles', pattern: /<style>.*<\/style>/s },
    { name: 'Container', pattern: /<div class="container">/i },
    { name: 'Header', pattern: /<div class="header">/i },
    { name: 'Content', pattern: /<div class="content">/i },
    { name: 'Footer', pattern: /<div class="footer">/i }
];

structures.forEach(({ name, pattern }) => {
    totalTests++;
    if (pattern.test(testHTML)) {
        console.log(`✅ ${name} - Present`);
        passedTests++;
    } else {
        console.log(`❌ ${name} - Missing`);
    }
});

// Test 3: Urgency Colors
console.log('\n🎨 Test 3: Urgency Level Color Coding');
console.log('-'.repeat(60));

const expectedColors = {
    1: '#4CAF50',
    2: '#FF9800',
    3: '#FF5722',
    4: '#D32F2F'
};

Object.entries(testAlerts).forEach(([severity, alert]) => {
    totalTests++;
    const html = generateVitalsAlertEmail(alert, 'Test User');
    const expectedColor = expectedColors[alert.escalationTier];
    
    if (html.includes(expectedColor)) {
        console.log(`✅ Tier ${alert.escalationTier} (${severity}): ${expectedColor}`);
        passedTests++;
    } else {
        console.log(`❌ Tier ${alert.escalationTier} (${severity}): Missing ${expectedColor}`);
    }
});

// Test 4: Emergency Features
console.log('\n🚨 Test 4: Emergency Email Features');
console.log('-'.repeat(60));

const emergencyHTML = generateVitalsAlertEmail(testAlerts.emergency, 'Test User');
const emergencyFeatures = [
    { name: 'Emergency emoji', pattern: /🚨/ },
    { name: 'CRITICAL text', pattern: /CRITICAL/i },
    { name: 'Red color', pattern: /#D32F2F/i },
    { name: 'Tier 4 label', pattern: /Tier 4/i },
    { name: 'All vitals', value: testAlerts.emergency.criticalVitals.length }
];

emergencyFeatures.forEach(({ name, pattern, value }) => {
    totalTests++;
    if (pattern) {
        if (pattern.test(emergencyHTML)) {
            console.log(`✅ ${name} - Present`);
            passedTests++;
        } else {
            console.log(`❌ ${name} - Missing`);
        }
    } else if (value) {
        const count = (emergencyHTML.match(/<div class="vital-card">/g) || []).length;
        if (count >= value) {
            console.log(`✅ ${name} - ${count} vitals found`);
            passedTests++;
        } else {
            console.log(`❌ ${name} - Only ${count}/${value} vitals`);
        }
    }
});

// Summary
console.log('\n' + '='.repeat(60));
console.log('📊 TEST SUMMARY');
console.log('='.repeat(60));
console.log(`Total Tests: ${totalTests}`);
console.log(`Passed: ${passedTests}`);
console.log(`Failed: ${totalTests - passedTests}`);
console.log(`Success Rate: ${((passedTests/totalTests)*100).toFixed(1)}%`);

if (passedTests === totalTests) {
    console.log('\n🎉 All tests passed! Email system is working correctly.');
} else {
    console.log(`\n⚠️  ${totalTests - passedTests} test(s) failed.`);
}

// Save sample emails
console.log('\n💾 Saving Email Samples...');
console.log('-'.repeat(60));

const fs = require('fs');
const path = require('path');

try {
    const outputDir = './email-samples';
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }
    
    let savedCount = 0;
    
    Object.entries(testAlerts).forEach(([scenario, alert]) => {
        const html = generateVitalsAlertEmail(alert, 'Test Caregiver');
        const filename = path.join(outputDir, `healthease-email-${scenario}-tier${alert.escalationTier}.html`);
        
        fs.writeFileSync(filename, html, 'utf8');
        console.log(`✅ Saved: ${filename}`);
        savedCount++;
    });
    
    console.log(`\n✅ Saved ${savedCount} email samples to ${outputDir}/`);
    console.log(`💡 Open these HTML files in a browser to preview the emails`);
} catch (error) {
    console.log(`❌ Could not save samples: ${error.message}`);
}

console.log('\n' + '='.repeat(60));
console.log('✅ Testing Complete!');
console.log('='.repeat(60) + '\n');
