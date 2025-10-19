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

      // Process carryover for this lease
      const carryoverData = await this.processCarryoverForLease(lease.id, month, year);

      // Generate receipt number
      const receiptNumber = await this.generateReceiptNumber();

      // Create payment record with carryover
      const paymentQuery = `
        INSERT INTO payments (
          lease_id, amount, payment_type, payment_type_ar,
          payment_method, payment_method_ar, payment_date,
          due_date, period_start, period_end, status, status_ar,
          carryover_amount, carryover_from_payment_id, penalty_amount,
          receipt_number
        )
        VALUES ($1, $2, 'rent', 'إيجار', 'cash', 'نقدي', $3, $4, $5, $6, 'pending', 'معلق', $7, $8, $9, $10)
        RETURNING *
      `;

      const values = [
        lease.id,
        lease.rent_amount,
        dueDate, // payment_date initially set to due_date
        dueDate,
        periodStart,
        periodEnd,
        carryoverData.carryoverAmount,
        carryoverData.carryoverFromPaymentId,
        carryoverData.penaltyAmount,
        receiptNumber
      ];

      const paymentResult = await DatabaseService.query<Payment>(paymentQuery, values);
      const newPayment = paymentResult.rows[0];
      generatedPayments.push(newPayment);

      // Create carryover history if there's carryover
      if (carryoverData.carryoverAmount > 0 && carryoverData.carryoverFromPaymentId) {
        await this.createCarryoverHistory(
          carryoverData.carryoverFromPaymentId,
          newPayment.id,
          carryoverData.carryoverAmount,
          carryoverData.penaltyAmount
        );
      }

      console.log(`✅ Generated payment for lease ${lease.id} (Rent: ${lease.rent_amount} IQD, Carryover: ${carryoverData.carryoverAmount} IQD, Penalty: ${carryoverData.penaltyAmount} IQD)`);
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

      // Calculate totals with proper numeric conversion (including carryover and penalty)
      const currentPaidAmount = parseFloat(currentPayment.paid_amount.toString()) || 0;
      const baseAmount = parseFloat(currentPayment.amount.toString());
      const carryoverAmount = parseFloat(currentPayment.carryover_amount.toString()) || 0;
      const penaltyAmount = parseFloat(currentPayment.penalty_amount.toString()) || 0;
      const totalAmount = baseAmount + carryoverAmount + penaltyAmount; // Use total_amount from DB
      const newPaidAmount = currentPaidAmount + amountPaid;
      
      // Check if payment exceeds remaining balance
      if (newPaidAmount > totalAmount) {
        throw new Error(`Payment amount ${amountPaid} IQD exceeds remaining balance ${totalAmount - currentPaidAmount} IQD (Base: ${baseAmount} + Carryover: ${carryoverAmount} + Penalty: ${penaltyAmount})`);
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

  /**
   * Collect carryover payment using FIFO logic (Real-world rental collection)
   * This method applies payment to oldest unpaid amounts first
   */
  static async collectCarryoverPayment(
    leaseId: string,
    amountPaid: number,
    collectorName: string,
    notes?: string
  ): Promise<{
    appliedPayments: Array<{paymentId: string, appliedAmount: number, isFullyPaid: boolean}>;
    remainingAmount: number;
    receipts: Receipt[];
  }> {
    console.log(`💰 Collecting carryover payment of ${amountPaid} IQD for lease ${leaseId}...`);

    const client = await DatabaseService.getClient();
    const receipts: Receipt[] = [];
    
    try {
      await client.query('BEGIN');

      // Apply payment using FIFO logic
      const result = await this.applyCarryoverPayment(leaseId, amountPaid, collectorName);

      // Generate receipts for each payment that received money
      for (const appliedPayment of result.appliedPayments) {
        // Get payment details for receipt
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

        const paymentResult = await client.query(paymentQuery, [appliedPayment.paymentId]);
        const payment = paymentResult.rows[0];

        // Generate receipt
        const receiptNumber = await this.generateReceiptNumber();
        const receiptQuery = `
          INSERT INTO receipts (
            payment_id, receipt_number, amount, collector_name, collector_name_ar,
            receipt_data
          ) VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING *
        `;

        const receiptData = {
          renter_name: payment.renter_name,
          renter_name_ar: payment.renter_name_ar,
          unit_number: payment.unit_number,
          building_name: payment.building_name,
          building_name_ar: payment.building_name_ar,
          period_start: payment.period_start,
          period_end: payment.period_end,
          base_amount: payment.amount,
          carryover_amount: payment.carryover_amount,
          penalty_amount: payment.penalty_amount,
          total_amount: payment.total_amount,
          applied_amount: appliedPayment.appliedAmount,
          is_fully_paid: appliedPayment.isFullyPaid,
          payment_method: 'cash',
          payment_method_ar: 'نقدي',
          notes: notes || '',
          collection_type: 'carryover_fifo'
        };

        const receiptResult = await client.query(receiptQuery, [
          appliedPayment.paymentId,
          receiptNumber,
          appliedPayment.appliedAmount,
          collectorName,
          collectorName, // Arabic name same as English for now
          JSON.stringify(receiptData)
        ]);

        receipts.push(receiptResult.rows[0]);
      }

      await client.query('COMMIT');

      console.log(`✅ Carryover payment collection completed. Applied to ${result.appliedPayments.length} payments, remaining: ${result.remainingAmount} IQD`);

      return {
        appliedPayments: result.appliedPayments,
        remainingAmount: result.remainingAmount,
        receipts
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
   * Get payments grouped by lease (for cleaner table display)
   * When month filter is applied, shows individual payments
   * When no month filter, shows grouped by lease
   */
  static async getGroupedPaymentsByLease(filters?: {
    status?: string;
    month?: number;
    year?: number;
    buildingId?: string;
  }): Promise<PaymentWithDetails[]> {
    
    // If month filter is applied, return individual payments (not grouped)
    if (filters?.month && filters?.year) {
      return this.getAllPayments(filters);
    }
    
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    let paramCount = 1;

    if (filters?.status) {
      whereClause += ` AND p.status = $${paramCount++}`;
      params.push(filters.status);
    }

    if (filters?.year) {
      whereClause += ` AND EXTRACT(YEAR FROM p.period_start) = $${paramCount++}`;
      params.push(filters.year);
    }

    if (filters?.buildingId) {
      whereClause += ` AND b.id = $${paramCount++}`;
      params.push(filters.buildingId);
    }

    // Group payments by lease and aggregate data (only when no month filter)
    const query = `
      SELECT 
        l.id as lease_id,
        l.rent_amount as lease_rent_amount, l.rent_type, l.rent_type_ar,
        r.name as renter_name, r.name_ar as renter_name_ar, 
        r.phone as renter_phone,
        u.unit_number, u.unit_type_ar,
        b.name as building_name, b.name_ar as building_name_ar,
        f.floor_number,
        -- Aggregate payment data
        COUNT(p.id) as total_payments,
        SUM(p.amount) as total_base_amount,
        SUM(p.carryover_amount) as total_carryover_amount,
        SUM(p.penalty_amount) as total_penalty_amount,
        SUM(p.total_amount) as total_amount,
        SUM(p.paid_amount) as total_paid_amount,
        SUM(p.balance) as total_balance,
        -- Get the most recent payment details for display
        MAX(p.due_date) as latest_due_date,
        MAX(p.period_start) as latest_period_start,
        MAX(p.period_end) as latest_period_end,
        -- Count overdue payments
        COUNT(CASE WHEN p.status IN ('overdue', 'partial_overdue') THEN 1 END) as overdue_count,
        -- Get the oldest unpaid payment for FIFO reference
        MIN(CASE WHEN p.balance > 0 THEN p.due_date END) as oldest_unpaid_due_date
      FROM leases l
      JOIN renters r ON l.renter_id = r.id
      JOIN units u ON l.unit_id = u.id
      JOIN floors f ON u.floor_id = f.id
      JOIN buildings b ON u.building_id = b.id
      JOIN payments p ON l.id = p.lease_id
      ${whereClause}
      GROUP BY l.id, l.rent_amount, l.rent_type, l.rent_type_ar,
               r.name, r.name_ar, r.phone,
               u.unit_number, u.unit_type_ar,
               b.name, b.name_ar,
               f.floor_number
      ORDER BY total_balance DESC, latest_due_date DESC
    `;

    const result = await DatabaseService.query(query, params);
    
    // Transform grouped data to match PaymentWithDetails interface
    const groupedPayments: PaymentWithDetails[] = [];
    
    for (const row of result.rows) {
      // Create a synthetic payment record for the grouped data
      const syntheticPayment = {
        id: `lease-${row.lease_id}`, // Use lease ID as synthetic payment ID
        lease_id: row.lease_id,
        amount: parseFloat(row.total_base_amount) || 0,
        payment_type: 'rent' as const,
        payment_type_ar: 'إيجار',
        payment_method: 'cash' as const,
        payment_method_ar: 'نقدي',
        payment_date: new Date().toISOString().split('T')[0],
        due_date: row.latest_due_date,
        period_start: row.latest_period_start,
        period_end: row.latest_period_end,
        status: row.overdue_count > 0 ? 'overdue' : 'pending',
        status_ar: row.overdue_count > 0 ? 'متأخر' : 'معلق',
        paid_amount: parseFloat(row.total_paid_amount) || 0,
        balance: parseFloat(row.total_balance) || 0,
        carryover_amount: parseFloat(row.total_carryover_amount) || 0,
        penalty_amount: 0, // No penalties
        total_amount: parseFloat(row.total_amount) || 0,
        receipt_number: undefined,
        notes: `مجموع ${row.total_payments} دفعة`,
        notes_ar: `مجموع ${row.total_payments} دفعة`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        
        // Additional grouped data
        renter_name: row.renter_name,
        renter_name_ar: row.renter_name_ar,
        renter_phone: row.renter_phone,
        unit_number: row.unit_number,
        unit_type_ar: row.unit_type_ar,
        building_name: row.building_name,
        building_name_ar: row.building_name_ar,
        floor_number: row.floor_number,
        
        // Grouped metadata
        lease: {
          renter: {
            name: row.renter_name,
            name_ar: row.renter_name_ar,
            phone: row.renter_phone
          },
          unit: {
            unit_number: row.unit_number,
            unit_type_ar: row.unit_type_ar
          },
          building: {
            name: row.building_name,
            name_ar: row.building_name_ar
          },
          rent_amount: parseFloat(row.lease_rent_amount) || 0,
          rent_type: row.rent_type,
          rent_type_ar: row.rent_type_ar
        },
        
        // Additional grouped information
        transactions: [],
        receipts: [],
        
        // Grouped metadata (extended interface)
        _grouped: {
          total_payments: parseInt(row.total_payments),
          overdue_count: parseInt(row.overdue_count),
          oldest_unpaid_due_date: row.oldest_unpaid_due_date,
          latest_period_start: row.latest_period_start,
          latest_period_end: row.latest_period_end
        }
      } as any;
      
      groupedPayments.push(syntheticPayment);
    }
    
    return groupedPayments;
  }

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
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    const milliseconds = date.getMilliseconds().toString().padStart(3, '0');
    
    // Add random component to ensure uniqueness in concurrent operations
    const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
    
    return `REC${year}${month}${day}${hours}${minutes}${seconds}${milliseconds}${random}`;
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

  // ===========================================
  // CARRYOVER SYSTEM (Real-world Rental Logic)
  // ===========================================

  /**
   * Calculate penalty amount based on overdue days and lease terms
   * Real-world logic: 1% of rent amount per month overdue (minimum 5 IQD)
   */
  private static calculatePenaltyAmount(rentAmount: number, overdueDays: number): number {
    // No penalties applied - return 0 always
    return 0;
  }

  /**
   * Process carryover for overdue payments when generating new payments
   * This is the core of the real-world rental overdue system
   */
  static async processCarryoverForLease(leaseId: string, newPaymentMonth: number, newPaymentYear: number): Promise<{
    carryoverAmount: number;
    penaltyAmount: number;
    carryoverFromPaymentId?: string;
  }> {
    console.log(`🔄 Processing carryover for lease ${leaseId} for ${newPaymentMonth}/${newPaymentYear}...`);

    // Find all unpaid/partially paid payments for this lease
    const overdueQuery = `
      SELECT p.*, 
             l.rent_amount,
             CURRENT_DATE - p.due_date as overdue_days
      FROM payments p
      JOIN leases l ON p.lease_id = l.id
      WHERE p.lease_id = $1
      AND p.status IN ('overdue', 'partial_overdue', 'pending', 'partial')
      AND p.balance > 0
      ORDER BY p.due_date ASC
    `;

    const overdueResult = await DatabaseService.query(overdueQuery, [leaseId]);
    const overduePayments = overdueResult.rows;

    if (overduePayments.length === 0) {
      return { carryoverAmount: 0, penaltyAmount: 0 };
    }

    let totalCarryover = 0;
    let totalPenalty = 0;
    let oldestPaymentId = overduePayments[0].id;

    // Calculate carryover and penalties for each overdue payment
    for (const payment of overduePayments) {
      const balance = parseFloat(payment.balance.toString());
      const overdueDays = parseInt(payment.overdue_days) || 0;
      const rentAmount = parseFloat(payment.rent_amount.toString());

      totalCarryover += balance;
      
      // Calculate penalty for this overdue payment
      const penalty = this.calculatePenaltyAmount(rentAmount, overdueDays);
      totalPenalty += penalty;

      console.log(`  📊 Payment ${payment.id}: Balance=${balance} IQD, Overdue=${overdueDays} days, Penalty=${penalty} IQD`);
    }

    console.log(`  💰 Total Carryover: ${totalCarryover} IQD, Total Penalty: ${totalPenalty} IQD`);

    return {
      carryoverAmount: totalCarryover,
      penaltyAmount: totalPenalty,
      carryoverFromPaymentId: oldestPaymentId
    };
  }

  /**
   * Create carryover history record for audit trail
   */
  static async createCarryoverHistory(
    fromPaymentId: string,
    toPaymentId: string,
    carryoverAmount: number,
    penaltyAmount: number,
    reason: string = 'overdue_carryover',
    reasonAr: string = 'ترحيل متأخرات'
  ): Promise<void> {
    const insertQuery = `
      INSERT INTO carryover_history (
        from_payment_id, to_payment_id, carryover_amount, penalty_amount,
        reason, reason_ar
      ) VALUES ($1, $2, $3, $4, $5, $6)
    `;

    await DatabaseService.query(insertQuery, [
      fromPaymentId, toPaymentId, carryoverAmount, penaltyAmount, reason, reasonAr
    ]);

    console.log(`📝 Carryover history created: ${carryoverAmount} IQD + ${penaltyAmount} IQD penalty from ${fromPaymentId} to ${toPaymentId}`);
  }

  /**
   * Get carryover history for a payment
   */
  static async getCarryoverHistory(paymentId: string): Promise<any[]> {
    const query = `
      SELECT ch.*,
             p_from.period_start as from_period_start,
             p_from.period_end as from_period_end,
             p_to.period_start as to_period_start,
             p_to.period_end as to_period_end
      FROM carryover_history ch
      JOIN payments p_from ON ch.from_payment_id = p_from.id
      JOIN payments p_to ON ch.to_payment_id = p_to.id
      WHERE ch.to_payment_id = $1 OR ch.from_payment_id = $1
      ORDER BY ch.carryover_date DESC
    `;

    const result = await DatabaseService.query(query, [paymentId]);
    return result.rows;
  }

  /**
   * Apply carryover payment - when collecting payment, apply to oldest debts first
   * Real-world logic: FIFO (First In, First Out) for debt settlement
   */
  static async applyCarryoverPayment(
    leaseId: string,
    amountPaid: number,
    collectorName: string
  ): Promise<{
    appliedPayments: Array<{paymentId: string, appliedAmount: number, isFullyPaid: boolean}>;
    remainingAmount: number;
  }> {
    console.log(`💰 Applying carryover payment of ${amountPaid} IQD for lease ${leaseId}...`);

    // Get all unpaid/partially paid payments for this lease, ordered by due date (FIFO)
    const unpaidQuery = `
      SELECT p.*
      FROM payments p
      WHERE p.lease_id = $1
      AND p.status IN ('overdue', 'partial_overdue', 'pending', 'partial')
      AND p.balance > 0
      ORDER BY p.due_date ASC, p.created_at ASC
    `;

    const unpaidResult = await DatabaseService.query(unpaidQuery, [leaseId]);
    const unpaidPayments = unpaidResult.rows;

    const appliedPayments = [];
    let remainingAmount = amountPaid;

    const client = await DatabaseService.getClient();
    
    try {
      await client.query('BEGIN');

      for (const payment of unpaidPayments) {
        if (remainingAmount <= 0) break;

        const balance = parseFloat(payment.balance.toString());
        const currentPaid = parseFloat(payment.paid_amount.toString());
        const totalAmount = parseFloat(payment.total_amount.toString());
        
        const amountToApply = Math.min(remainingAmount, balance);
        const newPaidAmount = currentPaid + amountToApply;
        const isFullyPaid = newPaidAmount >= totalAmount;

        // Update payment
        const newStatus = isFullyPaid ? 'paid' : 
                         (newPaidAmount > 0 ? 'partial' : payment.status);
        const newStatusAr = isFullyPaid ? 'مدفوع' : 
                           (newPaidAmount > 0 ? 'جزئي' : payment.status_ar);

        const updateQuery = `
          UPDATE payments 
          SET paid_amount = $1, status = $2, status_ar = $3, updated_at = CURRENT_TIMESTAMP
          WHERE id = $4
        `;

        await client.query(updateQuery, [newPaidAmount, newStatus, newStatusAr, payment.id]);

        // Create payment transaction record
        const transactionQuery = `
          INSERT INTO payment_transactions (
            payment_id, amount, payment_method, payment_method_ar, collector_name
          ) VALUES ($1, $2, 'cash', 'نقدي', $3)
        `;

        await client.query(transactionQuery, [payment.id, amountToApply, collectorName]);

        appliedPayments.push({
          paymentId: payment.id,
          appliedAmount: amountToApply,
          isFullyPaid
        });

        remainingAmount -= amountToApply;

        console.log(`  ✅ Applied ${amountToApply} IQD to payment ${payment.id} (${isFullyPaid ? 'FULLY PAID' : 'PARTIAL'})`);
      }

      await client.query('COMMIT');
      
      console.log(`💰 Carryover payment application completed. Remaining: ${remainingAmount} IQD`);

      return { appliedPayments, remainingAmount };

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
