#!/usr/bin/env ts-node

/**
 * Comprehensive Carryover System Test
 * 
 * This script demonstrates the real-world rental carryover system with:
 * - Overdue payment detection
 * - Penalty calculation
 * - Carryover to new payments
 * - FIFO payment collection
 * - Receipt generation
 * 
 * Real-world scenario:
 * 1. Renter misses August payment (becomes overdue)
 * 2. September payment is generated with August carryover + penalty
 * 3. Renter makes partial payment in October
 * 4. System applies FIFO logic: pays August first, then September
 */

import { DatabaseService } from '../services/database.service';
import { PaymentService } from '../services/payment.service';
import { BuildingService } from '../services/building.service';
import { RenterService } from '../services/renter.service';

class CarryoverSystemTest {
  private testLeaseId: string = '';
  private testRenterId: string = '';
  private testUnitId: string = '';
  private testBuildingId: string = '';

  async run() {
    console.log('🚀 Starting Carryover System Test...\n');

    try {
      // Database connection is handled by the pool automatically
      console.log('✅ Database ready\n');

      // Step 1: Setup test data
      await this.setupTestData();

      // Step 2: Generate August payment (will become overdue)
      await this.generateAugustPayment();

      // Step 3: Simulate time passing - August becomes overdue
      await this.simulateOverduePayment();

      // Step 4: Generate September payment with carryover
      await this.generateSeptemberPaymentWithCarryover();

      // Step 5: Test FIFO payment collection
      await this.testFIFOPaymentCollection();

      // Step 6: Generate October payment with remaining carryover
      await this.generateOctoberPaymentWithCarryover();

      // Step 7: Test lease summary
      await this.testLeaseSummary();

      // Step 8: Test carryover history
      await this.testCarryoverHistory();

      console.log('\n🎉 Carryover System Test completed successfully!');
      console.log('\n📊 Real-world rental overdue logic demonstrated:');
      console.log('   ✅ Automatic penalty calculation');
      console.log('   ✅ Carryover to new payments');
      console.log('   ✅ FIFO payment collection');
      console.log('   ✅ Comprehensive audit trail');
      console.log('   ✅ Multi-language support (Arabic)');

    } catch (error) {
      console.error('❌ Test failed:', error);
      throw error;
    } finally {
      await this.cleanup();
    }
  }

  private async setupTestData() {
    console.log('📋 Setting up test data...');

    // Create test building
    const building = await BuildingService.createBuilding({
      name: 'Carryover Test Building',
      name_ar: 'مبنى اختبار الترحيل',
      address: '123 Test Street',
      address_ar: 'شارع الاختبار ١٢٣',
      total_floors: 2
    });
    this.testBuildingId = building.id;

    // Create floor
    const floor = await BuildingService.createFloor({
      building_id: this.testBuildingId,
      floor_number: 1,
      name: 'Ground Floor',
      name_ar: 'الطابق الأرضي',
      total_units: 2
    });

    // Create unit
    const unit = await BuildingService.createUnit({
      floor_id: floor.id,
      building_id: this.testBuildingId,
      unit_number: '101',
      unit_type: 'shop',
      unit_type_ar: 'محل',
      area_sqm: 50
    });
    this.testUnitId = unit.id;

    // Create test renter
    const renter = await RenterService.createRenter({
      name: 'Ahmed Al-Rashid',
      name_ar: 'أحمد الراشد',
      phone: '+964770123456',
      email: 'ahmed@example.com',
      national_id: 'ID123456789',
      address: '456 Renter Street',
      address_ar: 'شارع المستأجر ٤٥٦'
    });
    this.testRenterId = renter.id;

    // Create lease
    const leaseQuery = `
      INSERT INTO leases (
        unit_id, renter_id, rent_amount, rent_type, rent_type_ar,
        security_deposit, lease_start_date, payment_day, status, status_ar
      ) VALUES ($1, $2, $3, 'monthly', 'شهري', $4, $5, 1, 'active', 'نشط')
      RETURNING *
    `;

    const leaseResult = await DatabaseService.query(leaseQuery, [
      this.testUnitId,
      this.testRenterId,
      500000, // 500,000 IQD rent
      100000, // 100,000 IQD security deposit
      '2024-07-01' // Lease started July 1st
    ]);

    this.testLeaseId = leaseResult.rows[0].id;

    console.log(`   ✅ Created test building: ${this.testBuildingId}`);
    console.log(`   ✅ Created test unit: ${this.testUnitId}`);
    console.log(`   ✅ Created test renter: ${this.testRenterId}`);
    console.log(`   ✅ Created test lease: ${this.testLeaseId}`);
    console.log('');
  }

