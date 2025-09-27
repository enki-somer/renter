import { DatabaseService } from './database.service';
import {
  Payment,
  PaymentTransaction,
  Receipt,
  PaymentWithDetails,
  CreatePaymentRequest,
  UpdatePaymentRequest,
  Lease,
  LeaseWithRenter,
} from '../types';

export class PaymentService {
  // ===========================================
  // PAYMENT GENERATION (Automatic)
  // ===========================================

  /**
   * Generate monthly payments for all active leases
   * This should be run monthly to create payment records
   */
  static async generateMonthlyPayments(month: number, year: number): Promise<Payment[]> {
    console.log(`🔄 Generating payments for ${month}/${year}...`);

    // Calculate the target month's date range
    const targetMonthStart = new Date(year, month - 1, 1); // 1st day of target month
    const targetMonthEnd = new Date(year, month, 0); // Last day of target month

    // Get all active leases that will be active during the target month
    const leasesQuery = `
      SELECT l.*, 
             r.name as renter_name, r.name_ar as renter_name_ar,
             u.unit_number, u.unit_type_ar,
             b.name as building_name, b.name_ar as building_name_ar
      FROM leases l
      JOIN renters r ON l.renter_id = r.id
      JOIN units u ON l.unit_id = u.id
      JOIN buildings b ON u.building_id = b.id
      WHERE l.status = 'active'
      AND l.lease_start_date <= $1
      AND (l.lease_end_date IS NULL OR l.lease_end_date >= $2)
    `;

    const leasesResult = await DatabaseService.query<LeaseWithRenter>(leasesQuery, [targetMonthEnd, targetMonthStart]);
    const activeLeases = leasesResult.rows;

    const generatedPayments: Payment[] = [];

    for (const lease of activeLeases) {
      // Check if payment already exists for this period
      const existingPaymentQuery = `
        SELECT id FROM payments 
        WHERE lease_id = $1 
        AND EXTRACT(MONTH FROM period_start) = $2 
        AND EXTRACT(YEAR FROM period_start) = $3
      `;
      
      const existing = await DatabaseService.query(
        existingPaymentQuery, 
        [lease.id, month, year]
      );

      if (existing.rows.length > 0) {
        console.log(`⏭️  Payment already exists for lease ${lease.id} in ${month}/${year}`);
        continue;
      }

      // Calculate payment period and due date correctly
      // For September rent (month=9), due date should be September 1st (payment_day=1)
      const dueDate = new Date(year, month - 1, lease.payment_day);
      
      // Payment period: covers the entire month being paid for
      const periodStart = new Date(year, month - 1, 1); // 1st of the month
      const periodEnd = new Date(year, month, 0); // Last day of the month
      
      // Payment dates calculated correctly for Baghdad timezone

      // Generate receipt number
      const receiptNumber = await this.generateReceiptNumber();

      // Create payment record
      const paymentQuery = `
        INSERT INTO payments (
          lease_id, amount, payment_type, payment_type_ar,
          payment_method, payment_method_ar, payment_date,
          due_date, period_start, period_end, status, status_ar,
          receipt_number
        )
        VALUES ($1, $2, 'rent', 'إيجار', 'cash', 'نقدي', $3, $4, $5, $6, 'pending', 'معلق', $7)
        RETURNING *
      `;

      const values = [
        lease.id,
        lease.rent_amount,
        dueDate, // payment_date initially set to due_date
        dueDate,
        periodStart,
        periodEnd,
        receiptNumber
      ];

      const paymentResult = await DatabaseService.query<Payment>(paymentQuery, values);
      generatedPayments.push(paymentResult.rows[0]);

      console.log(`✅ Generated payment for lease ${lease.id}`);
    }

    console.log(`🎉 Generated ${generatedPayments.length} payments for ${month}/${year}`);
    return generatedPayments;
  }

  // ===========================================
  // PAYMENT COLLECTION (Cash Only)
  // ===========================================

