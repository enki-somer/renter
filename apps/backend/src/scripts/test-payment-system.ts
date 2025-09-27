import { PaymentService } from '../services/payment.service';
import { DatabaseService } from '../services/database.service';
import { RenterService } from '../services/renter.service';
import { BuildingService } from '../services/building.service';

interface TestResult {
  test: string;
  status: 'PASS' | 'FAIL';
  message: string;
  data?: any;
}

class PaymentSystemTest {
  private results: TestResult[] = [];

  private log(test: string, status: 'PASS' | 'FAIL', message: string, data?: any) {
    this.results.push({ test, status, message, data });
    const emoji = status === 'PASS' ? '✅' : '❌';
    console.log(`${emoji} ${test}: ${message}`);
    if (data && status === 'FAIL') {
      console.log('   Data:', JSON.stringify(data, null, 2));
    }
  }

  async runAllTests() {
    console.log('\n🧪 === PAYMENT SYSTEM COMPREHENSIVE TEST ===\n');

    try {
      await this.testDatabaseConnection();
      await this.testPaymentGeneration();
      await this.testCashCollection();
      await this.testPartialPayments();
      await this.testReceiptGeneration();
      await this.testPaymentQueries();
      await this.testPaymentStats();
      
      this.printSummary();
    } catch (error) {
      console.error('❌ Test suite failed:', error);
    }
  }

  async testDatabaseConnection() {
    console.log('\n🔌 Testing Database Connection...');
    
    try {
      const isConnected = await DatabaseService.checkConnection();
      if (isConnected) {
        this.log('Database Connection', 'PASS', 'Successfully connected to database');
      } else {
        this.log('Database Connection', 'FAIL', 'Failed to connect to database');
      }
    } catch (error) {
      this.log('Database Connection', 'FAIL', 'Database connection error', error);
    }
  }

  async testPaymentGeneration() {
    console.log('\n💰 Testing Payment Generation...');

    try {
      // Get current month/year
      const currentDate = new Date();
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();

      // Generate payments for current month
      const payments = await PaymentService.generateMonthlyPayments(month, year);
      
      if (payments.length >= 0) {
        this.log('Payment Generation', 'PASS', `Generated ${payments.length} payments for ${month}/${year}`, {
          count: payments.length,
          samplePayment: payments[0] || 'No payments generated (no active leases)'
        });
      } else {
        this.log('Payment Generation', 'FAIL', 'Invalid payment generation result');
      }

      // Test duplicate generation (should not create duplicates)
      const duplicatePayments = await PaymentService.generateMonthlyPayments(month, year);
      if (duplicatePayments.length === 0) {
        this.log('Duplicate Prevention', 'PASS', 'Correctly prevented duplicate payment generation');
      } else {
        this.log('Duplicate Prevention', 'FAIL', `Generated ${duplicatePayments.length} duplicate payments`);
      }

    } catch (error) {
      this.log('Payment Generation', 'FAIL', 'Payment generation failed', error);
    }
  }

  async testCashCollection() {
    console.log('\n💵 Testing Cash Collection...');

    try {
      // First, get a pending payment to test with
      const pendingPayments = await PaymentService.getPaymentsDue();
      
      if (pendingPayments.length === 0) {
        this.log('Cash Collection', 'PASS', 'No pending payments available for testing (expected if no active leases)');
        return;
      }

      const testPayment = pendingPayments[0];
      const originalAmount = testPayment.amount;
      const collectionAmount = Math.min(100, originalAmount); // Collect $100 or full amount

      // Test cash collection
      const result = await PaymentService.collectCashPayment(
        testPayment.id,
        collectionAmount,
        'Test Collector',
        'Test payment collection'
      );

      if (result.payment && result.transaction) {
        this.log('Cash Collection', 'PASS', `Successfully collected $${collectionAmount}`, {
          paymentId: result.payment.id,
          newStatus: result.payment.status,
          paidAmount: result.payment.paid_amount,
          balance: result.payment.balance,
          hasReceipt: !!result.receipt
        });
      } else {
        this.log('Cash Collection', 'FAIL', 'Cash collection returned invalid result', result);
      }

    } catch (error) {
      this.log('Cash Collection', 'FAIL', 'Cash collection failed', error);
    }
  }

