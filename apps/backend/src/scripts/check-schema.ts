import { DatabaseService } from '../services/database.service';

async function checkPaymentsSchema() {
  try {
    console.log('🔍 Checking payments table schema...\n');

    // Check the actual column definitions
    const schemaQuery = `
      SELECT 
        column_name,
        column_default,
        data_type,
        is_nullable,
        is_generated,
        generation_expression
      FROM information_schema.columns 
      WHERE table_name = 'payments' 
      ORDER BY ordinal_position;
    `;

    const result = await DatabaseService.query(schemaQuery);
    
    console.log('📋 Payments Table Schema:');
    console.log('=' .repeat(80));
    
    result.rows.forEach((row, index) => {
      console.log(`${index + 1}. ${row.column_name}`);
      console.log(`   Type: ${row.data_type}`);
      console.log(`   Nullable: ${row.is_nullable}`);
      console.log(`   Generated: ${row.is_generated}`);
      if (row.generation_expression) {
        console.log(`   Expression: ${row.generation_expression}`);
      }
      if (row.column_default) {
        console.log(`   Default: ${row.column_default}`);
      }
      console.log('');
    });

    // Check some sample data to see the actual calculations
    console.log('📊 Sample Payment Data:');
    console.log('=' .repeat(80));
    
    const sampleQuery = `
      SELECT 
        id,
        amount,
        carryover_amount,
        penalty_amount,
        paid_amount,
        balance,
        total_amount,
        period_start,
        status
      FROM payments 
      ORDER BY period_start ASC
      LIMIT 5;
    `;

    const sampleResult = await DatabaseService.query(sampleQuery);
    
    sampleResult.rows.forEach((row, index) => {
      console.log(`Payment ${index + 1}:`);
      console.log(`  ID: ${row.id}`);
      console.log(`  Period: ${row.period_start}`);
      console.log(`  Amount: ${row.amount}`);
      console.log(`  Carryover: ${row.carryover_amount}`);
      console.log(`  Penalty: ${row.penalty_amount}`);
      console.log(`  Paid: ${row.paid_amount}`);
      console.log(`  Balance: ${row.balance}`);
      console.log(`  Total: ${row.total_amount}`);
      console.log(`  Status: ${row.status}`);
      console.log('');
    });

    // Test the balance calculation manually
    console.log('🧮 Testing Balance Calculation:');
    console.log('=' .repeat(80));
    
    const testQuery = `
      SELECT 
        amount,
        carryover_amount,
        penalty_amount,
        paid_amount,
        balance,
        (amount + carryover_amount + penalty_amount - paid_amount) as calculated_balance,
        (amount - paid_amount) as old_calculation
      FROM payments 
      WHERE balance > 0
      LIMIT 3;
    `;

    const testResult = await DatabaseService.query(testQuery);
    
    testResult.rows.forEach((row, index) => {
      console.log(`Test ${index + 1}:`);
      console.log(`  Amount: ${row.amount}`);
      console.log(`  Carryover: ${row.carryover_amount}`);
      console.log(`  Penalty: ${row.penalty_amount}`);
      console.log(`  Paid: ${row.paid_amount}`);
      console.log(`  Current Balance: ${row.balance}`);
      console.log(`  New Calculation: ${row.calculated_balance}`);
      console.log(`  Old Calculation: ${row.old_calculation}`);
      console.log(`  Match New: ${row.balance == row.calculated_balance ? '✅' : '❌'}`);
      console.log(`  Match Old: ${row.balance == row.old_calculation ? '✅' : '❌'}`);
      console.log('');
    });

  } catch (error) {
    console.error('❌ Error checking schema:', error);
  }
}

checkPaymentsSchema();
