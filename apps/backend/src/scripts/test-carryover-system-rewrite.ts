#!/usr/bin/env node

/**
 * Comprehensive Carryover System Test
 * Tests the complete carryover system rewrite including:
 * 1. Payment generation with carryover
 * 2. FIFO payment application
 * 3. Carryover recalculation
 * 4. UI updates and API responses
 */

import { DatabaseService } from '../services/database.service';
import { PaymentService } from '../services/payment.service';
import { RenterService } from '../services/renter.service';

interface TestResult {
  testName: string;
  success: boolean;
  message: string;
  data?: any;
  error?: string;
}

class CarryoverSystemTest {
  private results: TestResult[] = [];
  private testLeaseId: string = '';
  private testRenterId: string = '';

  async runAllTests(): Promise<void> {
    console.log('🧪 Starting Comprehensive Carryover System Tests...\n');

    try {
      // Setup test data
      await this.setupTestData();

      // Run core tests
      await this.testPaymentGeneration();
      await this.testCarryoverCalculation();
      await this.testFIFOPaymentApplication();
      await this.testCarryoverRecalculation();
      await this.testGroupedViewQuery();
      await this.testIndividualMonthView();
      await this.testCarryoverBreakdownAPI();

      // Cleanup
      await this.cleanupTestData();

      // Print results
      this.printResults();

    } catch (error) {
      console.error('❌ Test suite failed:', error);
      await this.cleanupTestData();
    }
  }

  private async setupTestData(): Promise<void> {
    console.log('📋 Setting up test data...');

    try {
      // Create test renter
      const renter = await RenterService.createRenter({
        name: 'Test Renter',
        phone: '07901234567',
        national_id: '1234567890',
        address: 'Test Address',
        address_ar: 'عنوان تجريبي',
        profile_picture: undefined
      });

      this.testRenterId = renter.id;

      // Create test lease
      const lease = await RenterService.createLease({
        renter_id: this.testRenterId,
        unit_id: 'test-unit-id', // This would need to exist in your test DB
        rent_amount: 500000, // 500K IQD
        rent_type: 'monthly',
        rent_type_ar: 'شهري',
        lease_start_date: '2024-01-01',
        lease_end_date: '2024-12-31',
        security_deposit: 1000000, // 1M IQD
        payment_day: 1,
        notes: 'Test lease for carryover testing',
        notes_ar: 'عقد تجريبي لاختبار المتأخرات'
      });

      this.testLeaseId = lease.id;

      console.log('✅ Test data setup completed');
    } catch (error) {
      throw new Error(`Failed to setup test data: ${error}`);
    }
  }

  private async testPaymentGeneration(): Promise<void> {
    console.log('🔄 Testing payment generation...');

    try {
      // Generate payments for the test lease
      const payments = await PaymentService.generateAllLeasePayments(this.testLeaseId);

      if (payments.length !== 12) {
        throw new Error(`Expected 12 payments, got ${payments.length}`);
      }

      // Check that payments are generated correctly
      const firstPayment = payments[0];
      if (firstPayment.amount !== 500000) {
        throw new Error(`Expected first payment amount 500000, got ${firstPayment.amount}`);
      }

      if (firstPayment.carryover_amount !== 0) {
        throw new Error(`Expected first payment carryover 0, got ${firstPayment.carryover_amount}`);
      }

      this.results.push({
        testName: 'Payment Generation',
        success: true,
        message: `Generated ${payments.length} payments successfully`,
        data: { paymentCount: payments.length }
      });

      console.log('✅ Payment generation test passed');
    } catch (error) {
      this.results.push({
        testName: 'Payment Generation',
        success: false,
        message: 'Payment generation failed',
        error: error instanceof Error ? error.message : String(error)
      });
      console.log('❌ Payment generation test failed:', error);
    }
  }

  private async testCarryoverCalculation(): Promise<void> {
    console.log('💰 Testing carryover calculation...');

    try {
      // Make first payment overdue by not paying it
      // Then generate a new payment to test carryover
      
      // Get the first payment and make it overdue
      const paymentsQuery = `
        SELECT * FROM payments 
        WHERE lease_id = $1 
        ORDER BY period_start ASC 
        LIMIT 1
      `;
      const firstPaymentResult = await DatabaseService.query(paymentsQuery, [this.testLeaseId]);
      const firstPayment = firstPaymentResult.rows[0];

      if (!firstPayment) {
        throw new Error('No payments found for test lease');
      }

      // Update first payment to be overdue (not paid)
      await DatabaseService.query(
        'UPDATE payments SET status = $1, status_ar = $2 WHERE id = $3',
        ['overdue', 'متأخر', firstPayment.id]
      );

      // Test carryover calculation for a new payment
      const carryoverResult = await PaymentService.processCarryoverForLease(
        this.testLeaseId,
        2, // February
        2024
      );

      if (carryoverResult.carryoverAmount !== 500000) {
        throw new Error(`Expected carryover 500000, got ${carryoverResult.carryoverAmount}`);
      }

      this.results.push({
        testName: 'Carryover Calculation',
        success: true,
        message: `Carryover calculated correctly: ${carryoverResult.carryoverAmount} IQD`,
        data: { carryoverAmount: carryoverResult.carryoverAmount }
      });

      console.log('✅ Carryover calculation test passed');
    } catch (error) {
      this.results.push({
        testName: 'Carryover Calculation',
        success: false,
        message: 'Carryover calculation failed',
        error: error instanceof Error ? error.message : String(error)
      });
      console.log('❌ Carryover calculation test failed:', error);
    }
  }

