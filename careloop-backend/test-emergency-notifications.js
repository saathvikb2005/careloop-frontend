const notificationOrchestrator = require('./services/notificationOrchestrator');

async function testEmergencyNotifications() {
    console.log('🧪 Testing Emergency Notification System...\n');
    
    const testEmergencyData = {
        userId: 'test-user-123',
        userName: 'Test Patient User',
        emergencyType: 'Test Emergency - System Verification',
        timestamp: new Date().toISOString(),
        location: {
            address: 'Test Hospital, Bangalore, Karnataka',
            coordinates: { latitude: 12.9716, longitude: 77.5946 }
        },
        vitals: [
            { type: 'Heart Rate', value: 125, unit: 'bpm', status: 'elevated', timestamp: new Date().toISOString() },
            { type: 'Blood Pressure', value: '160/95', unit: 'mmHg', status: 'elevated', timestamp: new Date().toISOString() },
            { type: 'Temperature', value: 100.2, unit: '°F', status: 'elevated', timestamp: new Date().toISOString() }
        ]
    };

    try {
        const result = await notificationOrchestrator.sendEmergencyNotifications(testEmergencyData);
        
        console.log('\n📊 Emergency Notification Test Results:');
        console.log('=====================================');
        console.log(`✅ Total Notifications Sent: ${result.totalNotificationsSent}`);
        console.log(`📱 SMS Results: ${result.sms.sent}/${result.sms.sent + result.sms.failed} successful`);
        console.log(`📧 Email Results: ${result.email.sent}/${result.email.sent + result.email.failed} successful`);
        console.log(`⏱️ Duration: ${result.duration}ms`);
        
        if (result.sms.results) {
            console.log('\n📱 SMS Details:');
            result.sms.results.forEach((smsResult, index) => {
                console.log(`  ${index + 1}. ${smsResult.to}: ${smsResult.success ? '✅ Sent' : '❌ Failed'} ${smsResult.testMode ? '(Test Mode)' : ''}`);
            });
        }
        
        if (result.email.results) {
            console.log('\n📧 Email Details:');
            result.email.results.forEach((emailResult, index) => {
                console.log(`  ${index + 1}. ${emailResult.to}: ${emailResult.success ? '✅ Sent' : '❌ Failed'} ${emailResult.testMode ? '(Test Mode)' : ''}`);
            });
        }
        
        console.log('\n🎉 Emergency notification test completed successfully!');
        
    } catch (error) {
        console.error('\n❌ Emergency notification test failed:', error.message);
        console.error('Error details:', error);
    }
}

async function testDelayedNotifications() {
    console.log('\n⏰ Testing Delayed Emergency Notification (10 seconds)...\n');
    
    const testData = {
        userId: 'test-user-456',
        userName: 'Delayed Test Patient',
        emergencyType: 'Delayed Test Emergency',
        timestamp: new Date().toISOString(),
        location: {
            address: 'Emergency Test Location, Delhi',
            coordinates: { latitude: 28.6139, longitude: 77.2090 }
        },
        vitals: [
            { type: 'Heart Rate', value: 140, unit: 'bpm', status: 'critical' }
        ]
    };

    try {
        console.log('⏱️ Starting 10-second countdown...');
        const result = await notificationOrchestrator.sendDelayedEmergencyNotification(testData, 10);
        
        console.log('\n📊 Delayed Notification Results:');
        console.log('=================================');
        console.log(`✅ Total Notifications Sent: ${result.totalNotificationsSent}`);
        console.log('🎉 Delayed notification test completed!');
        
    } catch (error) {
        console.error('\n❌ Delayed notification test failed:', error.message);
    }
}

async function runAllTests() {
    await testEmergencyNotifications();
    await testDelayedNotifications();
    
    console.log('\n🏁 All emergency notification tests completed!');
    process.exit(0);
}

if (require.main === module) {
    runAllTests();
}

module.exports = { testEmergencyNotifications, testDelayedNotifications };