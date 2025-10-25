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
   * Generate payments for all months in a lease period
   * This generates payments for all months from lease start to lease end (or current month)
   */
  static async generateAllLeasePayments(leaseId: string): Promise<Payment[]> {
    console.log(`🔄 Generating all payments for lease ${leaseId}...`);

    // Get lease details
    const leaseQuery = `
      SELECT l.*, 
             r.name as renter_name,
             u.unit_number, u.unit_type_ar,
             b.name as building_name, b.name_ar as building_name_ar
      FROM leases l
      JOIN renters r ON l.renter_id = r.id
      JOIN units u ON l.unit_id = u.id
      JOIN buildings b ON u.building_id = b.id
      WHERE l.id = $1 AND l.status = 'active'
    `;

    const leaseResult = await DatabaseService.query<LeaseWithRenter>(leaseQuery, [leaseId]);
    if (leaseResult.rows.length === 0) {
      throw new Error('Lease not found or not active');
    }

    const lease = leaseResult.rows[0];
    const generatedPayments: Payment[] = [];

    // Calculate the range of months to generate payments for
    const startDate = new Date(lease.lease_start_date);
    const endDate = lease.lease_end_date ? new Date(lease.lease_end_date) : new Date();
    
    // Generate payments for each month from start to end
    const currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();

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
        // Move to next month
        currentDate.setMonth(currentDate.getMonth() + 1);
        continue;
      }

      // Calculate payment period and due date correctly
      const dueDate = new Date(year, month - 1, lease.payment_day);
      
      // Payment period: covers the entire month being paid for
      const periodStart = new Date(year, month - 1, 1); // 1st of the month
      const periodEnd = new Date(year, month, 0); // Last day of the month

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
          carryover_amount, carryover_from_payment_id,
          receipt_number
        )
        VALUES ($1, $2, 'rent', 'إيجار', 'cash', 'نقدي', $3, $4, $5, $6, 'pending', 'معلق', $7, $8, $9)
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
          carryoverData.carryoverAmount
        );
      }

      console.log(`✅ Generated payment for lease ${lease.id} (${month}/${year}): Rent: ${lease.rent_amount} IQD, Carryover: ${carryoverData.carryoverAmount} IQD`);

      // Move to next month
      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    console.log(`🎉 Generated ${generatedPayments.length} payments for lease ${leaseId}`);
    return generatedPayments;
  }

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
             r.name as renter_name,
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
          carryover_amount, carryover_from_payment_id,
          receipt_number
        )
        VALUES ($1, $2, 'rent', 'إيجار', 'cash', 'نقدي', $3, $4, $5, $6, 'pending', 'معلق', $7, $8, $9)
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
          carryoverData.carryoverAmount
        );
      }

      console.log(`✅ Generated payment for lease ${lease.id} (Rent: ${lease.rent_amount} IQD, Carryover: ${carryoverData.carryoverAmount} IQD)`);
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
               r.name as renter_name,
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

      // Calculate totals with proper numeric conversion (including carryover)
      const currentPaidAmount = parseFloat(currentPayment.paid_amount.toString()) || 0;
      const baseAmount = parseFloat(currentPayment.amount.toString());
      const carryoverAmount = parseFloat(currentPayment.carryover_amount.toString()) || 0;
      const totalAmount = baseAmount + carryoverAmount; // Use total_amount from DB
      const newPaidAmount = currentPaidAmount + amountPaid;
      
      // Check if payment exceeds remaining balance
      if (newPaidAmount > totalAmount) {
        throw new Error(`Payment amount ${amountPaid} IQD exceeds remaining balance ${totalAmount - currentPaidAmount} IQD (Base: ${baseAmount} + Carryover: ${carryoverAmount})`);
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
                 r.name as renter_name,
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
          unit_number: payment.unit_number,
          building_name: payment.building_name,
          building_name_ar: payment.building_name_ar,
          period_start: payment.period_start,
          period_end: payment.period_end,
          base_amount: payment.amount,
          carryover_amount: payment.carryover_amount,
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
        r.name as renter_name,  
        r.phone as renter_phone,
        u.unit_number, u.unit_type_ar,
        b.name as building_name, b.name_ar as building_name_ar,
        f.floor_number,
        -- Aggregate payment data
        COUNT(p.id) as total_payments,
        -- Calculate total carryover as sum of unpaid base amounts from previous months
        SUM(CASE WHEN p.balance > 0 THEN p.amount - p.paid_amount ELSE 0 END) as total_carryover_amount,
        -- Calculate total balance (sum of all unpaid amounts including carryover)
        SUM(p.balance) as total_balance,
        SUM(p.paid_amount) as total_paid_amount,
        -- Total due is sum of all balances (unpaid amounts)
        SUM(p.balance) as total_amount,
        -- Get the most recent payment details for display
        MAX(p.due_date) as latest_due_date,
        MAX(p.period_start) as latest_period_start,
        MAX(p.period_end) as latest_period_end,
        -- Count unpaid payments (months with outstanding balance)
        COUNT(CASE WHEN p.balance > 0 THEN 1 END) as overdue_count,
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
               r.name, r.phone,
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
        amount: parseFloat(row.lease_rent_amount) || 0, // Use monthly rent amount from lease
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
        total_amount: parseFloat(row.total_amount) || 0,
        receipt_number: undefined,
        notes: `مجموع ${row.total_payments} دفعة`,
        notes_ar: `مجموع ${row.total_payments} دفعة`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        
        // Additional grouped data
        renter_name: row.renter_name,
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
             r.name as renter_name, 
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

      // Get carryover breakdown if there's carryover
      let carryoverBreakdown = null;
      let monthCount = 0;
      if (payment.carryover_amount > 0) {
        carryoverBreakdown = await this.getCarryoverBreakdown(payment.id);
        monthCount = carryoverBreakdown.length;
      }

      paymentsWithDetails.push({
        ...payment,
        carryover_breakdown: carryoverBreakdown,
        // Add month count for individual payments
        _individual: {
          carryover_month_count: monthCount
        },
        lease: {
          ...payment,
          renter: {
            name: payment.renter_name,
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
             r.name as renter_name, 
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
             renter.name as renter_name,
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
        SUM(total_amount) as total_amount,
        SUM(paid_amount) as total_paid,
        SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END) as completed_payments,
        SUM(CASE WHEN status IN ('overdue', 'partial_overdue') THEN balance ELSE 0 END) as overdue_amount,
        SUM(CASE WHEN status = 'pending' THEN total_amount ELSE 0 END) as pending_amount,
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
   * Process carryover for overdue payments when generating new payments
   * SIMPLE LOGIC: carryover = sum of ALL unpaid base amounts from previous months
   * Returns breakdown of which months contribute to carryover
   */
  static async processCarryoverForLease(leaseId: string, newPaymentMonth: number, newPaymentYear: number): Promise<{
    carryoverAmount: number;
    carryoverFromPaymentId?: string;
    carryoverBreakdown?: Array<{
      paymentId: string;
      periodStart: string;
      periodEnd: string;
      baseAmount: number;
      paidAmount: number;
      unpaidAmount: number;
    }>;
  }> {
    console.log(`🔄 Processing carryover for lease ${leaseId} for ${newPaymentMonth}/${newPaymentYear}...`);

    // Find all unpaid/partially paid payments for this lease that are BEFORE the new payment month
    const overdueQuery = `
      SELECT p.*, 
             l.rent_amount
      FROM payments p
      JOIN leases l ON p.lease_id = l.id
      WHERE p.lease_id = $1
      AND p.balance > 0
      AND (EXTRACT(YEAR FROM p.period_start) < $2 OR 
           (EXTRACT(YEAR FROM p.period_start) = $2 AND EXTRACT(MONTH FROM p.period_start) < $3))
      ORDER BY p.period_start ASC
    `;

    const overdueResult = await DatabaseService.query(overdueQuery, [leaseId, newPaymentYear, newPaymentMonth]);
    const overduePayments = overdueResult.rows;

    if (overduePayments.length === 0) {
      return { carryoverAmount: 0 };
    }

    let totalCarryover = 0;
    let oldestPaymentId = overduePayments[0].id;
    const carryoverBreakdown = [];

    // SIMPLE CARRYOVER: sum of ALL unpaid base amounts
    for (const payment of overduePayments) {
      const baseAmount = parseFloat(payment.amount.toString());
      const paidAmount = parseFloat(payment.paid_amount.toString());
      const unpaidBase = baseAmount - paidAmount;
      
      if (unpaidBase > 0) {
        totalCarryover += unpaidBase;
        carryoverBreakdown.push({
          paymentId: payment.id,
          periodStart: payment.period_start,
          periodEnd: payment.period_end,
          baseAmount,
          paidAmount,
          unpaidAmount: unpaidBase
        });
        console.log(`  📊 Month ${payment.period_start}: Base=${baseAmount}, Paid=${paidAmount}, Unpaid=${unpaidBase}`);
      }
    }

    console.log(`  💰 Total Carryover: ${totalCarryover} IQD from ${carryoverBreakdown.length} months`);

    return {
      carryoverAmount: totalCarryover,
      carryoverFromPaymentId: oldestPaymentId,
      carryoverBreakdown
    };
  }

  /**
   * Create carryover history record for audit trail
   */
  static async createCarryoverHistory(
    fromPaymentId: string,
    toPaymentId: string,
    carryoverAmount: number,
    reason: string = 'overdue_carryover',
    reasonAr: string = 'ترحيل متأخرات'
  ): Promise<void> {
    const insertQuery = `
      INSERT INTO carryover_history (
        from_payment_id, to_payment_id, carryover_amount,
        reason, reason_ar
      ) VALUES ($1, $2, $3, $4, $5)
    `;

    await DatabaseService.query(insertQuery, [
      fromPaymentId, toPaymentId, carryoverAmount, reason, reasonAr
    ]);

    console.log(`📝 Carryover history created: ${carryoverAmount} IQD from ${fromPaymentId} to ${toPaymentId}`);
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
   * NEW FUNCTION: Get breakdown of which months contribute to carryover for a specific payment
   */
  static async getCarryoverBreakdown(paymentId: string): Promise<Array<{
    paymentId: string;
    periodStart: string;
    periodEnd: string;
    baseAmount: number;
    paidAmount: number;
    unpaidAmount: number;
  }>> {
    const query = `
      SELECT p2.id as payment_id, 
             p2.period_start, 
             p2.period_end, 
             p2.amount as base_amount, 
             p2.paid_amount,
             (p2.amount - p2.paid_amount) as unpaid_amount
      FROM payments p1
      JOIN payments p2 ON p1.lease_id = p2.lease_id
      WHERE p1.id = $1
      AND p2.period_start < p1.period_start
      AND p2.balance > 0
      ORDER BY p2.period_start ASC
    `;
    
    const result = await DatabaseService.query(query, [paymentId]);
    return result.rows.map(row => ({
      paymentId: row.payment_id,
      periodStart: row.period_start,
      periodEnd: row.period_end,
      baseAmount: parseFloat(row.base_amount),
      paidAmount: parseFloat(row.paid_amount),
      unpaidAmount: parseFloat(row.unpaid_amount)
    }));
  }

  /**
   * SIMPLIFIED: Recalculate carryover amounts without transactions to avoid deadlocks
   */
  static async recalculateAllCarryoverAmountsSimple(leaseId: string): Promise<void> {
    console.log(`🔄 Recalculating carryover amounts for lease ${leaseId}...`);

    try {
      // Get all payments ordered by period start (chronological order)
      const allPaymentsQuery = `
        SELECT p.*
        FROM payments p
        WHERE p.lease_id = $1
        ORDER BY p.period_start ASC
      `;

      const allPaymentsResult = await DatabaseService.query(allPaymentsQuery, [leaseId]);
      const allPayments = allPaymentsResult.rows;

      console.log(`📊 Recalculating carryover for ${allPayments.length} payments`);

      // Calculate and update carryover for each payment
      for (let i = 0; i < allPayments.length; i++) {
        const payment = allPayments[i];
        
        // Calculate carryover as sum of unpaid base amounts from PREVIOUS payments
        let carryoverAmount = 0;
        let carryoverFromPaymentId = null;
        
        for (let j = 0; j < i; j++) {
          const prevPayment = allPayments[j];
          const baseAmount = parseFloat(prevPayment.amount.toString());
          const paidAmount = parseFloat(prevPayment.paid_amount.toString());
          const unpaidBase = baseAmount - paidAmount;
          
          // CRITICAL: Only include if there's an unpaid balance
          if (unpaidBase > 0) {
            if (!carryoverFromPaymentId) {
              carryoverFromPaymentId = prevPayment.id;
            }
            carryoverAmount += unpaidBase;
          }
        }
        
        // Update payment with new carryover
        const updateCarryoverQuery = `
          UPDATE payments 
          SET carryover_amount = $1, 
              carryover_from_payment_id = $2,
              updated_at = CURRENT_TIMESTAMP
          WHERE id = $3
        `;

        await DatabaseService.query(updateCarryoverQuery, [
          carryoverAmount,
          carryoverFromPaymentId,
          payment.id
        ]);

        console.log(`  🔄 Payment ${payment.id} (${payment.period_start}): carryover = ${carryoverAmount} IQD`);
      }

      console.log(`✅ Carryover recalculation completed for lease ${leaseId}`);

    } catch (error) {
      console.error('❌ Error in recalculateAllCarryoverAmountsSimple:', error);
      throw error;
    }
  }

  /**
   * Apply carryover payment - when collecting payment, apply to oldest debts first
   * Real-world logic: FIFO (First In, First Out) for debt settlement
   * After payment, recalculate carryover amounts for remaining unpaid payments
   */
  static async applyCarryoverPayment(
    leaseId: string,
    amountPaid: number,
    collectorName: string
  ): Promise<{
    appliedPayments: Array<{paymentId: string, appliedAmount: number, isFullyPaid: boolean}>;
    remainingAmount: number;
  }> {
    console.log(`💰 SIMPLE FIFO: Applying ${amountPaid} IQD to lease ${leaseId}`);

    try {
      // Get payments ordered by period_start (FIFO order)
      const paymentsQuery = `
        SELECT id, amount, paid_amount, carryover_amount, balance, total_amount, period_start
        FROM payments 
        WHERE lease_id = $1 AND balance > 0
        ORDER BY period_start ASC
      `;

      const paymentsResult = await DatabaseService.query(paymentsQuery, [leaseId]);
      const payments = paymentsResult.rows;

      console.log(`📊 Found ${payments.length} unpaid payments`);

      let remainingAmount = amountPaid;
      const appliedPayments = [];

      // Apply FIFO payment - CORRECTED VERSION
      for (const payment of payments) {
        if (remainingAmount <= 0) break;

        // Get current payment data (including updated carryover from previous iterations)
        const currentPaymentQuery = `
          SELECT id, amount, paid_amount, carryover_amount, balance, total_amount, period_start
          FROM payments 
          WHERE id = $1
        `;
        const currentPaymentResult = await DatabaseService.query(currentPaymentQuery, [payment.id]);
        const currentPayment = currentPaymentResult.rows[0];

        const balance = parseFloat(currentPayment.balance.toString());
        const amountToApply = Math.min(remainingAmount, balance);
        const newPaidAmount = parseFloat(currentPayment.paid_amount.toString()) + amountToApply;
        const isFullyPaid = newPaidAmount >= parseFloat(currentPayment.total_amount.toString());

        console.log(`  💰 ${currentPayment.period_start}: Apply ${amountToApply} to balance ${balance}`);

        // Update payment
        const updateQuery = `
          UPDATE payments 
          SET paid_amount = $1, 
              status = $2, 
              status_ar = $3,
              updated_at = CURRENT_TIMESTAMP
          WHERE id = $4
        `;

        const newStatus = isFullyPaid ? 'paid' : 'partial';
        const newStatusAr = isFullyPaid ? 'مدفوع' : 'جزئي';

        await DatabaseService.query(updateQuery, [newPaidAmount, newStatus, newStatusAr, payment.id]);

        // Create transaction record
        const transactionQuery = `
          INSERT INTO payment_transactions (payment_id, amount, payment_method, payment_method_ar, collector_name)
          VALUES ($1, $2, 'cash', 'نقدي', $3)
        `;

        await DatabaseService.query(transactionQuery, [payment.id, amountToApply, collectorName]);

        appliedPayments.push({
          paymentId: payment.id,
          appliedAmount: amountToApply,
          isFullyPaid
        });

        remainingAmount -= amountToApply;

        console.log(`  ✅ Applied ${amountToApply} - ${isFullyPaid ? 'FULLY PAID' : 'PARTIAL'}`);

        // CRITICAL: Recalculate carryover for remaining payments after each payment
        if (isFullyPaid) {
          console.log(`  🔄 Recalculating carryover after ${currentPayment.period_start} is fully paid...`);
          await PaymentService.recalculateAllCarryoverAmountsSimple(leaseId);
        }
      }

      // SIMPLE CARRYOVER RECALCULATION - NO TRANSACTIONS
      console.log(`🔄 Recalculating carryover...`);
      await this.simpleCarryoverRecalc(leaseId);

      console.log(`✅ FIFO completed. Applied to ${appliedPayments.length} payments. Remaining: ${remainingAmount}`);

      return { appliedPayments, remainingAmount };

    } catch (error) {
      console.error('❌ FIFO Error:', error);
      throw error;
    }
  }

  // SIMPLE carryover recalculation - no transactions, no complex logic
  static async simpleCarryoverRecalc(leaseId: string): Promise<void> {
    try {
      // Get all payments in order
      const allPaymentsQuery = `
        SELECT id, amount, paid_amount, period_start
        FROM payments 
        WHERE lease_id = $1
        ORDER BY period_start ASC
      `;

      const allPaymentsResult = await DatabaseService.query(allPaymentsQuery, [leaseId]);
      const allPayments = allPaymentsResult.rows;

      // Recalculate carryover for each payment
      for (let i = 0; i < allPayments.length; i++) {
        const payment = allPayments[i];
        
        // Calculate carryover from previous unpaid payments
        let carryoverAmount = 0;
        let carryoverFromPaymentId = null;
        
        for (let j = 0; j < i; j++) {
          const prevPayment = allPayments[j];
          const prevBaseAmount = parseFloat(prevPayment.amount.toString());
          const prevPaidAmount = parseFloat(prevPayment.paid_amount.toString());
          const prevUnpaidBase = prevBaseAmount - prevPaidAmount;
          
          if (prevUnpaidBase > 0) {
            carryoverAmount += prevUnpaidBase;
            // Set carryover_from_payment_id to the FIRST unpaid payment
            if (!carryoverFromPaymentId) {
              carryoverFromPaymentId = prevPayment.id;
            }
          }
        }

        // Update carryover - CRITICAL: Set carryover_from_payment_id to NULL when carryover is 0
        const updateQuery = `
          UPDATE payments 
          SET carryover_amount = $1, 
              carryover_from_payment_id = $2,
              updated_at = CURRENT_TIMESTAMP
          WHERE id = $3
        `;

        await DatabaseService.query(updateQuery, [carryoverAmount, carryoverFromPaymentId, payment.id]);
        
        console.log(`  🔄 ${payment.period_start}: carryover = ${carryoverAmount}`);
      }

      console.log(`✅ Carryover recalculation completed`);

    } catch (error) {
      console.error('❌ Carryover recalculation error:', error);
      throw error;
    }
  }
}