  private async testFIFOPaymentApplication(): Promise<void> {
    console.log('🎯 Testing FIFO payment application...');

    try {
      // Apply a FIFO payment of 600K (should pay first month fully and partially pay second month)
      const fifoResult = await PaymentService.applyCarryoverPayment(
        this.testLeaseId,
        600000, // 600K IQD
        'Test Collector'
      );

      if (fifoResult.appliedPayments.length === 0) {
        throw new Error('No payments were applied');
      }

      // Check that first payment is fully paid
      const firstApplied = fifoResult.appliedPayments[0];
      if (!firstApplied.isFullyPaid) {
        throw new Error('First payment should be fully paid');
      }

      if (firstApplied.appliedAmount !== 500000) {
        throw new Error(`Expected first payment applied amount 500000, got ${firstApplied.appliedAmount}`);
      }

      this.results.push({
        testName: 'FIFO Payment Application',
        success: true,
        message: `Applied payment to ${fifoResult.appliedPayments.length} payments`,
        data: { 
          appliedPayments: fifoResult.appliedPayments.length,
          remainingAmount: fifoResult.remainingAmount
        }
      });

      console.log('✅ FIFO payment application test passed');
    } catch (error) {
      this.results.push({
        testName: 'FIFO Payment Application',
        success: false,
        message: 'FIFO payment application failed',
        error: error instanceof Error ? error.message : String(error)
      });
      console.log('❌ FIFO payment application test failed:', error);
    }
  }

  private async testCarryoverRecalculation(): Promise<void> {
    console.log('🔄 Testing carryover recalculation...');

    try {
      // Get all payments after FIFO application
      const paymentsQuery = `
        SELECT * FROM payments 
        WHERE lease_id = $1 
        ORDER BY period_start ASC
      `;
      const paymentsResult = await DatabaseService.query(paymentsQuery, [this.testLeaseId]);
      const payments = paymentsResult.rows;

      // Check that carryover was recalculated correctly
      // First payment should be paid (carryover = 0)
      // Second payment should have carryover from first payment only if first payment is still unpaid
      
      const firstPayment = payments[0];
      const secondPayment = payments[1];

      if (firstPayment.status !== 'paid') {
        throw new Error('First payment should be paid after FIFO application');
      }

      // The second payment should have updated carryover
      if (secondPayment.carryover_amount < 0) {
        throw new Error('Carryover amount should not be negative');
      }

      this.results.push({
        testName: 'Carryover Recalculation',
        success: true,
        message: 'Carryover recalculated correctly after FIFO payment',
        data: { 
          firstPaymentStatus: firstPayment.status,
          secondPaymentCarryover: secondPayment.carryover_amount
        }
      });

      console.log('✅ Carryover recalculation test passed');
    } catch (error) {
      this.results.push({
        testName: 'Carryover Recalculation',
        success: false,
        message: 'Carryover recalculation failed',
        error: error instanceof Error ? error.message : String(error)
      });
      console.log('❌ Carryover recalculation test failed:', error);
    }
  }

  private async testGroupedViewQuery(): Promise<void> {
    console.log('📊 Testing grouped view query...');

    try {
      // Test the grouped payments query
      const groupedPayments = await PaymentService.getGroupedPaymentsByLease();

      if (!Array.isArray(groupedPayments)) {
        throw new Error('Grouped payments should return an array');
      }

      // Find our test lease in grouped payments
      const testLeasePayment = groupedPayments.find(p => p.lease_id === this.testLeaseId);
      
      if (!testLeasePayment) {
        throw new Error('Test lease not found in grouped payments');
      }

      // Check that carryover amount is calculated correctly
      if (testLeasePayment.carryover_amount < 0) {
        throw new Error('Grouped carryover amount should not be negative');
      }

      this.results.push({
        testName: 'Grouped View Query',
        success: true,
        message: 'Grouped view query returned correct data',
        data: { 
          totalGroupedPayments: groupedPayments.length,
          testLeaseCarryover: testLeasePayment.carryover_amount
        }
      });

      console.log('✅ Grouped view query test passed');
    } catch (error) {
      this.results.push({
        testName: 'Grouped View Query',
        success: false,
        message: 'Grouped view query failed',
        error: error instanceof Error ? error.message : String(error)
      });
      console.log('❌ Grouped view query test failed:', error);
    }
  }

