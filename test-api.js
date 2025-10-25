// Test script to verify API endpoints
const API_BASE = 'http://localhost:5000/api';

async function testUnitLeases() {
  console.log('🧪 Testing unit lease API endpoints...');
  
  // Test Unit 101 (should have a lease)
  const unit101Id = 'fbd00780-4576-4473-a9cd-d3295ef0d0e2';
  
  try {
    console.log(`🔍 Testing unit 101 (${unit101Id})...`);
    
    // Test the regular API endpoint
    const response = await fetch(`${API_BASE}/units/${unit101Id}/leases`);
    const data = await response.json();
    
    console.log('📊 Regular API response:', data);
    
    // Test the debug API endpoint
    const debugResponse = await fetch(`${API_BASE}/debug/unit/${unit101Id}/leases`);
    const debugData = await debugResponse.json();
    
    console.log('🔧 Debug API response:', debugData);
    
  } catch (error) {
    console.error('❌ API test failed:', error);
  }
  
  // Test occupied units endpoint
  try {
    console.log('🔍 Testing occupied units endpoint...');
    const occupiedResponse = await fetch(`${API_BASE}/units/occupied`);
    const occupiedData = await occupiedResponse.json();
    
    console.log('📊 Occupied units response:', occupiedData);
  } catch (error) {
    console.error('❌ Occupied units test failed:', error);
  }
}

// Run the test
testUnitLeases();






