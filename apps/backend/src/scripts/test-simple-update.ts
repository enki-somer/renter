#!/usr/bin/env ts-node

/**
 * Minimal test to check if simple database operations work
 */

async function testSimpleUpdate() {
  console.log('🔧 Testing simple database update...');
  
  try {
    const { DatabaseService } = await import('../services/database.service');
    
    // Test simple update without transaction
    const testLeaseId = 'c0a3549f-04ad-4397-a33c-dc7c83c62040';
    
    console.log('📋 Testing simple update...');
    
    // Get a payment to update
    const getPaymentQuery = `
      SELECT id, carryover_amount 
      FROM payments 
      WHERE lease_id = $1 
      ORDER BY period_start ASC 
      LIMIT 1
    `;
    
    const paymentResult = await DatabaseService.query(getPaymentQuery, [testLeaseId]);
    const payment = paymentResult.rows[0];
    
    if (!payment) {
      throw new Error('No payment found');
    }
    
    console.log(`📊 Found payment ${payment.id} with carryover ${payment.carryover_amount}`);
    
    // Simple update
    const updateQuery = `
      UPDATE payments 
      SET carryover_amount = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `;
    
    const newCarryoverAmount = payment.carryover_amount + 1; // Just increment by 1
    await DatabaseService.query(updateQuery, [newCarryoverAmount, payment.id]);
    
    console.log(`✅ Updated payment ${payment.id} carryover from ${payment.carryover_amount} to ${newCarryoverAmount}`);
    
    // Verify the update
    const verifyQuery = `SELECT carryover_amount FROM payments WHERE id = $1`;
    const verifyResult = await DatabaseService.query(verifyQuery, [payment.id]);
    const updatedPayment = verifyResult.rows[0];
    
    console.log(`✅ Verified: payment ${payment.id} now has carryover ${updatedPayment.carryover_amount}`);
    
  } catch (error) {
    console.error('❌ Simple update test failed:', error);
    throw error;
  }
}

// Run the test
if (require.main === module) {
  testSimpleUpdate()
    .then(() => {
      console.log('✅ Simple update test completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Simple update test failed:', error);
      process.exit(1);
    });
}

export { testSimpleUpdate };