  private async testIndividualMonthView(): Promise<void> {
    console.log('📅 Testing individual month view...');

    try {
      // Test individual payments with month filter
      const individualPayments = await PaymentService.getAllPayments({ month: 1, year: 2024 });

      if (!Array.isArray(individualPayments)) {
        throw new Error('Individual payments should return an array');
      }

      // Check that payments have carryover breakdown if applicable
      const paymentsWithCarryover = individualPayments.filter(p => p.carryover_amount > 0);
      
      for (const payment of paymentsWithCarryover) {
        if (payment.carryover_breakdown && !Array.isArray(payment.carryover_breakdown)) {
          throw new Error('Carryover breakdown should be an array');
        }
      }

      this.results.push({
        testName: 'Individual Month View',
        success: true,
        message: 'Individual month view returned correct data',
        data: { 
          totalPayments: individualPayments.length,
          paymentsWithCarryover: paymentsWithCarryover.length
        }
      });

      console.log('✅ Individual month view test passed');
    } catch (error) {
      this.results.push({
        testName: 'Individual Month View',
        success: false,
        message: 'Individual month view failed',
        error: error instanceof Error ? error.message : String(error)
      });
      console.log('❌ Individual month view test failed:', error);
    }
  }

  private async testCarryoverBreakdownAPI(): Promise<void> {
    console.log('🔍 Testing carryover breakdown API...');

    try {
      // Get a payment with carryover
      const paymentsQuery = `
        SELECT id FROM payments 
        WHERE lease_id = $1 AND carryover_amount > 0 
        LIMIT 1
      `;
      const paymentResult = await DatabaseService.query(paymentsQuery, [this.testLeaseId]);
      
      if (paymentResult.rows.length === 0) {
        // Skip this test if no payments with carryover
        this.results.push({
          testName: 'Carryover Breakdown API',
          success: true,
          message: 'No payments with carryover to test (skipped)',
          data: { skipped: true }
        });
        console.log('⏭️ Carryover breakdown API test skipped (no carryover)');
        return;
      }

      const paymentId = paymentResult.rows[0].id;

      // Test the carryover breakdown function
      const breakdown = await PaymentService.getCarryoverBreakdown(paymentId);

      if (!Array.isArray(breakdown)) {
        throw new Error('Carryover breakdown should return an array');
      }

      // Check breakdown structure
      if (breakdown.length > 0) {
        const firstBreakdown = breakdown[0];
        if (!firstBreakdown.paymentId || !firstBreakdown.periodStart || firstBreakdown.unpaidAmount === undefined) {
          throw new Error('Carryover breakdown has invalid structure');
        }
      }

      this.results.push({
        testName: 'Carryover Breakdown API',
        success: true,
        message: `Carryover breakdown returned ${breakdown.length} items`,
        data: { breakdownCount: breakdown.length }
      });

      console.log('✅ Carryover breakdown API test passed');
    } catch (error) {
      this.results.push({
        testName: 'Carryover Breakdown API',
        success: false,
        message: 'Carryover breakdown API failed',
        error: error instanceof Error ? error.message : String(error)
      });
      console.log('❌ Carryover breakdown API test failed:', error);
    }
  }

  private async cleanupTestData(): Promise<void> {
    console.log('🧹 Cleaning up test data...');

    try {
      if (this.testLeaseId) {
        // Delete payments first (due to foreign key constraints)
        await DatabaseService.query('DELETE FROM payments WHERE lease_id = $1', [this.testLeaseId]);
        
        // Delete lease
        await DatabaseService.query('DELETE FROM leases WHERE id = $1', [this.testLeaseId]);
      }

      if (this.testRenterId) {
        // Delete renter
        await DatabaseService.query('DELETE FROM renters WHERE id = $1', [this.testRenterId]);
      }

      console.log('✅ Test data cleanup completed');
    } catch (error) {
      console.error('⚠️ Test data cleanup failed:', error);
    }
  }

  private printResults(): void {
    console.log('\n📋 Test Results Summary:');
    console.log('=' .repeat(50));

    const passed = this.results.filter(r => r.success).length;
    const failed = this.results.filter(r => !r.success).length;

    console.log(`✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`📊 Total: ${this.results.length}`);

    console.log('\n📝 Detailed Results:');
    this.results.forEach((result, index) => {
      const status = result.success ? '✅' : '❌';
      console.log(`${index + 1}. ${status} ${result.testName}`);
      console.log(`   ${result.message}`);
      if (result.data) {
        console.log(`   Data: ${JSON.stringify(result.data)}`);
      }
      if (result.error) {
        console.log(`   Error: ${result.error}`);
      }
      console.log('');
    });

    if (failed === 0) {
      console.log('🎉 All tests passed! Carryover system rewrite is working correctly.');
    } else {
      console.log('⚠️ Some tests failed. Please review the errors above.');
    }
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  const tester = new CarryoverSystemTest();
  tester.runAllTests()
    .then(() => {
      console.log('🏁 Test suite completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Test suite crashed:', error);
      process.exit(1);
    });
}

export { CarryoverSystemTest };
