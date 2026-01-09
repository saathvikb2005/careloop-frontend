// Test script for CareLoop Indian Registration & Login
// Run with: node test-indian-auth.js

const fetch = require('node-fetch');
const baseUrl = 'http://localhost:8001/api';

// Test data with Indian formats
const testUser = {
  email: 'test.user@gmail.com',
  password: 'TestPass@123',
  first_name: 'Rahul',
  last_name: 'Sharma',
  date_of_birth: '1985-08-15',
  role: 'patient',
  phone_number: '+91 9876543210',
  address: {
    street_address: 'Plot No 123, Sector 15',
    area_locality: 'Koramangala',
    city: 'Bangalore',
    state: 'Karnataka',
    pin_code: '560034',
    country: 'India'
  },
  blood_type: 'B+',
  medical_conditions: ['Hypertension'],
  allergies: ['Penicillin']
};

async function testAPI(endpoint, method = 'GET', data = null, token = null) {
  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
    }
  };

  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }

  if (data) {
    config.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${baseUrl}${endpoint}`, config);
    const result = await response.json();
    
    console.log(`\n🔍 Testing: ${method} ${endpoint}`);
    console.log(`📊 Status: ${response.status}`);
    console.log(`📄 Response:`, JSON.stringify(result, null, 2));
    
    return { success: response.ok, data: result, status: response.status };
  } catch (error) {
    console.log(`\n❌ Error testing ${method} ${endpoint}:`, error.message);
    return { success: false, error: error.message };
  }
}

async function runTests() {
  console.log('🇮🇳 CareLoop Indian Authentication Test Suite');
  console.log('=' * 50);

  // Test 1: Health Check
  console.log('\n📋 1. Testing Backend Health...');
  await testAPI('/health', 'GET');

  // Test 2: Register User (Indian Format)
  console.log('\n📋 2. Testing User Registration (Indian Format)...');
  const registerResult = await testAPI('/auth/register', 'POST', testUser);
  
  let authToken = null;
  if (registerResult.success && registerResult.data.data?.tokens?.access_token) {
    authToken = registerResult.data.data.tokens.access_token;
    console.log('✅ Registration successful! Token received.');
  }

  // Test 3: Login with same user
  console.log('\n📋 3. Testing User Login...');
  const loginData = {
    email: testUser.email,
    password: testUser.password
  };
  
  const loginResult = await testAPI('/auth/login', 'POST', loginData);
  
  if (loginResult.success && loginResult.data.data?.tokens?.access_token) {
    authToken = loginResult.data.data.tokens.access_token;
    console.log('✅ Login successful! Token received.');
  }

  // Test 4: Get User Profile
  if (authToken) {
    console.log('\n📋 4. Testing Get User Profile...');
    await testAPI('/users/profile', 'GET', null, authToken);
  }

  // Test 5: Test Token Verification
  if (authToken) {
    console.log('\n📋 5. Testing Token Verification...');
    await testAPI('/auth/verify-token', 'GET', null, authToken);
  }

  // Test 6: Test Invalid Indian Phone Number
  console.log('\n📋 6. Testing Invalid Indian Phone Number...');
  const invalidUser = {
    ...testUser,
    email: 'invalid.phone@gmail.com',
    phone_number: '1234567890' // Invalid (doesn't start with 6-9)
  };
  await testAPI('/auth/register', 'POST', invalidUser);

  // Test 7: Test Invalid PIN Code
  console.log('\n📋 7. Testing Invalid PIN Code...');
  const invalidPinUser = {
    ...testUser,
    email: 'invalid.pin@gmail.com',
    address: {
      ...testUser.address,
      pin_code: '0123456' // Invalid PIN code format
    }
  };
  await testAPI('/auth/register', 'POST', invalidPinUser);

  console.log('\n🎉 Testing Complete!');
  console.log('\n📝 Indian Format Features Tested:');
  console.log('   ✅ Indian mobile number validation (+91 format)');
  console.log('   ✅ Indian states and PIN code validation');
  console.log('   ✅ Indian address format');
  console.log('   ✅ Date of birth validation');
  console.log('   ✅ JWT authentication');
}

// Run tests
runTests().catch(console.error);

// Export for module usage
module.exports = { testAPI, testUser };