  /**
   * Collect cash payment (full or partial)
   */
  static async collectCashPayment(
    paymentId: string, 
    amountPaid: number, 
    collectorName: string,
    notes?: string
  ): Promise<{ payment: Payment; transaction: PaymentTransaction; receipt?: Receipt }> {
    
    // Start transaction
    const client = await DatabaseService.getClient();
    
    try {
      await client.query('BEGIN');

      // Get current payment details
      const paymentQuery = `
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
        WHERE p.id = $1
      `;

      const paymentResult = await client.query(paymentQuery, [paymentId]);
      if (paymentResult.rows.length === 0) {
        throw new Error('Payment not found');
      }

      const currentPayment = paymentResult.rows[0];
      
      // Validate payment amount
      if (amountPaid <= 0) {
        throw new Error('Payment amount must be greater than 0');
      }

      // Calculate totals with proper numeric conversion
      const currentPaidAmount = parseFloat(currentPayment.paid_amount.toString()) || 0;
      const totalAmount = parseFloat(currentPayment.amount.toString());
      const newPaidAmount = currentPaidAmount + amountPaid;
      
      // Check if payment exceeds remaining balance
      if (newPaidAmount > totalAmount) {
        throw new Error(`Payment amount ${amountPaid} IQD exceeds remaining balance ${totalAmount - currentPaidAmount} IQD`);
      }
      const newBalance = totalAmount - newPaidAmount;
      
      // Debug logging removed for production
      
      // Smart status determination with overdue consideration
      let newStatus: string;
      let newStatusAr: string;
      
      const isOverdue = new Date(currentPayment.due_date) < new Date(Date.now() - (5 * 24 * 60 * 60 * 1000)); // 5-day grace period
      
      if (Math.abs(newBalance) < 0.01) { // Handle floating point precision
        newStatus = 'paid';
        newStatusAr = 'مدفوع';
      } else if (newPaidAmount > 0) {
        // If partial payment and overdue -> partial_overdue
        // If partial payment and not overdue -> partial
        if (isOverdue) {
          newStatus = 'partial_overdue';
          newStatusAr = 'جزئي متأخر';
        } else {
          newStatus = 'partial';
          newStatusAr = 'جزئي';
        }
      } else {
        // No payment made yet
        if (isOverdue) {
          newStatus = 'overdue';
          newStatusAr = 'متأخر';
        } else {
          newStatus = 'pending';
          newStatusAr = 'معلق';
        }
      }

      // Update payment record
      const updatePaymentQuery = `
        UPDATE payments 
        SET paid_amount = $1, 
            status = $2, 
            status_ar = $3,
            payment_date = CURRENT_DATE,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $4
        RETURNING *
      `;

      const updatedPaymentResult = await client.query(
        updatePaymentQuery, 
        [newPaidAmount, newStatus, newStatusAr, paymentId]
      );

      const updatedPayment = updatedPaymentResult.rows[0];

      // Create payment transaction record
      const transactionQuery = `
        INSERT INTO payment_transactions (
          payment_id, amount, payment_method, payment_method_ar,
          collector_name, notes, notes_ar
        )
        VALUES ($1, $2, 'cash', 'نقدي', $3, $4, $5)
        RETURNING *
      `;

      const transactionResult = await client.query(transactionQuery, [
        paymentId,
        amountPaid,
        collectorName,
        notes || null,
        notes || null // For now, same notes in Arabic
      ]);

      const transaction = transactionResult.rows[0];

      // Generate receipt if this completes the payment or is a significant partial payment
      let receipt: Receipt | undefined;
      
      if (newStatus === 'paid' || amountPaid >= currentPayment.amount * 0.1) { // Receipt for payments >= 10% of total
        const receiptData = {
          renter_name: currentPayment.renter_name,
          renter_name_ar: currentPayment.renter_name_ar,
          building_name: currentPayment.building_name,
          unit_number: currentPayment.unit_number,
          amount_paid: amountPaid,
          total_amount: currentPayment.amount,
          remaining_balance: newBalance,
          payment_period: `${currentPayment.period_start} - ${currentPayment.period_end}`,
          collector: collectorName,
          payment_method: 'نقدي (Cash)',
          notes: notes
        };

        const receiptQuery = `
          INSERT INTO receipts (
            payment_id, receipt_number, amount, collector_name,
            collector_name_ar, receipt_data
          )
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING *
        `;

        const receiptNumber = await this.generateReceiptNumber();
        const receiptResult = await client.query(receiptQuery, [
          paymentId,
          receiptNumber,
          amountPaid,
          collectorName,
          collectorName, // For now, same name in Arabic
          JSON.stringify(receiptData)
        ]);

        receipt = receiptResult.rows[0];

        // Update transaction with receipt ID
        if (receipt) {
          await client.query(
            'UPDATE payment_transactions SET receipt_id = $1 WHERE id = $2',
            [receipt.id, transaction.id]
          );
        }
      }

      await client.query('COMMIT');

      console.log(`💰 Cash payment collected: ${amountPaid} for ${currentPayment.renter_name} by ${collectorName}`);

      return {
        payment: updatedPayment,
        transaction,
        receipt
      };

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // ===========================================
  // PAYMENT QUERIES
  // ===========================================

  /**
   * Get all payments with details (for dashboard)
   */
  static async getAllPayments(filters?: {
    status?: string;
    month?: number;
    year?: number;
    buildingId?: string;
  }): Promise<PaymentWithDetails[]> {
    
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    let paramCount = 1;

    if (filters?.status) {
      whereClause += ` AND p.status = $${paramCount++}`;
      params.push(filters.status);
    }

    if (filters?.month && filters?.year) {
      whereClause += ` AND EXTRACT(MONTH FROM p.period_start) = $${paramCount++}`;
      whereClause += ` AND EXTRACT(YEAR FROM p.period_start) = $${paramCount++}`;
      params.push(filters.month, filters.year);
    }

    if (filters?.buildingId) {
      whereClause += ` AND b.id = $${paramCount++}`;
      params.push(filters.buildingId);
    }

    const query = `
      SELECT p.*, 
             l.rent_amount as lease_rent_amount, l.rent_type, l.rent_type_ar,
             r.name as renter_name, r.name_ar as renter_name_ar, 
             r.phone as renter_phone,
             u.unit_number, u.unit_type_ar,
             b.name as building_name, b.name_ar as building_name_ar,
             f.floor_number
      FROM payments p
      JOIN leases l ON p.lease_id = l.id
      JOIN renters r ON l.renter_id = r.id
      JOIN units u ON l.unit_id = u.id
      JOIN floors f ON u.floor_id = f.id
      JOIN buildings b ON u.building_id = b.id
      ${whereClause}
      ORDER BY p.due_date DESC, p.created_at DESC
    `;

    const result = await DatabaseService.query(query, params);
    
    // Get transactions and receipts for each payment
    const paymentsWithDetails: PaymentWithDetails[] = [];
    
    for (const payment of result.rows) {
      // Get transactions
      const transactionsQuery = `
        SELECT * FROM payment_transactions 
        WHERE payment_id = $1 
        ORDER BY transaction_date DESC
      `;
      const transactionsResult = await DatabaseService.query(transactionsQuery, [payment.id]);

      // Get receipts
      const receiptsQuery = `
        SELECT * FROM receipts 
        WHERE payment_id = $1 
        ORDER BY issued_date DESC
      `;
      const receiptsResult = await DatabaseService.query(receiptsQuery, [payment.id]);

      paymentsWithDetails.push({
        ...payment,
        lease: {
          ...payment,
          renter: {
            name: payment.renter_name,
            name_ar: payment.renter_name_ar,
            phone: payment.renter_phone
          },
          unit: {
            unit_number: payment.unit_number,
            unit_type_ar: payment.unit_type_ar
          }
        },
        transactions: transactionsResult.rows,
        receipts: receiptsResult.rows
      });
    }

    return paymentsWithDetails;
  }

  /**
   * Get payments due this month (for collection dashboard)
   */
  static async getPaymentsDue(month?: number, year?: number): Promise<PaymentWithDetails[]> {
    const currentDate = new Date();
    const targetMonth = month || currentDate.getMonth() + 1;
    const targetYear = year || currentDate.getFullYear();

    return this.getAllPayments({
      month: targetMonth,
      year: targetYear,
      status: 'pending'
    });
  }

  /**
   * Get overdue payments (with smart grace period)
   */
  static async getOverduePayments(): Promise<PaymentWithDetails[]> {
    // Add 5-day grace period for overdue payments
    const gracePeriodDays = 5;
    
    // Smart status logic: pending -> overdue, partial -> partial_overdue
    const query = `
      SELECT p.*, 
             l.rent_amount as lease_rent_amount, l.rent_type, l.rent_type_ar,
             r.name as renter_name, r.name_ar as renter_name_ar, 
             r.phone as renter_phone,
             u.unit_number, u.unit_type_ar,
             b.name as building_name, b.name_ar as building_name_ar,
             f.floor_number
      FROM payments p
      JOIN leases l ON p.lease_id = l.id
      JOIN renters r ON l.renter_id = r.id
      JOIN units u ON l.unit_id = u.id
      JOIN floors f ON u.floor_id = f.id
      JOIN buildings b ON u.building_id = b.id
      WHERE p.status IN ('pending', 'partial', 'overdue', 'partial_overdue')
      AND p.due_date < (CURRENT_DATE - INTERVAL '${gracePeriodDays} days')
      ORDER BY p.due_date ASC
    `;

    const result = await DatabaseService.query(query);
    
    // Smart overdue status updates:
    // pending -> overdue
    // partial -> partial_overdue (keeps partial info + adds overdue flag)
    const updatePendingToOverdueQuery = `
      UPDATE payments 
      SET status = 'overdue', status_ar = 'متأخر'
      WHERE status = 'pending'
      AND due_date < (CURRENT_DATE - INTERVAL '${gracePeriodDays} days')
    `;
    
    const updatePartialToPartialOverdueQuery = `
      UPDATE payments 
      SET status = 'partial_overdue', status_ar = 'جزئي متأخر'
      WHERE status = 'partial'
      AND due_date < (CURRENT_DATE - INTERVAL '${gracePeriodDays} days')
    `;
    
    // Execute both update queries
    await DatabaseService.query(updatePendingToOverdueQuery);
    await DatabaseService.query(updatePartialToPartialOverdueQuery);
    
    console.log(`📊 Smart status updates completed (${gracePeriodDays}-day grace period):
      - Pending payments -> Overdue
      - Partial payments -> Partial Overdue`);

    return result.rows.map(payment => ({
      ...payment,
      // Keep the actual status (could be overdue, partial_overdue, etc.)
      status: payment.status,
      status_ar: payment.status_ar,
      lease: {
        ...payment,
        renter: {
          name: payment.renter_name,
          name_ar: payment.renter_name_ar,
          phone: payment.renter_phone
        },
        unit: {
          unit_number: payment.unit_number,
          unit_type_ar: payment.unit_type_ar
        }
      },
      transactions: [],
      receipts: []
    }));
  }

  // ===========================================
  // RECEIPT UTILITIES
  // ===========================================

  /**
   * Generate unique receipt number
   */
  private static async generateReceiptNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    // Get count of receipts today
    const countQuery = `
      SELECT COUNT(*) as count 
      FROM receipts 
      WHERE DATE(issued_date) = CURRENT_DATE
    `;
    
    const result = await DatabaseService.query(countQuery);
    const dailyCount = parseInt(result.rows[0].count) + 1;
    
    return `REC${year}${month}${day}${dailyCount.toString().padStart(3, '0')}`;
  }

  /**
   * Get receipt by ID with full details
   */
  static async getReceiptById(receiptId: string): Promise<Receipt | null> {
    const query = `
      SELECT r.*, 
             p.amount as payment_amount, p.period_start, p.period_end,
             l.rent_amount,
             renter.name as renter_name, renter.name_ar as renter_name_ar,
             u.unit_number, u.unit_type_ar,
             b.name as building_name, b.name_ar as building_name_ar
      FROM receipts r
      JOIN payments p ON r.payment_id = p.id
      JOIN leases l ON p.lease_id = l.id
      JOIN renters renter ON l.renter_id = renter.id
      JOIN units u ON l.unit_id = u.id
      JOIN buildings b ON u.building_id = b.id
      WHERE r.id = $1
    `;

    const result = await DatabaseService.query(query, [receiptId]);
    return result.rows[0] || null;
  }

  // ===========================================
  // DASHBOARD STATS
  // ===========================================

  /**
   * Get payment statistics for dashboard
   */
  static async getPaymentStats(month?: number, year?: number): Promise<{
    totalDue: number;
    totalCollected: number;
    totalOverdue: number;
    totalPending: number;
    collectionRate: number;
  }> {
    // First, update any overdue payments before calculating stats
    await this.getOverduePayments();
    
    const currentDate = new Date();
    const targetYear = year || currentDate.getFullYear();

    let query = `
      SELECT 
        COUNT(*) as total_payments,
        SUM(amount) as total_amount,
        SUM(paid_amount) as total_paid,
        SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) as completed_payments,
        SUM(CASE WHEN status IN ('overdue', 'partial_overdue') THEN (amount - paid_amount) ELSE 0 END) as overdue_amount,
        SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END) as pending_amount,
        SUM(CASE WHEN status IN ('partial', 'partial_overdue') THEN paid_amount ELSE 0 END) as partial_collected
      FROM payments p
      WHERE EXTRACT(YEAR FROM p.period_start) = $1
    `;

    const params = [targetYear];

    // Add month filter only if month is provided
    if (month) {
      query += ` AND EXTRACT(MONTH FROM p.period_start) = $2`;
      params.push(month);
    }

    const result = await DatabaseService.query(query, params);
    const stats = result.rows[0];

    const totalDue = parseFloat(stats.total_amount) || 0;
    const totalCollected = parseFloat(stats.total_paid) || 0;
    const totalOverdue = parseFloat(stats.overdue_amount) || 0;
    const totalPending = parseFloat(stats.pending_amount) || 0;
    const collectionRate = totalDue > 0 ? (totalCollected / totalDue) * 100 : 0;

    return {
      totalDue,
      totalCollected,
      totalOverdue,
      totalPending,
      collectionRate: Math.round(collectionRate * 100) / 100
    };
  }
}
