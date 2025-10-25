#!/usr/bin/env ts-node

/**
 * Test just the carryover recalculation logic without full payment collection
 */

import { PaymentService } from '../services/payment.service';

async function testCarryoverRecalculation() {
  console.log('🔄 Testing carryover recalculation logic...');
  
  try {
    const testLeaseId = 'c0a3549f-04ad-4397-a33c-dc7c83c62040';
    
    console.log(`📋 Testing with lease: ${testLeaseId}`);
    
    // Test the recalculation function directly
    await PaymentService.recalculateAllCarryoverAmountsSimple(testLeaseId);
    
    console.log('✅ Carryover recalculation completed successfully');
    
    // Check the results
    const { DatabaseService } = await import('../services/database.service');
    const paymentsQuery = `
      SELECT id, amount, paid_amount, carryover_amount, balance, total_amount, status, period_start
      FROM payments 
      WHERE lease_id = $1 
      ORDER BY period_start ASC
    `;
    
    const paymentsResult = await DatabaseService.query(paymentsQuery, [testLeaseId]);
    const payments = paymentsResult.rows;
    
    console.log('\n📊 Payments after recalculation:');
    payments.forEach((payment, index) => {
      console.log(`  Month ${index + 1} (${payment.period_start}):`);
      console.log(`    Base: ${payment.amount}`);
      console.log(`    Paid: ${payment.paid_amount}`);
      console.log(`    Carryover: ${payment.carryover_amount}`);
      console.log(`    Total: ${payment.total_amount}`);
      console.log(`    Balance: ${payment.balance}`);
      console.log(`    Status: ${payment.status}`);
      console.log('');
    });
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    throw error;
  }
}

// Run the test
if (require.main === module) {
  testCarryoverRecalculation()
    .then(() => {
      console.log('✅ Test completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Test failed:', error);
      process.exit(1);
    });
}

export { testCarryoverRecalculation };
