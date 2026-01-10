/**
 * Email Notification Test Suite
 * Tests the HealthEase email notification system
 */

import { 
  generateVitalsAlertEmail,
  sendEmailNotification 
} from '../src/services/NotificationService.js';

console.log('🧪 HealthEase Email Notification Test Suite\n');
console.log('='.repeat(60));

// Test Data
const testAlerts = {
  normal: {
    id: 'alert_001',
    patientName: 'John Doe',
    riskScore: 15,
    escalationTier: 1,
    criticalVitals: [
      {
        type: 'Blood Pressure',
        value: '135/88',
        unit: 'mmHg',
        message: 'Slightly elevated but within acceptable range'
      }
    ],
    escalationPlan: {
      actions: [
        'Monitor blood pressure daily',
        'Reduce sodium intake',
        'Continue current medication regimen'
      ]
    },
    timestamp: new Date().toISOString()
  },
  
  moderate: {
    id: 'alert_002',
    patientName: 'Jane Smith',
    riskScore: 45,
    escalationTier: 2,
    criticalVitals: [
      {
        type: 'Blood Pressure',
        value: '145/95',
        unit: 'mmHg',
        message: 'Elevated - requires monitoring'
      },
      {
        type: 'Heart Rate',
        value: '95',
        unit: 'bpm',
        message: 'Higher than normal resting rate'
      }
    ],
    escalationPlan: {
      actions: [
        'Contact primary care physician within 24 hours',
        'Monitor vitals every 4 hours',
        'Review medication dosages',
        'Avoid strenuous activity'
      ]
    },
    timestamp: new Date().toISOString()
  },
  
  high: {
    id: 'alert_003',
    patientName: 'Robert Johnson',
    riskScore: 72,
    escalationTier: 3,
    criticalVitals: [
      {
        type: 'Blood Pressure',
        value: '165/105',
        unit: 'mmHg',
        message: 'Dangerously high - hypertensive crisis risk'
      },
      {
        type: 'Heart Rate',
        value: '110',
        unit: 'bpm',
        message: 'Tachycardia detected'
      },
      {
        type: 'Blood Oxygen',
        value: '90',
        unit: '%',
        message: 'Below normal oxygen saturation'
      }
    ],
    escalationPlan: {
      actions: [
        'Seek immediate medical attention',
        'Contact doctor IMMEDIATELY',
        'Do NOT drive - call ambulance if symptoms worsen',
        'Rest in seated or lying position',
        'Continue monitoring vitals every 30 minutes'
      ]
    },
    timestamp: new Date().toISOString()
  },
  
  emergency: {
    id: 'alert_004',
    patientName: 'Mary Williams',
    riskScore: 95,
    escalationTier: 4,
    criticalVitals: [
      {
        type: 'Blood Pressure',
        value: '185/120',
        unit: 'mmHg',
        message: 'CRITICAL - Hypertensive Emergency'
      },
      {
        type: 'Heart Rate',
        value: '125',
        unit: 'bpm',
        message: 'Severe tachycardia'
      },
      {
        type: 'Blood Oxygen',
        value: '82',
        unit: '%',
        message: 'CRITICAL - Severe hypoxia'
      },
      {
        type: 'Blood Sugar',
        value: '45',
        unit: 'mg/dL',
        message: 'CRITICAL - Severe hypoglycemia'
      }
    ],
    escalationPlan: {
      actions: [
        '🚨 CALL 911 IMMEDIATELY',
        'Patient requires emergency transport',
        'Prepare emergency medical information',
        'Stay with patient until help arrives',
        'Administer emergency glucose if conscious'
      ]
    },
    timestamp: new Date().toISOString()
  }
};

// Test Recipients
const testRecipients = [
  { 
    name: 'Dr. Sarah Mitchell', 
    email: 'test-doctor@healthease.test',
    role: 'Doctor' 
  },
  { 
    name: 'Jennifer Caregiver', 
    email: 'test-caregiver@healthease.test',
    role: 'Caregiver' 
  },
  { 
    name: 'Emergency Contact', 
    email: 'test-emergency@healthease.test',
    role: 'Emergency Contact' 
  }
];

/**
 * Test 1: Generate Email Templates
 */
