import { DatabaseService } from '../services/database.service';
import { PaymentService } from '../services/payment.service';

async function testAutomaticPaymentGeneration() {
  try {
    console.log('🧪 Testing Automatic Payment Generation...\n');

    // Test 1: Check if payments are generated automatically for new leases
    console.log('📋 Test 1: Checking automatic payment generation...');
    
    // Find a recent lease
    const recentLeaseQuery = `
      SELECT l.*, 
             r.name as renter_name,
             u.unit_number, u.unit_type_ar,
             b.name as building_name, b.name_ar as building_name_ar
      FROM leases l
      JOIN renters r ON l.renter_id = r.id
      JOIN units u ON l.unit_id = u.id
      JOIN buildings b ON u.building_id = b.id
      WHERE l.status = 'active'
      ORDER BY l.created_at DESC
      LIMIT 1;
    `;
    
    const leaseResult = await DatabaseService.query(recentLeaseQuery);
    if (leaseResult.rows.length === 0) {
      console.log('⚠️  No active leases found for testing');
      return;
    }

    const testLease = leaseResult.rows[0];
    console.log(`Testing with lease ${testLease.id}:`);
    console.log(`  Renter: ${testLease.renter_name}`);
    console.log(`  Unit: ${testLease.unit_number}`);
    console.log(`  Rent: ${testLease.rent_amount} IQD`);
    console.log(`  Start: ${testLease.lease_start_date}`);
    console.log(`  End: ${testLease.lease_end_date || 'No end date'}`);

    // Check existing payments for this lease
    const paymentsQuery = `
      SELECT p.*, EXTRACT(MONTH FROM p.period_start) as month, EXTRACT(YEAR FROM p.period_start) as year
      FROM payments p
      WHERE p.lease_id = $1
      ORDER BY p.period_start ASC;
    `;
    
    const paymentsResult = await DatabaseService.query(paymentsQuery, [testLease.id]);
    const existingPayments = paymentsResult.rows;

    console.log(`\n📊 Existing payments for this lease: ${existingPayments.length}`);
    existingPayments.forEach((payment, index) => {
      console.log(`  ${index + 1}. ${payment.month}/${payment.year}: Base=${payment.amount}, Carryover=${payment.carryover_amount}, Total=${payment.total_amount}, Status=${payment.status}`);
    });

    // Test 2: Calculate expected payments
    console.log('\n🧮 Test 2: Calculating expected payments...');
    
    const startDate = new Date(testLease.lease_start_date);
    const endDate = testLease.lease_end_date ? new Date(testLease.lease_end_date) : new Date();
    
    const expectedMonths = [];
    const currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();
      expectedMonths.push({ month, year });
      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    console.log(`Expected months: ${expectedMonths.length}`);
    expectedMonths.forEach((m, index) => {
      console.log(`  ${index + 1}. ${m.month}/${m.year}`);
    });

    // Test 3: Check if all expected payments exist
    console.log('\n✅ Test 3: Checking if all expected payments exist...');
    
    const missingPayments = [];
    for (const expectedMonth of expectedMonths) {
      const exists = existingPayments.some(p => 
        parseInt(p.month) === expectedMonth.month && 
        parseInt(p.year) === expectedMonth.year
      );
      
      if (!exists) {
        missingPayments.push(expectedMonth);
      }
    }

    if (missingPayments.length === 0) {
      console.log('✅ All expected payments exist!');
    } else {
      console.log(`❌ Missing ${missingPayments.length} payments:`);
      missingPayments.forEach(m => {
        console.log(`  - ${m.month}/${m.year}`);
      });
    }

    // Test 4: Verify carryover calculation
    console.log('\n🔄 Test 4: Verifying carryover calculation...');
    
    if (existingPayments.length > 0) {
      console.log('Carryover progression:');
      existingPayments.forEach((payment, index) => {
        const expectedCarryover = index * parseFloat(testLease.rent_amount);
        const actualCarryover = parseFloat(payment.carryover_amount);
        const isCorrect = Math.abs(expectedCarryover - actualCarryover) < 0.01;
        
        console.log(`  ${index + 1}. ${payment.month}/${payment.year}: Expected=${expectedCarryover}, Actual=${actualCarryover} ${isCorrect ? '✅' : '❌'}`);
      });
    }

    console.log('\n🎉 Automatic Payment Generation Test Completed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testAutomaticPaymentGeneration();


