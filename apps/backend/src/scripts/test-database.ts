#!/usr/bin/env ts-node

/**
 * Simple test to check if the database connection and basic queries work
 */

async function testDatabaseConnection() {
  console.log('🔌 Testing database connection...');
  
  try {
    const { DatabaseService } = await import('../services/database.service');
    
    // Test basic query
    const result = await DatabaseService.query('SELECT NOW() as current_time');
    console.log('✅ Database connection successful:', result.rows[0]);
    
    // Test payments query
    const paymentsQuery = `
      SELECT id, amount, paid_amount, carryover_amount, balance, total_amount, status, period_start
      FROM payments 
      WHERE lease_id = $1 
      ORDER BY period_start ASC
    `;
    
    const testLeaseId = 'c0a3549f-04ad-4397-a33c-dc7c83c62040';
    const paymentsResult = await DatabaseService.query(paymentsQuery, [testLeaseId]);
    const payments = paymentsResult.rows;
    
    console.log(`\n📊 Found ${payments.length} payments for lease ${testLeaseId}:`);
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
    console.error('❌ Database test failed:', error);
    throw error;
  }
}

// Run the test
if (require.main === module) {
  testDatabaseConnection()
    .then(() => {
      console.log('✅ Database test completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Database test failed:', error);
      process.exit(1);
    });
}

export { testDatabaseConnection };
