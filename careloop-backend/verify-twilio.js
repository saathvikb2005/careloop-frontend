/**
 * Twilio Account Verification Test
 * Tests if Twilio credentials are valid
 */

require('dotenv').config();
const twilio = require('twilio');

async function verifyTwilioAccount() {
  console.log('\n╔════════════════════════════════════════════════╗');
  console.log('║  Twilio Account Verification Test             ║');
  console.log('╚════════════════════════════════════════════════╝\n');

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_FROM_NUMBER;

  console.log('📋 Configuration:');
  console.log(`   Account SID: ${accountSid}`);
  console.log(`   Auth Token: ${authToken ? authToken.substring(0, 8) + '...' : 'NOT SET'}`);
  console.log(`   From Number: ${fromNumber}\n`);

  if (!accountSid || !authToken) {
    console.error('❌ Twilio credentials not found in .env file');
    process.exit(1);
  }

  try {
    const client = twilio(accountSid, authToken);
    
    console.log('🔍 Testing Twilio account...\n');
    
    // Test 1: Fetch account details
    console.log('Test 1: Fetching account details...');
    const account = await client.api.accounts(accountSid).fetch();
    console.log(`✅ Account Status: ${account.status}`);
    console.log(`✅ Account Type: ${account.type}`);
    console.log(`✅ Friendly Name: ${account.friendlyName}\n`);

    // Test 2: List phone numbers
    console.log('Test 2: Checking available phone numbers...');
    const phoneNumbers = await client.incomingPhoneNumbers.list({ limit: 10 });
    console.log(`✅ Found ${phoneNumbers.length} phone number(s):`);
    phoneNumbers.forEach((number, index) => {
      console.log(`   ${index + 1}. ${number.phoneNumber} - ${number.friendlyName}`);
    });
    
    if (phoneNumbers.length === 0) {
      console.log('   ⚠️  No phone numbers found. You need to purchase a phone number.');
      console.log('   📝 Visit: https://console.twilio.com/us1/develop/phone-numbers/manage/incoming\n');
    } else {
      console.log('');
    }

    // Test 3: Check if account has verified numbers (trial mode)
    console.log('Test 3: Checking verified caller IDs (for trial accounts)...');
    const verifiedNumbers = await client.validationRequests.list({ limit: 20 });
    if (verifiedNumbers.length > 0) {
      console.log(`✅ Found ${verifiedNumbers.length} verified number(s):`);
      verifiedNumbers.forEach((num, index) => {
        console.log(`   ${index + 1}. ${num.phoneNumber}`);
      });
    } else {
      console.log('   ℹ️  No verified numbers found or account is not in trial mode\n');
    }

    console.log('\n═══════════════════════════════════════════');
    console.log('✅ Twilio Account Verification: SUCCESS');
    console.log('═══════════════════════════════════════════\n');

    // Additional recommendations
    if (account.status === 'active' && phoneNumbers.length > 0) {
      console.log('✨ Your Twilio account is properly configured!');
      console.log('📱 Ready to send SMS messages.\n');
    } else if (account.status === 'active' && phoneNumbers.length === 0) {
      console.log('⚠️  Action Required:');
      console.log('   You need to purchase a phone number from Twilio.');
      console.log('   Visit: https://console.twilio.com/us1/develop/phone-numbers/manage/search\n');
    } else if (account.status === 'suspended') {
      console.log('❌ Account Status: SUSPENDED');
      console.log('   Please contact Twilio support to reactivate your account.\n');
    } else if (account.status === 'closed') {
      console.log('❌ Account Status: CLOSED');
      console.log('   This account is no longer active.\n');
    }

  } catch (error) {
    console.error('\n❌ Twilio Verification Failed\n');
    console.error('═══════════════════════════════════════════');
    console.error(`Error: ${error.message}`);
    console.error(`Code: ${error.code || 'N/A'}`);
    console.error(`Status: ${error.status || 'N/A'}`);
    console.error('═══════════════════════════════════════════\n');

    if (error.code === 20003) {
      console.error('🔑 Authentication Failed:');
      console.error('   - Your Twilio Auth Token may be incorrect or expired');
      console.error('   - Check your credentials at: https://console.twilio.com\n');
    } else if (error.code === 20404) {
      console.error('❓ Account Not Found:');
      console.error('   - Your Account SID may be incorrect');
      console.error('   - Verify your Account SID at: https://console.twilio.com\n');
    } else {
      console.error('📞 For help, visit: https://www.twilio.com/docs/api/errors\n');
    }
    
    process.exit(1);
  }
}

verifyTwilioAccount();