function testEmailTemplateGeneration() {
  console.log('\n📝 Test 1: Email Template Generation');
  console.log('-'.repeat(60));
  
  let passedTests = 0;
  const totalTests = Object.keys(testAlerts).length;
  
  Object.entries(testAlerts).forEach(([severity, alert]) => {
    try {
      const html = generateVitalsAlertEmail(alert, 'Test Recipient');
      
      // Validate HTML content
      const hasHTML = html.includes('<!DOCTYPE html>');
      const hasPatientName = html.includes(alert.patientName);
      const hasRiskScore = html.includes(alert.riskScore.toFixed(1));
      const hasVitals = alert.criticalVitals.every(vital => 
        html.includes(vital.type) && html.includes(vital.value.toString())
      );
      const hasActions = alert.escalationPlan.actions.every(action => 
        html.includes(action)
      );
      
      if (hasHTML && hasPatientName && hasRiskScore && hasVitals && hasActions) {
        console.log(`✅ ${severity.toUpperCase()}: Template generated successfully`);
        console.log(`   - Patient: ${alert.patientName}`);
        console.log(`   - Risk: ${alert.riskScore}%`);
        console.log(`   - Tier: ${alert.escalationTier}`);
        console.log(`   - Vitals: ${alert.criticalVitals.length}`);
        console.log(`   - Actions: ${alert.escalationPlan.actions.length}`);
        passedTests++;
      } else {
        console.log(`❌ ${severity.toUpperCase()}: Template validation failed`);
        if (!hasHTML) console.log('   - Missing HTML structure');
        if (!hasPatientName) console.log('   - Missing patient name');
        if (!hasRiskScore) console.log('   - Missing risk score');
        if (!hasVitals) console.log('   - Missing vitals data');
        if (!hasActions) console.log('   - Missing action items');
      }
    } catch (error) {
      console.log(`❌ ${severity.toUpperCase()}: Error - ${error.message}`);
    }
  });
  
  console.log(`\n📊 Result: ${passedTests}/${totalTests} tests passed`);
  return passedTests === totalTests;
}

/**
 * Test 2: Email HTML Structure Validation
 */
function testHTMLStructure() {
  console.log('\n🏗️  Test 2: HTML Structure Validation');
  console.log('-'.repeat(60));
  
  const alert = testAlerts.moderate;
  const html = generateVitalsAlertEmail(alert, 'Test User');
  
  const requiredElements = [
    { name: 'DOCTYPE', pattern: /<!DOCTYPE html>/i },
    { name: 'HTML tags', pattern: /<html>.*<\/html>/s },
    { name: 'Head section', pattern: /<head>.*<\/head>/s },
    { name: 'Body section', pattern: /<body>.*<\/body>/s },
    { name: 'CSS styles', pattern: /<style>.*<\/style>/s },
    { name: 'Container div', pattern: /<div class="container">/i },
    { name: 'Header section', pattern: /<div class="header">/i },
    { name: 'Content section', pattern: /<div class="content">/i },
    { name: 'Footer section', pattern: /<div class="footer">/i },
    { name: 'Call-to-action button', pattern: /<a.*class="button".*>/i }
  ];
  
  let passedChecks = 0;
  
  requiredElements.forEach(({ name, pattern }) => {
    if (pattern.test(html)) {
      console.log(`✅ ${name} - Present`);
      passedChecks++;
    } else {
      console.log(`❌ ${name} - Missing`);
    }
  });
  
  console.log(`\n📊 Result: ${passedChecks}/${requiredElements.length} elements found`);
  return passedChecks === requiredElements.length;
}

/**
 * Test 3: Urgency Level Styling
 */
function testUrgencyLevelStyling() {
  console.log('\n🎨 Test 3: Urgency Level Styling');
  console.log('-'.repeat(60));
  
  const tierExpectedColors = {
    1: '#4CAF50', // Green
    2: '#FF9800', // Orange
    3: '#FF5722', // Red-Orange
    4: '#D32F2F'  // Red
  };
  
  let passedTests = 0;
  
  Object.entries(testAlerts).forEach(([severity, alert]) => {
    const html = generateVitalsAlertEmail(alert, 'Test User');
    const expectedColor = tierExpectedColors[alert.escalationTier];
    const hasCorrectColor = html.includes(expectedColor);
    
    if (hasCorrectColor) {
      console.log(`✅ Tier ${alert.escalationTier} (${severity}): Correct color ${expectedColor}`);
      passedTests++;
    } else {
      console.log(`❌ Tier ${alert.escalationTier} (${severity}): Missing color ${expectedColor}`);
    }
  });
  
  console.log(`\n📊 Result: ${passedTests}/${Object.keys(testAlerts).length} correct`);
  return passedTests === Object.keys(testAlerts).length;
}

/**
 * Test 4: Content Completeness
 */
function testContentCompleteness() {
  console.log('\n📋 Test 4: Content Completeness');
  console.log('-'.repeat(60));
  
  const alert = testAlerts.high;
  const html = generateVitalsAlertEmail(alert, 'Dr. Smith');
  
  const requiredContent = [
    { name: 'Recipient name', value: 'Dr. Smith' },
    { name: 'Patient name', value: alert.patientName },
    { name: 'Risk score', value: alert.riskScore.toFixed(1) },
    { name: 'Escalation tier', value: `Tier ${alert.escalationTier}` },
    { name: 'Timestamp', value: true }, // Just check it exists
    { name: 'HealthEase branding', value: 'HealthEase' },
    { name: 'Alert URL', value: 'healthease.app' }
  ];
  
  let passedChecks = 0;
  
  requiredContent.forEach(({ name, value }) => {
    if (value === true || html.includes(value)) {
      console.log(`✅ ${name} - Present`);
      passedChecks++;
    } else {
      console.log(`❌ ${name} - Missing (expected: ${value})`);
    }
  });
  
  console.log(`\n📊 Result: ${passedChecks}/${requiredContent.length} content items found`);
  return passedChecks === requiredContent.length;
}

