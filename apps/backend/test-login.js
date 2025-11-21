// Quick test script to verify login endpoint
const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testLogin(emailOrPhone, password) {
  try {
    console.log('Testing login with:', {
      email_or_phone: emailOrPhone.substring(0, 3) + '***',
      password: '***',
    });

    const response = await axios.post(`${API_URL}/auth/login`, {
      email_or_phone: emailOrPhone,
      password: password,
    });

    console.log('✅ Login successful!');
    console.log('Response:', {
      success: response.data.success,
      user: response.data.data?.user,
      hasToken: !!response.data.data?.token,
    });
  } catch (error) {
    console.error('❌ Login failed:');
    console.error('Status:', error.response?.status);
    console.error('Error:', error.response?.data);
  }
}

// Test with your credentials
// Replace with actual credentials
testLogin('your_email_or_phone', 'your_password');