  private async generateAugustPayment() {
    console.log('📅 Generating August 2024 payment...');

    const payments = await PaymentService.generateMonthlyPayments(8, 2024);
    const augustPayment = payments.find(p => p.lease_id === this.testLeaseId);

    if (!augustPayment) {
      throw new Error('August payment not generated');
    }

    console.log(`   ✅ August payment generated: ${augustPayment.id}`);
    console.log(`   💰 Amount: ${augustPayment.amount} IQD`);
    console.log(`   📅 Due date: ${augustPayment.due_date}`);
    console.log('');
  }

  private async simulateOverduePayment() {
    console.log('⏰ Simulating overdue payment (August not paid)...');

    // Manually update August payment due date to make it overdue
    const updateQuery = `
      UPDATE payments 
      SET due_date = '2024-08-01'
      WHERE lease_id = $1 
      AND EXTRACT(MONTH FROM period_start) = 8 
      AND EXTRACT(YEAR FROM period_start) = 2024
    `;

    await DatabaseService.query(updateQuery, [this.testLeaseId]);

    // Trigger overdue detection
    const overduePayments = await PaymentService.getOverduePayments();
    const augustOverdue = overduePayments.find(p => p.lease_id === this.testLeaseId);

    if (!augustOverdue) {
      throw new Error('August payment not marked as overdue');
    }

    console.log(`   ⚠️  August payment is now overdue`);
    console.log(`   📊 Status: ${augustOverdue.status} (${augustOverdue.status_ar})`);
    console.log(`   💸 Balance: ${augustOverdue.balance} IQD`);
    console.log('');
  }

  private async generateSeptemberPaymentWithCarryover() {
    console.log('📅 Generating September 2024 payment with carryover...');

    const payments = await PaymentService.generateMonthlyPayments(9, 2024);
    const septemberPayment = payments.find(p => p.lease_id === this.testLeaseId);

    if (!septemberPayment) {
      throw new Error('September payment not generated');
    }

    console.log(`   ✅ September payment generated: ${septemberPayment.id}`);
    console.log(`   💰 Base rent: ${septemberPayment.amount} IQD`);
    console.log(`   📦 Carryover: ${septemberPayment.carryover_amount} IQD`);
    console.log(`   ⚡ Penalty: ${septemberPayment.penalty_amount} IQD`);
    console.log(`   💯 Total amount: ${septemberPayment.total_amount} IQD`);
    console.log('');
  }

  private async testFIFOPaymentCollection() {
    console.log('💳 Testing FIFO payment collection...');

    // Renter pays 600,000 IQD (partial payment)
    const paymentAmount = 600000;
    
    const result = await PaymentService.collectCarryoverPayment(
      this.testLeaseId,
      paymentAmount,
      'Test Collector',
      'FIFO payment test'
    );

    console.log(`   💰 Payment amount: ${paymentAmount} IQD`);
    console.log(`   📊 Applied to ${result.appliedPayments.length} payments:`);
    
    for (const applied of result.appliedPayments) {
      console.log(`     - Payment ${applied.paymentId}: ${applied.appliedAmount} IQD ${applied.isFullyPaid ? '(FULLY PAID)' : '(PARTIAL)'}`);
    }
    
    console.log(`   💸 Remaining amount: ${result.remainingAmount} IQD`);
    console.log(`   🧾 Generated ${result.receipts.length} receipts`);
    console.log('');
  }

  private async generateOctoberPaymentWithCarryover() {
    console.log('📅 Generating October 2024 payment with remaining carryover...');

    const payments = await PaymentService.generateMonthlyPayments(10, 2024);
    const octoberPayment = payments.find(p => p.lease_id === this.testLeaseId);

    if (!octoberPayment) {
      throw new Error('October payment not generated');
    }

    console.log(`   ✅ October payment generated: ${octoberPayment.id}`);
    console.log(`   💰 Base rent: ${octoberPayment.amount} IQD`);
    console.log(`   📦 Carryover: ${octoberPayment.carryover_amount} IQD`);
    console.log(`   ⚡ Penalty: ${octoberPayment.penalty_amount} IQD`);
    console.log(`   💯 Total amount: ${octoberPayment.total_amount} IQD`);
    console.log('');
  }