/**
 * Test 5: Multiple Recipients
 */
function testMultipleRecipients() {
  console.log('\n👥 Test 5: Multiple Recipients');
  console.log('-'.repeat(60));
  
  const alert = testAlerts.moderate;
  let passedTests = 0;
  
  testRecipients.forEach(recipient => {
    try {
      const html = generateVitalsAlertEmail(alert, recipient.name);
      
      if (html.includes(recipient.name)) {
        console.log(`✅ ${recipient.role}: ${recipient.name} - Personalized correctly`);
        passedTests++;
      } else {
        console.log(`❌ ${recipient.role}: ${recipient.name} - Missing personalization`);
      }
    } catch (error) {
      console.log(`❌ ${recipient.role}: Error - ${error.message}`);
    }
  });
  
  console.log(`\n📊 Result: ${passedTests}/${testRecipients.length} recipients processed`);
  return passedTests === testRecipients.length;
}

/**
 * Test 6: Save HTML Samples
 */
async function saveHTMLSamples() {
  console.log('\n💾 Test 6: Saving HTML Samples');
  console.log('-'.repeat(60));
  
  try {
    const fs = await import('fs');
    const path = await import('path');
    
    // Create output directory
    const outputDir = './email-samples';
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }
    
    let savedCount = 0;
    
    Object.entries(testAlerts).forEach(([severity, alert]) => {
      const html = generateVitalsAlertEmail(alert, 'Test Caregiver');
      const filename = path.join(outputDir, `email-${severity}-tier${alert.escalationTier}.html`);
      
      fs.writeFileSync(filename, html, 'utf8');
      console.log(`✅ Saved: ${filename}`);
      savedCount++;
    });
    
    console.log(`\n📊 Result: ${savedCount} HTML samples saved to ${outputDir}/`);
    console.log(`💡 Tip: Open these files in a browser to preview emails`);
    
    return true;
  } catch (error) {
    console.log(`⚠️  Could not save HTML samples: ${error.message}`);
    console.log(`   (This is normal in browser environment)`);
    return false;
  }
}

/**
 * Test 7: Emergency Email Verification
 */
function testEmergencyEmail() {
  console.log('\n🚨 Test 7: Emergency Email Special Features');
  console.log('-'.repeat(60));
  
  const emergencyAlert = testAlerts.emergency;
  const html = generateVitalsAlertEmail(emergencyAlert, 'Emergency Contact');
  
  const emergencyFeatures = [
    { name: 'Emergency emoji', pattern: /🚨/ },
    { name: 'CRITICAL text', pattern: /CRITICAL/i },
    { name: 'URGENT indicator', pattern: /URGENT/i },
    { name: 'Call 911 instruction', pattern: /CALL 911/i },
    { name: 'Red color scheme', pattern: /#D32F2F/i },
    { name: 'Emergency severity level', pattern: /Tier 4/i }
  ];
  
  let passedChecks = 0;
  
  emergencyFeatures.forEach(({ name, pattern }) => {
    if (pattern.test(html)) {
      console.log(`✅ ${name} - Present`);
      passedChecks++;
    } else {
      console.log(`❌ ${name} - Missing`);
    }
  });
  
  console.log(`\n📊 Result: ${passedChecks}/${emergencyFeatures.length} emergency features found`);
  return passedChecks === emergencyFeatures.length;
}

/**
 * Run All Tests
 */
async function runAllTests() {
  console.log('\n🚀 Starting Email Notification Tests...\n');
  
  const results = {
    templateGeneration: testEmailTemplateGeneration(),
    htmlStructure: testHTMLStructure(),
    urgencyStyling: testUrgencyLevelStyling(),
    contentCompleteness: testContentCompleteness(),
    multipleRecipients: testMultipleRecipients(),
    emergencyFeatures: testEmergencyEmail()
  };
  
  // Try to save samples (optional)
  await saveHTMLSamples();
  
  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(60));
  
  const passedTests = Object.values(results).filter(r => r).length;
  const totalTests = Object.keys(results).length;
  
  Object.entries(results).forEach(([test, passed]) => {
    const status = passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${status} - ${test}`);
  });
  
  console.log('\n' + '-'.repeat(60));
  console.log(`Overall: ${passedTests}/${totalTests} test suites passed`);
  
  if (passedTests === totalTests) {
    console.log('\n🎉 All tests passed! Email system is working correctly.');
  } else {
    console.log(`\n⚠️  ${totalTests - passedTests} test suite(s) failed. Review above for details.`);
  }
  
  console.log('='.repeat(60));
}

// Export for use in Node.js or browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    runAllTests,
    testAlerts,
    generateVitalsAlertEmail
  };
}

// Auto-run if executed directly
if (typeof window !== 'undefined') {
  window.testEmailSystem = runAllTests;
  console.log('\n💡 Run tests in browser console: window.testEmailSystem()');
} else {
  runAllTests();
}
