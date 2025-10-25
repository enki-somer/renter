#!/usr/bin/env ts-node

/**
 * Fix existing carryover data in the database
 * This script recalculates carryover amounts for all payments to fix corrupted data
 */

import { DatabaseService } from '../services/database.service';

async function fixExistingCarryoverData() {
  console.log('🔧 Starting carryover data fix...');
  
  try {
    // Get all leases
    const leasesQuery = 'SELECT id FROM leases ORDER BY created_at ASC';
    const leasesResult = await DatabaseService.query(leasesQuery);
    const leases = leasesResult.rows;
    
    console.log(`📋 Found ${leases.length} leases to process`);
    
    for (const lease of leases) {
      console.log(`\n🏠 Processing lease: ${lease.id}`);
      
      // Get all payments for this lease ordered by period_start
      const paymentsQuery = `
        SELECT id, amount, paid_amount, period_start, period_end, carryover_amount
        FROM payments 
        WHERE lease_id = $1 
        ORDER BY period_start ASC
      `;
      const paymentsResult = await DatabaseService.query(paymentsQuery, [lease.id]);
      const payments = paymentsResult.rows;
      
      if (payments.length === 0) {
        console.log('  ⏭️  No payments found, skipping');
        continue;
      }
      
      console.log(`  📊 Found ${payments.length} payments`);
      
      // Recalculate carryover for each payment
      for (let i = 0; i < payments.length; i++) {
        const payment = payments[i];
        const baseAmount = parseFloat(payment.amount.toString());
        const paidAmount = parseFloat(payment.paid_amount.toString());
        
        // Calculate carryover as sum of unpaid base amounts from PREVIOUS payments
        let newCarryoverAmount = 0;
        let carryoverFromPaymentId = null;
        
        for (let j = 0; j < i; j++) {
          const prevPayment = payments[j];
          const prevBaseAmount = parseFloat(prevPayment.amount.toString());
          const prevPaidAmount = parseFloat(prevPayment.paid_amount.toString());
          const prevUnpaidBase = prevBaseAmount - prevPaidAmount;
          
          // Only include if there's still an unpaid balance
          if (prevUnpaidBase > 0) {
            if (!carryoverFromPaymentId) {
              carryoverFromPaymentId = prevPayment.id;
            }
            newCarryoverAmount += prevUnpaidBase;
          }
        }
        
        // Update the payment if carryover has changed
        const oldCarryover = parseFloat(payment.carryover_amount.toString());
        if (Math.abs(newCarryoverAmount - oldCarryover) > 0.01) {
          const updateQuery = `
            UPDATE payments 
            SET carryover_amount = $1, 
                carryover_from_payment_id = $2,
                updated_at = NOW()
            WHERE id = $3
          `;
          
          await DatabaseService.query(updateQuery, [
            newCarryoverAmount,
            carryoverFromPaymentId,
            payment.id
          ]);
          
          console.log(`  ✅ Updated payment ${payment.period_start}: ${oldCarryover} → ${newCarryoverAmount}`);
        } else {
          console.log(`  ✅ Payment ${payment.period_start}: carryover already correct (${newCarryoverAmount})`);
        }
      }
    }
    
    console.log('\n🎉 Carryover data fix completed successfully!');
    
  } catch (error) {
    console.error('❌ Error fixing carryover data:', error);
    throw error;
  }
}

// Run the fix
if (require.main === module) {
  fixExistingCarryoverData()
    .then(() => {
      console.log('✅ Script completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Script failed:', error);
      process.exit(1);
    });
}

export { fixExistingCarryoverData };