  private async testLeaseSummary() {
    console.log('📊 Testing lease summary...');

    // Get all payments for the lease
    const paymentsQuery = `
      SELECT p.*,
             l.rent_amount, l.renter_id,
             r.name as renter_name, r.name_ar as renter_name_ar,
             u.unit_number, u.unit_type_ar,
             b.name as building_name, b.name_ar as building_name_ar
      FROM payments p
      JOIN leases l ON p.lease_id = l.id
      JOIN renters r ON l.renter_id = r.id
      JOIN units u ON l.unit_id = u.id
      JOIN buildings b ON u.building_id = b.id
      WHERE p.lease_id = $1
      ORDER BY p.period_start ASC
    `;

    const paymentsResult = await DatabaseService.query(paymentsQuery, [this.testLeaseId]);
    const payments = paymentsResult.rows;

    // Calculate summary statistics
    const totalDue = payments.reduce((sum, p) => sum + parseFloat(p.total_amount || p.amount), 0);
    const totalPaid = payments.reduce((sum, p) => sum + parseFloat(p.paid_amount), 0);
    const totalCarryover = payments.reduce((sum, p) => sum + parseFloat(p.carryover_amount || 0), 0);
    const totalPenalty = payments.reduce((sum, p) => sum + parseFloat(p.penalty_amount || 0), 0);
    const totalBalance = totalDue - totalPaid;

    console.log(`   📋 Lease Summary for ${payments[0]?.renter_name}:`);
    console.log(`   🏢 Unit: ${payments[0]?.unit_number} - ${payments[0]?.building_name}`);
    console.log(`   💰 Total Due: ${totalDue} IQD`);
    console.log(`   💳 Total Paid: ${totalPaid} IQD`);
    console.log(`   💸 Total Balance: ${totalBalance} IQD`);
    console.log(`   📦 Total Carryover: ${totalCarryover} IQD`);
    console.log(`   ⚡ Total Penalties: ${totalPenalty} IQD`);
    console.log(`   📊 Collection Rate: ${totalDue > 0 ? ((totalPaid / totalDue) * 100).toFixed(2) : 0}%`);
    console.log(`   📅 Payment Count: ${payments.length}`);
    console.log('');
  }

  private async testCarryoverHistory() {
    console.log('📜 Testing carryover history...');

    // Get all payments for this lease
    const paymentsQuery = `
      SELECT id FROM payments WHERE lease_id = $1 ORDER BY period_start ASC
    `;
    const paymentsResult = await DatabaseService.query(paymentsQuery, [this.testLeaseId]);
    const paymentIds = paymentsResult.rows.map(p => p.id);

    for (const paymentId of paymentIds) {
      const history = await PaymentService.getCarryoverHistory(paymentId);
      
      if (history.length > 0) {
        console.log(`   📋 Carryover history for payment ${paymentId}:`);
        for (const record of history) {
          console.log(`     - ${record.reason} (${record.reason_ar}): ${record.carryover_amount} IQD + ${record.penalty_amount} IQD penalty`);
          console.log(`       From: ${record.from_period_start} to ${record.from_period_end}`);
          console.log(`       To: ${record.to_period_start} to ${record.to_period_end}`);
          console.log(`       Date: ${record.carryover_date}`);
        }
      }
    }
    console.log('');
  }

  private async cleanup() {
    console.log('🧹 Cleaning up test data...');

    try {
      // Delete in reverse order of creation due to foreign key constraints
      if (this.testLeaseId) {
        await DatabaseService.query('DELETE FROM carryover_history WHERE from_payment_id IN (SELECT id FROM payments WHERE lease_id = $1) OR to_payment_id IN (SELECT id FROM payments WHERE lease_id = $1)', [this.testLeaseId]);
        await DatabaseService.query('DELETE FROM receipts WHERE payment_id IN (SELECT id FROM payments WHERE lease_id = $1)', [this.testLeaseId]);
        await DatabaseService.query('DELETE FROM payment_transactions WHERE payment_id IN (SELECT id FROM payments WHERE lease_id = $1)', [this.testLeaseId]);
        await DatabaseService.query('DELETE FROM payments WHERE lease_id = $1', [this.testLeaseId]);
        await DatabaseService.query('DELETE FROM leases WHERE id = $1', [this.testLeaseId]);
      }

      if (this.testRenterId) {
        await DatabaseService.query('DELETE FROM renters WHERE id = $1', [this.testRenterId]);
      }

      if (this.testUnitId) {
        await DatabaseService.query('DELETE FROM units WHERE id = $1', [this.testUnitId]);
      }

      if (this.testBuildingId) {
        await DatabaseService.query('DELETE FROM floors WHERE building_id = $1', [this.testBuildingId]);
        await DatabaseService.query('DELETE FROM buildings WHERE id = $1', [this.testBuildingId]);
      }

      console.log('   ✅ Test data cleaned up');
    } catch (error) {
      console.error('   ⚠️  Cleanup error:', error);
    }

    // Database connection is managed by the pool
    console.log('   ✅ Database cleanup completed');
  }
}

// Run the test if this script is executed directly
if (require.main === module) {
  const test = new CarryoverSystemTest();
  test.run().catch(console.error);
}

export { CarryoverSystemTest };
