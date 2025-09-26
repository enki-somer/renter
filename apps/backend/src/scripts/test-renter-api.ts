import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

interface TestResult {
  test: string;
  passed: boolean;
  error?: string;
  data?: any;
}

const results: TestResult[] = [];

async function runTest(testName: string, testFn: () => Promise<any>): Promise<void> {
  try {
    console.log(`🧪 Running: ${testName}`);
    const result = await testFn();
    results.push({ test: testName, passed: true, data: result });
    console.log(`✅ PASSED: ${testName}`);
  } catch (error: any) {
    let errorMessage = error.message;
    if (error.response && error.response.data) {
      errorMessage += ` - ${JSON.stringify(error.response.data)}`;
    }
    results.push({ test: testName, passed: false, error: errorMessage });
    console.log(`❌ FAILED: ${testName} - ${errorMessage}`);
  }
}

async function testRenterAPI() {
  console.log('\n🚀 Testing Renter & Lease API...\n');

  let testRenterId: string;
  let testUnitId: string;
  let testLeaseId: string;

  // First, get an available unit for testing
  await runTest('Get available units', async () => {
    const response = await axios.get(`${API_BASE}/units/available`);
    if (response.data.success && response.data.data.length > 0) {
      testUnitId = response.data.data[0].id;
      return `Found ${response.data.data.length} available units`;
    }
    throw new Error('No available units found for testing');
  });

  // Test Renter CRUD
  await runTest('Create renter', async () => {
    const renterData = {
      name: 'Ahmed Hassan',
      name_ar: 'أحمد حسن',
      phone: '01234567890',
      email: 'ahmed.hassan@example.com',
      national_id: '12345678901234',
      address: '123 Main Street',
      address_ar: '123 الشارع الرئيسي',
      emergency_contact_name: 'Fatima Hassan',
      emergency_contact_phone: '01987654321',
      notes: 'Test renter',
      notes_ar: 'مستأجر تجريبي'
    };

    const response = await axios.post(`${API_BASE}/renters`, renterData);
    
    if (response.data.success) {
      testRenterId = response.data.data.id;
      return `Created renter with ID: ${testRenterId}`;
    }
    throw new Error('Failed to create renter');
  });

  await runTest('Get all renters', async () => {
    const response = await axios.get(`${API_BASE}/renters`);
    if (response.data.success) {
      return `Found ${response.data.data.length} renters`;
    }
    throw new Error('Failed to get renters');
  });

  await runTest('Get renter by ID', async () => {
    if (!testRenterId) {
      throw new Error('No renter ID available from previous test');
    }
    const response = await axios.get(`${API_BASE}/renters/${testRenterId}`);
    if (response.data.success) {
      return `Retrieved renter: ${response.data.data.name}`;
    }
    throw new Error('Failed to get renter by ID');
  });

  await runTest('Update renter', async () => {
    if (!testRenterId) {
      throw new Error('No renter ID available from previous test');
    }
    const updateData = {
      notes: 'Updated test renter',
      notes_ar: 'مستأجر تجريبي محدث'
    };

    const response = await axios.put(`${API_BASE}/renters/${testRenterId}`, updateData);
    if (response.data.success) {
      return `Updated renter notes`;
    }
    throw new Error('Failed to update renter');
  });

  // Test Lease CRUD
  await runTest('Create lease', async () => {
    if (!testUnitId) {
      throw new Error('No unit ID available from previous test');
    }
    if (!testRenterId) {
      throw new Error('No renter ID available from previous test');
    }
    const leaseData = {
      unit_id: testUnitId,
      renter_id: testRenterId,
      rent_amount: 1500.00,
      rent_type: 'monthly',
      rent_type_ar: 'شهري',
      security_deposit: 3000.00,
      lease_start_date: '2024-01-01',
      lease_end_date: '2024-12-31',
      payment_day: 1,
      status: 'active',
      status_ar: 'نشط',
      notes: 'Test lease',
      notes_ar: 'عقد إيجار تجريبي'
    };

    const response = await axios.post(`${API_BASE}/leases`, leaseData);
    
    if (response.data.success) {
      testLeaseId = response.data.data.id;
      return `Created lease with ID: ${testLeaseId}`;
    }
    throw new Error('Failed to create lease');
  });

  await runTest('Get all leases', async () => {
    const response = await axios.get(`${API_BASE}/leases`);
    if (response.data.success) {
      return `Found ${response.data.data.length} leases`;
    }
    throw new Error('Failed to get leases');
  });

  await runTest('Get lease by ID', async () => {
    if (!testLeaseId) {
      throw new Error('No lease ID available from previous test');
    }
    const response = await axios.get(`${API_BASE}/leases/${testLeaseId}`);
    if (response.data.success) {
      return `Retrieved lease with rent amount: ${response.data.data.rent_amount}`;
    }
    throw new Error('Failed to get lease by ID');
  });

  await runTest('Get leases by unit ID', async () => {
    if (!testUnitId) {
      throw new Error('No unit ID available from previous test');
    }
    const response = await axios.get(`${API_BASE}/units/${testUnitId}/leases`);
    if (response.data.success) {
      return `Found ${response.data.data.length} leases for unit`;
    }
    throw new Error('Failed to get leases by unit ID');
  });

  await runTest('Get leases by renter ID', async () => {
    if (!testRenterId) {
      throw new Error('No renter ID available from previous test');
    }
    const response = await axios.get(`${API_BASE}/renters/${testRenterId}/leases`);
    if (response.data.success) {
      return `Found ${response.data.data.length} leases for renter`;
    }
    throw new Error('Failed to get leases by renter ID');
  });

  await runTest('Update lease', async () => {
    if (!testLeaseId) {
      throw new Error('No lease ID available from previous test');
    }
    const updateData = {
      rent_amount: 1600.00,
      notes: 'Updated test lease',
      notes_ar: 'عقد إيجار تجريبي محدث'
    };

    const response = await axios.put(`${API_BASE}/leases/${testLeaseId}`, updateData);
    if (response.data.success) {
      return `Updated lease rent amount to ${updateData.rent_amount}`;
    }
    throw new Error('Failed to update lease');
  });

  await runTest('Get occupied units', async () => {
    const response = await axios.get(`${API_BASE}/units/occupied`);
    if (response.data.success) {
      return `Found ${response.data.data.length} occupied units`;
    }
    throw new Error('Failed to get occupied units');
  });

  // Test validation errors
  await runTest('Create renter with invalid data (should fail)', async () => {
    const invalidData = {
      // Missing required name field
      phone: 'invalid-phone',
      email: 'invalid-email'
    };

    try {
      await axios.post(`${API_BASE}/renters`, invalidData);
      throw new Error('Should have failed validation');
    } catch (error: any) {
      if (error.response && error.response.status === 400) {
        return 'Validation correctly rejected invalid data';
      }
      throw error;
    }
  });

  await runTest('Create lease with invalid data (should fail)', async () => {
    const invalidData = {
      unit_id: 'invalid-uuid',
      renter_id: 'invalid-uuid',
      rent_amount: -100, // negative amount
      lease_start_date: 'invalid-date'
    };

    try {
      await axios.post(`${API_BASE}/leases`, invalidData);
      throw new Error('Should have failed validation');
    } catch (error: any) {
      if (error.response && error.response.status === 400) {
        return 'Validation correctly rejected invalid data';
      }
      throw error;
    }
  });

  // Cleanup
  await runTest('Delete lease', async () => {
    if (!testLeaseId) {
      throw new Error('No lease ID available from previous test');
    }
    const response = await axios.delete(`${API_BASE}/leases/${testLeaseId}`);
    if (response.data.success) {
      return 'Lease deleted successfully';
    }
    throw new Error('Failed to delete lease');
  });

  await runTest('Delete renter', async () => {
    if (!testRenterId) {
      throw new Error('No renter ID available from previous test');
    }
    const response = await axios.delete(`${API_BASE}/renters/${testRenterId}`);
    if (response.data.success) {
      return 'Renter deleted successfully';
    }
    throw new Error('Failed to delete renter');
  });

  // Summary
  console.log('\n📊 TEST SUMMARY:');
  console.log('================');
  
  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;
  
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${((passed / results.length) * 100).toFixed(1)}%`);
  
  if (failed > 0) {
    console.log('\n❌ Failed Tests:');
    results.filter(r => !r.passed).forEach(r => {
      console.log(`   - ${r.test}: ${r.error}`);
    });
  }
  
  console.log('\n🎯 Renter & Lease API Test Complete!');
}

// Run the tests
testRenterAPI().catch(console.error);
