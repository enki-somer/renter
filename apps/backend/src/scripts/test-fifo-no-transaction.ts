#!/usr/bin/env ts-node

/**
 * Test FIFO payment without transactions to avoid deadlocks
 */

import { DatabaseService } from '../services/database.service';

async function testFIFOWithoutTransaction() {
  console.log('🧪 Testing FIFO payment without transactions...');
  
  try {
    const testLeaseId = 'c0a3549f-04ad-4397-a33c-dc7c83c62040';
    const amountPaid = 200000; // 200K IQD
    const collectorName = 'Test Collector';
    
    console.log(`📋 Testing with lease: ${testLeaseId}, amount: ${amountPaid}`);
    
    // Get all payments ordered chronologically
    const allPaymentsQuery = `
      SELECT p.*
      FROM payments p
      WHERE p.lease_id = $1
      ORDER BY p.period_start ASC
    `;
    
    const allPaymentsResult = await DatabaseService.query(allPaymentsQuery, [testLeaseId]);
    const allPayments = allPaymentsResult.rows;
    
    console.log(`📊 Found ${allPayments.length} payments`);
    
    // Apply FIFO payment (without transaction)
    let remainingAmount = amountPaid;
    const appliedPayments = [];
    
    for (const payment of allPayments) {
      if (remainingAmount <= 0 || payment.balance <= 0) continue;
      
      const balance = parseFloat(payment.balance.toString());
      const currentPaid = parseFloat(payment.paid_amount.toString());
      const totalAmount = parseFloat(payment.total_amount.toString());
      
      const amountToApply = Math.min(remainingAmount, balance);
      const newPaidAmount = currentPaid + amountToApply;
      const isFullyPaid = newPaidAmount >= totalAmount;
      
      console.log(`  💰 Applying ${amountToApply} to payment ${payment.id} (${payment.period_start})`);
      
      // Update payment (without transaction)
      const newStatus = isFullyPaid ? 'paid' : (newPaidAmount > 0 ? 'partial' : payment.status);
      const newStatusAr = isFullyPaid ? 'مدفوع' : (newPaidAmount > 0 ? 'جزئي' : payment.status_ar);
      
      const updateQuery = `
        UPDATE payments 
        SET paid_amount = $1, status = $2, status_ar = $3, updated_at = CURRENT_TIMESTAMP
        WHERE id = $4
      `;
      
      await DatabaseService.query(updateQuery, [newPaidAmount, newStatus, newStatusAr, payment.id]);
      
      appliedPayments.push({
        paymentId: payment.id,
        appliedAmount: amountToApply,
        isFullyPaid
      });
      
      remainingAmount -= amountToApply;
      
      console.log(`  ✅ Applied ${amountToApply} IQD to payment ${payment.id} (${isFullyPaid ? 'FULLY PAID' : 'PARTIAL'})`);
    }
    
    console.log(`\n💰 FIFO payment application completed. Applied to ${appliedPayments.length} payments. Remaining: ${remainingAmount} IQD`);
    
    // Check the results
    const paymentsQuery = `
      SELECT id, amount, paid_amount, carryover_amount, balance, total_amount, status, period_start
      FROM payments 
      WHERE lease_id = $1 
      ORDER BY period_start ASC
    `;
    
    const paymentsResult = await DatabaseService.query(paymentsQuery, [testLeaseId]);
    const payments = paymentsResult.rows;
    
    console.log('\n📊 Payments after FIFO application:');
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
  testFIFOWithoutTransaction()
    .then(() => {
      console.log('✅ Test completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Test failed:', error);
      process.exit(1);
    });
}

export { testFIFOWithoutTransaction };
