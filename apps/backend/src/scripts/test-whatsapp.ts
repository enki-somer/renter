import dotenv from 'dotenv';
import axios from 'axios';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

interface WhatsAppErrorResponse {
  error: {
    message: string;
    type: string;
    code: number;
    error_subcode?: number;
    fbtrace_id?: string;
  };
}

async function testWhatsAppConfiguration() {
  console.log('\n🔍 WhatsApp Configuration Diagnostic Test\n');
  console.log('='.repeat(60));

  // Step 1: Check environment variables
  console.log('\n1️⃣  Checking Environment Variables...\n');
  
  const apiToken = process.env.WHATSAPP_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const apiVersion = process.env.WHATSAPP_API_VERSION || 'v21.0';

  console.log('✓ API Version:', apiVersion);
  
  if (!apiToken) {
    console.error('❌ WHATSAPP_API_TOKEN is not set in .env file');
    console.log('\nPlease add WHATSAPP_API_TOKEN to your .env file');
    return;
  }
  
  if (!phoneNumberId) {
    console.error('❌ WHATSAPP_PHONE_NUMBER_ID is not set in .env file');
    console.log('\nPlease add WHATSAPP_PHONE_NUMBER_ID to your .env file');
    return;
  }

  // Validate token format (should be a long string)
  console.log('\n✓ API Token found:', 
    apiToken.length > 50 
      ? `${apiToken.substring(0, 10)}...${apiToken.substring(apiToken.length - 10)} (${apiToken.length} chars)`
      : `${apiToken} (${apiToken.length} chars - WARNING: Too short!)`
  );
  
  if (apiToken.length < 50) {
    console.warn('\n⚠️  WARNING: Your API token seems too short!');
    console.warn('   Meta access tokens are typically 100+ characters long.');
    console.warn('   Make sure you copied the FULL access token from Meta Business Suite.');
  }

  console.log('✓ Phone Number ID:', phoneNumberId);

  // Step 2: Test API endpoint accessibility
  console.log('\n2️⃣  Testing API Connection...\n');

  const url = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;
  console.log('API Endpoint:', url);

  // Step 3: Send a test message (to a test number)
  console.log('\n3️⃣  Sending Test Message...\n');
  
  // Use a test phone number (you should replace this with your own test number)
  const testPhone = process.env.TEST_PHONE_NUMBER || '+9647501234567';
  
  console.log('Test phone number:', testPhone);
  console.log('Note: Set TEST_PHONE_NUMBER in .env to use your own test number\n');

  const payload = {
    messaging_product: 'whatsapp',
    to: testPhone,
    type: 'text',
    text: {
      body: '🧪 Test message from WhatsApp diagnostic script. If you receive this, the integration is working!',
    },
  };

  console.log('Payload:', JSON.stringify(payload, null, 2));

  try {
    const response = await axios.post(url, payload, {
      headers: {
        'Authorization': `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });

    console.log('\n✅ SUCCESS! Message sent successfully!\n');
    console.log('Response data:', JSON.stringify(response.data, null, 2));
    console.log('\nMessage ID:', response.data.messages?.[0]?.id);
    
  } catch (error: any) {
    console.error('\n❌ FAILED to send message\n');
    
    if (error.response) {
      // The request was made and the server responded with a status code
      const status = error.response.status;
      const errorData = error.response.data as WhatsAppErrorResponse;
      
      console.error('HTTP Status:', status);
      console.error('Error Response:', JSON.stringify(errorData, null, 2));
      
      // Provide specific guidance based on error code
      if (status === 401) {
        console.error('\n🔴 AUTHENTICATION ERROR (401 Unauthorized)');
        console.error('   Your access token is invalid or expired.');
        console.error('\n   Solutions:');
        console.error('   1. Generate a new access token from Meta Business Suite');
        console.error('   2. For production, create a System User token (permanent)');
        console.error('   3. Temporary tokens expire in 24 hours');
        console.error('\n   See WHATSAPP_SETUP.md Step 4 for instructions');
        
      } else if (status === 403) {
        console.error('\n🔴 PERMISSION ERROR (403 Forbidden)');
        console.error('   Your token lacks required permissions or account not verified.');
        console.error('\n   Solutions:');
        console.error('   1. Ensure your WhatsApp Business Account is verified');
        console.error('   2. Check token has these permissions:');
        console.error('      - whatsapp_business_messaging');
        console.error('      - whatsapp_business_management');
        
      } else if (status === 400) {
        console.error('\n🔴 BAD REQUEST ERROR (400)');
        console.error('   The request format or data is invalid.');
        console.error('\n   Possible issues:');
        console.error('   1. Phone number format incorrect (should be +[country][number])');
        console.error('   2. Phone Number ID is wrong');
        console.error('   3. Message format is invalid');
        
      } else if (status === 429) {
        console.error('\n🔴 RATE LIMIT ERROR (429)');
        console.error('   Too many requests. Wait before trying again.');
        
      } else {
        console.error('\n🔴 UNKNOWN ERROR');
        console.error('   Status:', status);
      }
      
    } else if (error.request) {
      // The request was made but no response was received
      console.error('No response received from WhatsApp API');
      console.error('This might indicate:');
      console.error('  1. Network connectivity issues');
      console.error('  2. Firewall blocking the request');
      console.error('  3. WhatsApp API is down');
      
    } else {
      // Something happened in setting up the request
      console.error('Error setting up request:', error.message);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('\n📋 Summary:\n');
  console.log('1. Check that your .env file exists in apps/backend/');
  console.log('2. Verify your access token is correct and not expired');
  console.log('3. Confirm your phone number ID matches Meta Business Suite');
  console.log('4. Ensure test phone number is in international format (+964...)');
  console.log('5. Check WhatsApp Business Account is verified\n');
}

// Run the test
testWhatsAppConfiguration().catch(console.error);