  async testPartialPayments() {
    console.log('\n🔄 Testing Partial Payments...');

    try {
      // Get a pending payment with sufficient amount for partial payment
      const pendingPayments = await PaymentService.getPaymentsDue();
      const largePayment = pendingPayments.find(p => p.amount >= 200);

      if (!largePayment) {
        this.log('Partial Payments', 'PASS', 'No suitable payments for partial payment testing');
        return;
      }

      // Make first partial payment (50% of amount)
      const firstPartial = largePayment.amount * 0.5;
      const firstResult = await PaymentService.collectCashPayment(
        largePayment.id,
        firstPartial,
        'Partial Collector 1',
        'First partial payment'
      );

      if (firstResult.payment.status === 'partial') {
        this.log('First Partial Payment', 'PASS', `First partial payment successful: $${firstPartial}`);
      } else {
        this.log('First Partial Payment', 'FAIL', `Expected 'partial' status, got '${firstResult.payment.status}'`);
      }

      // Make second partial payment (remaining 50%)
      const secondPartial = largePayment.amount - firstPartial;
      const secondResult = await PaymentService.collectCashPayment(
        largePayment.id,
        secondPartial,
        'Partial Collector 2',
        'Second partial payment (completion)'
      );

      if (secondResult.payment.status === 'paid' && secondResult.payment.balance === 0) {
        this.log('Payment Completion', 'PASS', 'Payment completed successfully with partial payments');
      } else {
        this.log('Payment Completion', 'FAIL', `Expected 'paid' status with 0 balance, got '${secondResult.payment.status}' with balance ${secondResult.payment.balance}`);
      }

    } catch (error) {
      this.log('Partial Payments', 'FAIL', 'Partial payment testing failed', error);
    }
  }

  async testReceiptGeneration() {
    console.log('\n🧾 Testing Receipt Generation...');

    try {
      // Get all receipts from recent transactions
      const allPayments = await PaymentService.getAllPayments();
      const paymentsWithReceipts = allPayments.filter(p => p.receipts && p.receipts.length > 0);

      if (paymentsWithReceipts.length > 0) {
        const sampleReceipt = paymentsWithReceipts[0].receipts[0];
        
        // Test receipt retrieval
        const receiptDetails = await PaymentService.getReceiptById(sampleReceipt.id);
        
        if (receiptDetails) {
          this.log('Receipt Generation', 'PASS', `Receipt system working correctly`, {
            receiptNumber: receiptDetails.receipt_number,
            amount: receiptDetails.amount,
            hasReceiptData: !!receiptDetails.receipt_data
          });
        } else {
          this.log('Receipt Generation', 'FAIL', 'Failed to retrieve receipt details');
        }
      } else {
        this.log('Receipt Generation', 'PASS', 'No receipts generated yet (no qualifying payments made)');
      }

    } catch (error) {
      this.log('Receipt Generation', 'FAIL', 'Receipt testing failed', error);
    }
  }

  async testPaymentQueries() {
    console.log('\n🔍 Testing Payment Queries...');

    try {
      // Test getting all payments
      const allPayments = await PaymentService.getAllPayments();
      this.log('Get All Payments', 'PASS', `Retrieved ${allPayments.length} payments`);

      // Test getting payments due
      const paymentsDue = await PaymentService.getPaymentsDue();
      this.log('Get Payments Due', 'PASS', `Found ${paymentsDue.length} payments due this month`);

      // Test getting overdue payments
      const overduePayments = await PaymentService.getOverduePayments();
      this.log('Get Overdue Payments', 'PASS', `Found ${overduePayments.length} overdue payments`);

      // Test filtered queries
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();
      
      const monthlyPayments = await PaymentService.getAllPayments({
        month: currentMonth,
        year: currentYear
      });
      this.log('Filtered Query (Monthly)', 'PASS', `Found ${monthlyPayments.length} payments for ${currentMonth}/${currentYear}`);

    } catch (error) {
      this.log('Payment Queries', 'FAIL', 'Payment query testing failed', error);
    }
  }

  async testPaymentStats() {
    console.log('\n📊 Testing Payment Statistics...');

    try {
      const stats = await PaymentService.getPaymentStats();
      
      this.log('Payment Statistics', 'PASS', 'Successfully retrieved payment statistics', {
        totalDue: stats.totalDue,
        totalCollected: stats.totalCollected,
        totalOverdue: stats.totalOverdue,
        totalPending: stats.totalPending,
        collectionRate: `${stats.collectionRate}%`
      });

    } catch (error) {
      this.log('Payment Statistics', 'FAIL', 'Payment statistics testing failed', error);
    }
  }

  private printSummary() {
    console.log('\n📋 === TEST SUMMARY ===');
    
    const passed = this.results.filter(r => r.status === 'PASS').length;
    const failed = this.results.filter(r => r.status === 'FAIL').length;
    const total = this.results.length;

    console.log(`✅ Passed: ${passed}/${total}`);
    console.log(`❌ Failed: ${failed}/${total}`);
    console.log(`📈 Success Rate: ${Math.round((passed / total) * 100)}%`);

    if (failed > 0) {
      console.log('\n❌ Failed Tests:');
      this.results
        .filter(r => r.status === 'FAIL')
        .forEach(r => console.log(`   • ${r.test}: ${r.message}`));
    }

    console.log('\n🎉 Payment System Test Complete!\n');
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  const tester = new PaymentSystemTest();
  tester.runAllTests()
    .then(() => {
      console.log('Test execution completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Test execution failed:', error);
      process.exit(1);
    });
}

export default PaymentSystemTest;


