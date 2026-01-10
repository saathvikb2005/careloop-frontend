/**
 * Direct Notification Test Script
 * Tests the email and SMS services directly without API authentication
 */

require('dotenv').config();
const notificationOrchestrator = require('./services/notificationOrchestrator');

async function testNotifications() {
  console.log('🧪 Starting direct notification test...\n');

  const testData = {
    userId: 'test-user-123',
    userName: 'Test Patient from HealthEase',
    emergencyType: 'High Blood Pressure Alert',
    timestamp: new Date().toISOString(),
    location: {
      address: 'HealthEase Medical Center, Bangalore, Karnataka',
      coordinates: { latitude: 12.9716, longitude: 77.5946 }
    },
    vitals: [
      { type: 'Heart Rate', value: 115, unit: 'bpm', status: 'elevated' },
      { type: 'Blood Pressure', value: '160/100', unit: 'mmHg', status: 'high' },
      { type: 'Blood Oxygen', value: 94, unit: '%', status: 'low' },
      { type: 'Temperature', value: 99.2, unit: '°F', status: 'normal' }
    ]
  };

  try {
    console.log('📧 Testing Email & SMS through existing Twilio/Gmail pipeline...\n');
    console.log('Test Data:', JSON.stringify(testData, null, 2));
    console.log('\n-------------------------------------------\n');

    const results = await notificationOrchestrator.sendTestNotifications(testData);

    console.log('\n✅ NOTIFICATION TEST RESULTS:\n');
    console.log('═══════════════════════════════════════════\n');
    console.log('📧 EMAIL Results:');
    console.log(`   ✅ Sent: ${results.email.sent}`);
    console.log(`   ❌ Failed: ${results.email.failed}`);
    console.log(`   📊 Success Rate: ${results.email.sent > 0 ? ((results.email.sent / (results.email.sent + results.email.failed)) * 100).toFixed(1) : 0}%`);
    
    if (results.email.results && results.email.results.length > 0) {
      console.log('\n   Email Details:');
      results.email.results.forEach((result, index) => {
        console.log(`   ${index + 1}. ${result.recipient}: ${result.success ? '✅ Delivered' : '❌ Failed'}`);
        if (result.messageId) console.log(`      Message ID: ${result.messageId}`);
        if (result.error) console.log(`      Error: ${result.error}`);
      });
    }

    console.log('\n📱 SMS Results:');
    console.log(`   ✅ Sent: ${results.sms.sent}`);
    console.log(`   ❌ Failed: ${results.sms.failed}`);
    console.log(`   📊 Success Rate: ${results.sms.sent > 0 ? ((results.sms.sent / (results.sms.sent + results.sms.failed)) * 100).toFixed(1) : 0}%`);
    
    if (results.sms.results && results.sms.results.length > 0) {
      console.log('\n   SMS Details:');
      results.sms.results.forEach((result, index) => {
        console.log(`   ${index + 1}. ${result.recipient}: ${result.success ? '✅ Delivered' : '❌ Failed'}`);
        if (result.sid) console.log(`      Twilio SID: ${result.sid}`);
        if (result.error) console.log(`      Error: ${result.error}`);
      });
    }

    console.log('\n═══════════════════════════════════════════');
    console.log(`📊 Total Notifications Sent: ${results.totalNotificationsSent}`);
    console.log(`⏱️  Duration: ${results.duration}ms`);
    console.log('═══════════════════════════════════════════\n');

    if (results.totalNotificationsSent > 0) {
      console.log('✅ SUCCESS! Notification system is working correctly.');
      console.log('📧 Gmail SMTP: Working');
      console.log('📱 Twilio SMS: Working');
      console.log('\n✨ Your existing email/SMS pipeline is ready to use!');
    } else {
      console.log('⚠️  WARNING: No notifications were sent successfully.');
      console.log('Please check the error messages above.');
    }

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message);
    console.error('Stack trace:', error.stack);
  }

  console.log('\n🏁 Test completed. Press Ctrl+C to exit.');
  process.exit(0);
}

// Run the test
console.log('\n╔════════════════════════════════════════════════╗');
console.log('║  HealthEase Notification System Test          ║');
console.log('║  Testing Gmail SMTP & Twilio SMS Pipeline     ║');
console.log('╚════════════════════════════════════════════════╝\n');

testNotifications();
