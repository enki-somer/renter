#!/usr/bin/env node

/**
 * Carryover System Fix Verification Test
 * Tests the fixes for the issues identified in the screenshots
 */

import { DatabaseService } from '../services/database.service';
import { PaymentService } from '../services/payment.service';
import { RenterService } from '../services/renter.service';

interface TestScenario {
  name: string;
  description: string;
  expectedResults: {
    allMonthsView: {
      totalCarryover: number;
      monthCount: number;
      totalBalance: number;
    };
    octoberView: {
      carryover: number;
      monthCount: number;
      total: number;
    };
  };
}

class CarryoverFixTest {
  private testLeaseId: string = '';
  private testRenterId: string = '';

  async runTest(): Promise<void> {
    console.log('🧪 Testing Carryover System Fixes...\n');

    try {
      // Setup test data
      await this.setupTestData();

      // Test scenario: 100K/month rent, 4 months unpaid
      await this.testScenario({
        name: '4 Months Unpaid Scenario',
        description: '100K/month rent, 4 months unpaid (Jan-Apr 2025)',
        expectedResults: {
          allMonthsView: {
            totalCarryover: 400000, // 4 months × 100K
            monthCount: 4,
            totalBalance: 400000
          },
          octoberView: {
            carryover: 400000, // All 4 previous months unpaid
            monthCount: 4,
            total: 500000 // 100K base + 400K carryover
          }
        }
      });

      // Cleanup
      await this.cleanupTestData();

      console.log('✅ All tests completed successfully!');

    } catch (error) {
      console.error('❌ Test failed:', error);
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
        unit_id: 'test-unit-id',
        rent_amount: 100000, // 100K IQD/month
        rent_type: 'monthly',
        rent_type_ar: 'شهري',
        lease_start_date: '2025-01-01',
        lease_end_date: '2025-12-31',
        security_deposit: 200000,
        payment_day: 1,
        notes: 'Test lease for carryover fix testing',
        notes_ar: 'عقد تجريبي لاختبار إصلاح المتأخرات'
      });

      this.testLeaseId = lease.id;

      // Generate payments for Jan-Apr 2025 (4 months unpaid)
      await PaymentService.generateMonthlyPayments(1, 2025);
      await PaymentService.generateMonthlyPayments(2, 2025);
      await PaymentService.generateMonthlyPayments(3, 2025);
      await PaymentService.generateMonthlyPayments(4, 2025);

      // Generate October payment (should have carryover from Jan-Apr)
      await PaymentService.generateMonthlyPayments(10, 2025);

      console.log('✅ Test data setup completed');
    } catch (error) {
      throw new Error(`Failed to setup test data: ${error}`);
    }
  }

  private async testScenario(scenario: TestScenario): Promise<void> {
    console.log(`\n🔍 Testing: ${scenario.name}`);
    console.log(`📝 Description: ${scenario.description}`);

    // Test All Months View
    console.log('\n📊 Testing All Months View...');
    const groupedPayments = await PaymentService.getGroupedPaymentsByLease();
    const testLeasePayment = groupedPayments.find((p: any) => p.lease_id === this.testLeaseId);

    if (!testLeasePayment) {
      throw new Error('Test lease not found in grouped payments');
    }

    console.log(`  Total Carryover: ${testLeasePayment.carryover_amount} (expected: ${scenario.expectedResults.allMonthsView.totalCarryover})`);
    console.log(`  Month Count: ${(testLeasePayment as any)._grouped?.overdue_count || 0} (expected: ${scenario.expectedResults.allMonthsView.monthCount})`);
    console.log(`  Total Balance: ${testLeasePayment.balance} (expected: ${scenario.expectedResults.allMonthsView.totalBalance})`);

    // Verify All Months View
    if (testLeasePayment.carryover_amount !== scenario.expectedResults.allMonthsView.totalCarryover) {
      throw new Error(`All Months View carryover mismatch: got ${testLeasePayment.carryover_amount}, expected ${scenario.expectedResults.allMonthsView.totalCarryover}`);
    }

    const actualMonthCount = (testLeasePayment as any)._grouped?.overdue_count || 0;
    if (actualMonthCount !== scenario.expectedResults.allMonthsView.monthCount) {
      throw new Error(`All Months View month count mismatch: got ${actualMonthCount}, expected ${scenario.expectedResults.allMonthsView.monthCount}`);
    }

    // Test October View
    console.log('\n📅 Testing October View...');
    const octoberPayments = await PaymentService.getAllPayments({ month: 10, year: 2025 });
    const octoberPayment = octoberPayments.find(p => p.lease_id === this.testLeaseId);

    if (!octoberPayment) {
      throw new Error('October payment not found');
    }

    console.log(`  Carryover: ${octoberPayment.carryover_amount} (expected: ${scenario.expectedResults.octoberView.carryover})`);
    console.log(`  Month Count: ${(octoberPayment as any)._individual?.carryover_month_count || 0} (expected: ${scenario.expectedResults.octoberView.monthCount})`);
    console.log(`  Total: ${octoberPayment.total_amount} (expected: ${scenario.expectedResults.octoberView.total})`);

    // Verify October View
    if (octoberPayment.carryover_amount !== scenario.expectedResults.octoberView.carryover) {
      throw new Error(`October View carryover mismatch: got ${octoberPayment.carryover_amount}, expected ${scenario.expectedResults.octoberView.carryover}`);
    }

    const octoberMonthCount = (octoberPayment as any)._individual?.carryover_month_count || 0;
    if (octoberMonthCount !== scenario.expectedResults.octoberView.monthCount) {
      throw new Error(`October View month count mismatch: got ${octoberMonthCount}, expected ${scenario.expectedResults.octoberView.monthCount}`);
    }

    if (octoberPayment.total_amount !== scenario.expectedResults.octoberView.total) {
      throw new Error(`October View total mismatch: got ${octoberPayment.total_amount}, expected ${scenario.expectedResults.octoberView.total}`);
    }

    console.log('✅ Scenario test passed!');
  }

  private async cleanupTestData(): Promise<void> {
    console.log('\n🧹 Cleaning up test data...');

    try {
      if (this.testLeaseId) {
        await DatabaseService.query('DELETE FROM payments WHERE lease_id = $1', [this.testLeaseId]);
        await DatabaseService.query('DELETE FROM leases WHERE id = $1', [this.testLeaseId]);
      }

      if (this.testRenterId) {
        await DatabaseService.query('DELETE FROM renters WHERE id = $1', [this.testRenterId]);
      }

      console.log('✅ Test data cleanup completed');
    } catch (error) {
      console.error('⚠️ Test data cleanup failed:', error);
    }
  }
}

// Run test if this file is executed directly
if (require.main === module) {
  const tester = new CarryoverFixTest();
  tester.runTest()
    .then(() => {
      console.log('\n🎉 Carryover fix verification completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Carryover fix verification failed:', error);
      process.exit(1);
    });
}

export { CarryoverFixTest };
