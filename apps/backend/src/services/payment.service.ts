import { DatabaseService } from './database.service';
import { WhatsAppService } from './whatsapp.service';
import { InsuranceService } from './insurance.service';
import { Lease } from '../types';
import { emitSocketEvent } from '../utils/socket';
import { FCMService } from './fcm.service';

/** YYYY-MM-DD for receipt JSON (avoids timezone noise from Date serialization). */
function isoDateOnlyForReceipt(value: unknown): string | undefined {
  if (value == null || value === '') return undefined;
  if (typeof value === 'string') return value.split('T')[0];
  if (value instanceof Date) {
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, '0');
    const d = String(value.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return String(value).split('T')[0];
}

export interface PaymentRecord {
  id: string;
  lease_id: string;
  amount: number;
  paid_amount: number;
  status: string;
  status_ar: string;
  payment_type?: string;
  payment_type_ar?: string;
  payment_method?: string;
  payment_method_ar?: string;
  period_start: Date;
  period_end: Date;
  due_date: Date;
  payment_date: Date;
  created_at?: Date;
  is_advance_payment?: boolean;
  advance_period_months?: number;
  advance_start_month?: number;
  advance_start_year?: number;
  advance_payment_id?: string;
}

export interface ReceiptRecord {
  id: string;
  payment_id: string;
  receipt_number: string;
  amount: number;
  collector_name: string;
  collector_name_ar: string;
  receipt_data: any;
}

export class PaymentService {
  /**
   * Check if payments table exists
   */
  private static async paymentTableExists(): Promise<boolean> {
    try {
      const query = `
        SELECT EXISTS (
          SELECT 1 FROM information_schema.tables 
          WHERE table_name = 'payments'
        ) as exists;
      `;
      const result = await DatabaseService.query<{ exists: boolean }>(query);
      return result.rows[0]?.exists ?? false;
    } catch {
      return false;
    }
  }

  /**
   * Calculate period start and end dates based on lease and month/year
   */
  private static calculatePeriodDates(
    lease: Lease,
    month: number,
    year: number
  ): { period_start: Date; period_end: Date; due_date: Date } {
    const periodStart = new Date(year, month - 1, lease.payment_day);
    let periodEnd: Date;
    let dueDate: Date;

    if (lease.rent_type === 'annual') {
      // Annual lease: period is one year
      periodEnd = new Date(year, month - 1, lease.payment_day);
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
      // Due date is same as period start for annual
      dueDate = new Date(periodStart);
    } else {
      // Monthly lease: period is one month
      periodEnd = new Date(year, month, lease.payment_day);
      // Due date is 5 days after period start (grace period)
      dueDate = new Date(periodStart);
      dueDate.setDate(dueDate.getDate() + 5);
    }

    return { period_start: periodStart, period_end: periodEnd, due_date: dueDate };
  }

  /**
   * Calculate rent amount for a specific period considering promotional rates
   * Returns promotional amount if period is within promotional window, otherwise regular amount
   */
  static calculateRentAmountForPeriod(
    lease: Lease,
    month: number,
    year: number
  ): { amount: number; isPromotional: boolean; promotionalAmount?: number; regularAmount: number } {
    // If lease doesn't have promotional type, return regular rent amount
    if (!lease.payment_type || lease.payment_type !== 'promotional') {
      const regularAmount = lease.regular_rent_amount ?? lease.rent_amount;
      return {
        amount: regularAmount,
        isPromotional: false,
        regularAmount: regularAmount,
      };
    }

    // Check if promotional fields exist
    if (
      !lease.promotional_rent_amount ||
      !lease.promotional_period_months ||
      !lease.lease_start_date
    ) {
      const regularAmount = lease.regular_rent_amount ?? lease.rent_amount;
      return {
        amount: regularAmount,
        isPromotional: false,
        regularAmount: regularAmount,
      };
    }

    const leaseStartDate = new Date(lease.lease_start_date);
    const leaseStartMonth = leaseStartDate.getMonth() + 1; // 1-12
    const leaseStartYear = leaseStartDate.getFullYear();

    // Calculate months difference from lease start
    const monthsFromStart = (year - leaseStartYear) * 12 + (month - leaseStartMonth);

    // Check if period is within promotional window (0-indexed, so < promotional_period_months)
    const isPromotional = monthsFromStart >= 0 && monthsFromStart < lease.promotional_period_months;

    const promotionalAmount = lease.promotional_rent_amount;
    const regularAmount = lease.regular_rent_amount ?? lease.rent_amount;

    return {
      amount: isPromotional ? promotionalAmount : regularAmount,
      isPromotional,
      promotionalAmount: isPromotional ? promotionalAmount : undefined,
      regularAmount,
    };
  }

  /**
   * Get or create payment record for a specific period
   * If client is provided, uses it for transaction; otherwise creates new connection
   */
  static async getCurrentPeriodPayment(
    leaseId: string,
    month: number,
    year: number,
    lease: Lease,
    client?: any
  ): Promise<PaymentRecord | null> {
    const paymentTableExists = await this.paymentTableExists();
    if (!paymentTableExists) {
      return null;
    }

    const { period_start, period_end, due_date } = this.calculatePeriodDates(lease, month, year);

    // Try to find existing payment for this period
    const findQuery = `
      SELECT 
        id,
        lease_id,
        amount,
        paid_amount,
        status,
        status_ar,
        period_start,
        period_end,
        due_date,
        payment_date,
        carryover_amount,
        penalty_amount,
        is_advance_payment,
        advance_period_months,
        advance_start_month,
        advance_start_year,
        advance_payment_id
      FROM payments
      WHERE lease_id = $1
        AND EXTRACT(MONTH FROM period_start)::INTEGER = $2
        AND EXTRACT(YEAR FROM period_start)::INTEGER = $3
        AND (payment_type IS NULL OR payment_type = 'rent')
      ORDER BY created_at DESC
      LIMIT 1
    `;

    const findResult = client 
      ? await client.query(findQuery, [leaseId, month, year])
      : await DatabaseService.query(findQuery, [leaseId, month, year]);

    if (findResult.rows.length > 0) {
      return findResult.rows[0] as PaymentRecord;
    }

    // Check if this period is covered by an advance payment
    const advanceCheck = await this.isPeriodCoveredByAdvance(leaseId, month, year, client);
    if (advanceCheck.covered && advanceCheck.advance_payment) {
      // Calculate rent amount for this period (considering promotions)
      const rentCalculation = this.calculateRentAmountForPeriod(lease, month, year);
      // Return a payment record indicating it's paid via advance
      return {
        id: advanceCheck.advance_payment.id,
        lease_id: leaseId,
        amount: rentCalculation.amount,
        paid_amount: rentCalculation.amount,
        status: 'paid',
        status_ar: 'مدفوع مسبقاً',
        period_start,
        period_end,
        due_date,
        payment_date: advanceCheck.advance_payment.payment_date,
        is_advance_payment: false,
        advance_payment_id: advanceCheck.advance_payment.id,
        advance_start_month: advanceCheck.advance_payment.advance_start_month,
        advance_start_year: advanceCheck.advance_payment.advance_start_year,
      } as PaymentRecord;
    }

    // Calculate rent amount for this period (considering promotions)
    const rentCalculation = this.calculateRentAmountForPeriod(lease, month, year);
    
    // Add services_fee to payment amount (services_fee is collected with rent but tracked separately)
    const servicesFee = lease.services_fee ? parseFloat(lease.services_fee.toString()) : 0;
    const totalPaymentAmount = rentCalculation.amount + servicesFee;

    // Create new payment record if it doesn't exist
    const createQuery = `
      INSERT INTO payments (
        lease_id,
        amount,
        payment_type,
        payment_type_ar,
        payment_date,
        due_date,
        period_start,
        period_end,
        collector_id,
        status,
        status_ar,
        paid_amount
      )
      VALUES ($1::UUID, $2::DECIMAL(10,2), $3::VARCHAR, $4::VARCHAR, $5::DATE, $6::DATE, $7::DATE, $8::DATE, NULL, $9::VARCHAR, $10::VARCHAR, 0)
      RETURNING 
        id,
        lease_id,
        amount,
        paid_amount,
        status,
        status_ar,
        period_start,
        period_end,
        due_date,
        payment_date
    `;

    const createResult = client
      ? await client.query(createQuery, [
          leaseId,
          totalPaymentAmount,
          'rent',
          'إيجار',
          new Date(),
          due_date,
          period_start,
          period_end,
          'pending',
          'معلق',
        ])
      : await DatabaseService.query(createQuery, [
          leaseId,
          totalPaymentAmount,
          'rent',
          'إيجار',
          new Date(),
          due_date,
          period_start,
          period_end,
          'pending',
          'معلق',
        ]);

    return createResult.rows[0] as PaymentRecord;
  }

  /**
   * Generate unique receipt number
   */
  static async generateReceiptNumber(): Promise<string> {
    const paymentTableExists = await this.paymentTableExists();
    if (!paymentTableExists) {
      // Fallback format if receipts table doesn't exist
      return `RCP-${Date.now()}`;
    }

    // Check if receipts table exists
    const receiptsTableExists = await DatabaseService.query<{ exists: boolean }>(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'receipts'
      ) as exists;
    `);

    if (!receiptsTableExists.rows[0]?.exists) {
      return `RCP-${Date.now()}`;
    }

    // Generate receipt number based on date and sequence
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const prefix = `RCP-${year}${month}${day}`;

    // Find the highest sequence number for today
    const findQuery = `
      SELECT receipt_number
      FROM receipts
      WHERE receipt_number LIKE $1
      ORDER BY receipt_number DESC
      LIMIT 1
    `;

    const result = await DatabaseService.query<{ receipt_number: string }>(findQuery, [
      `${prefix}%`,
    ]);

    let sequence = 1;
    if (result.rows.length > 0) {
      const lastNumber = result.rows[0].receipt_number;
      const lastSequence = parseInt(lastNumber.split('-').pop() || '0', 10);
      sequence = lastSequence + 1;
    }

    return `${prefix}-${String(sequence).padStart(4, '0')}`;
  }

  /**
   * Get all payments for a renter by renter ID
   * Returns payments from all leases associated with the renter
   */
  static async getPaymentsByRenterId(renterId: string): Promise<PaymentRecord[]> {
    const paymentTableExists = await this.paymentTableExists();
    if (!paymentTableExists) {
      return [];
    }

    const query = `
      SELECT 
        p.id,
        p.lease_id,
        p.amount,
        p.paid_amount,
        p.status,
        p.status_ar,
        p.payment_type,
        p.payment_type_ar,
        p.payment_method,
        p.payment_method_ar,
        p.payment_date,
        p.due_date,
        p.period_start,
        p.period_end,
        p.is_advance_payment,
        p.advance_payment_id,
        p.advance_start_month,
        p.advance_start_year,
        p.advance_period_months,
        p.created_at
      FROM payments p
      INNER JOIN leases l ON p.lease_id = l.id
      WHERE l.renter_id = $1::UUID
      ORDER BY p.period_start DESC, p.payment_date DESC, p.created_at DESC
    `;

    const result = await DatabaseService.query<PaymentRecord>(query, [renterId]);
    return result.rows;
  }

  /**
   * Record a payment collection
   */
  static async recordCollection(
    leaseId: string,
    amount: number,
    paymentMethod: 'cash' | 'bank_transfer' | 'check',
    collectorId: string,
    collectorName: string,
    month: number,
    year: number,
    notes?: string
  ): Promise<{ payment: PaymentRecord; receipt: ReceiptRecord; transaction_id: string }> {
    const paymentTableExists = await this.paymentTableExists();
    if (!paymentTableExists) {
      throw new Error('Payments table does not exist');
    }

    const client = await DatabaseService.getClient();
    try {
      await client.query('BEGIN');

      // Get lease information including promotional fields
      const leaseQuery = `
        SELECT 
          id,
          rent_amount,
          rent_type,
          rent_type_ar,
          payment_day,
          status,
          payment_type,
          promotional_rent_amount,
          promotional_period_months,
          regular_rent_amount,
          services_fee,
          lease_start_date
        FROM leases
        WHERE id = $1 AND status = 'active'
      `;
      const leaseResult = await client.query<Lease>(leaseQuery, [leaseId]);
      if (leaseResult.rows.length === 0) {
        throw new Error('Active lease not found');
      }
      const lease = leaseResult.rows[0];

      // Get or create payment record (using transaction client)
      const payment = await this.getCurrentPeriodPayment(leaseId, month, year, lease, client);
      if (!payment) {
        throw new Error('Failed to get or create payment record');
      }

      // Calculate expected total amount for this period (rent + services_fee)
      const rentCalculation = this.calculateRentAmountForPeriod(lease, month, year);
      const servicesFee = lease.services_fee ? parseFloat(lease.services_fee.toString()) : 0;
      const expectedTotalAmount = rentCalculation.amount + servicesFee;

      // Calculate new paid amount
      const newPaidAmount = parseFloat(payment.paid_amount.toString()) + amount;

      // Calculate payment method Arabic translation
      const paymentMethodAr =
        paymentMethod === 'cash'
          ? 'نقدي'
          : paymentMethod === 'bank_transfer'
          ? 'تحويل بنكي'
          : 'شيك';

      // Update payment record - always set amount to include services_fee
      // Note: paid_amount can exceed amount when service fees are included (constraint removed)
      const updatePaymentQuery = `
        UPDATE payments
        SET 
          amount = $7::DECIMAL(10,2),
          paid_amount = $1::DECIMAL(10,2),
          payment_method = $2::VARCHAR,
          payment_method_ar = $3::VARCHAR,
          payment_date = CURRENT_DATE,
          collector_id = $4::UUID,
          notes = CASE WHEN $5::TEXT IS NOT NULL THEN $5::TEXT ELSE notes END,
          notes_ar = CASE WHEN $5::TEXT IS NOT NULL THEN $5::TEXT ELSE notes_ar END,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $6::UUID
        RETURNING 
          id,
          lease_id,
          amount,
          paid_amount,
          status,
          status_ar,
          period_start,
          period_end,
          due_date,
          payment_date
      `;

      const updateResult = await client.query<PaymentRecord>(updatePaymentQuery, [
        newPaidAmount,
        paymentMethod,
        paymentMethodAr,
        collectorId,
        notes,
        payment.id,
        expectedTotalAmount, // Always set amount to expected total (rent + services_fee)
      ]);

      const updatedPayment = updateResult.rows[0];

      // Generate receipt number
      const receiptNumber = await this.generateReceiptNumber();

      // Create receipt
      const receiptQuery = `
        INSERT INTO receipts (
          payment_id,
          receipt_number,
          receipt_type,
          amount,
          collector_name,
          collector_name_ar,
          receipt_data
        )
        VALUES ($1::UUID, $2::VARCHAR, $3::VARCHAR, $4::DECIMAL(10,2), $5::VARCHAR, $6::VARCHAR, $7::JSONB)
        RETURNING 
          id,
          payment_id,
          receipt_number,
          amount,
          collector_name,
          collector_name_ar,
          issued_date,
          receipt_data
      `;

      // Calculate promotion info for this period (reuse already calculated values)
      const rentAmount = rentCalculation.amount;
      const totalAmount = rentAmount + servicesFee;
      
      // Calculate cumulative paid amount and remaining balance
      const cumulativePaidAmount = newPaidAmount;
      const remainingBalance = Math.max(0, expectedTotalAmount - cumulativePaidAmount);
      
      const receiptData = {
        lease_id: leaseId,
        amount: amount,
        rent_amount: rentAmount,
        services_fee: servicesFee,
        total_amount: totalAmount,
        payment_method: paymentMethod,
        payment_method_ar: paymentMethodAr,
        collector_id: collectorId,
        collector_name: collectorName,
        period_month: month,
        period_year: year,
        notes: notes || null,
        is_promotional: rentCalculation.isPromotional,
        promotional_amount: rentCalculation.promotionalAmount,
        regular_amount: rentCalculation.regularAmount,
        promotion_info: rentCalculation.isPromotional
          ? `مبلغ ترويجي: ${rentCalculation.promotionalAmount} دينار (المبلغ العادي: ${rentCalculation.regularAmount} دينار)`
          : null,
        cumulative_paid_amount: cumulativePaidAmount,
        remaining_balance: remainingBalance,
      };

      const receiptResult = await client.query<ReceiptRecord>(receiptQuery, [
        updatedPayment.id,
        receiptNumber,
        'payment',
        amount,
        collectorName,
        collectorName, // Arabic name same as English for now
        JSON.stringify(receiptData),
      ]);

      const receipt = receiptResult.rows[0];

      // Create payment transaction
      const transactionQuery = `
        INSERT INTO payment_transactions (
          payment_id,
          receipt_id,
          amount,
          transaction_date,
          payment_method,
          payment_method_ar,
          collector_name,
          collector_id,
          notes,
          notes_ar
        )
        VALUES ($1::UUID, $2::UUID, $3::DECIMAL, CURRENT_TIMESTAMP, $4::VARCHAR, $5::VARCHAR, $6::VARCHAR, $7::UUID, $8::TEXT, $9::TEXT)
        RETURNING id
      `;

      const transactionResult = await client.query<{ id: string }>(transactionQuery, [
        updatedPayment.id,
        receipt.id,
        amount,
        paymentMethod,
        paymentMethodAr,
        collectorName,
        collectorId,
        notes || null,
        notes || null,
      ]);

      // Update payment receipt_number if this is the first transaction
      if (!payment.paid_amount || parseFloat(payment.paid_amount.toString()) === 0) {
        await client.query(
          `UPDATE payments SET receipt_number = $1 WHERE id = $2`,
          [receiptNumber, updatedPayment.id]
        );
      }

      await client.query('COMMIT');
      
      console.log('✅ [recordPayment] Payment transaction committed');
      
      // Auto-settle owner advances from this collection
      // Must be done AFTER commit to ensure payment is saved
      const transactionId = transactionResult.rows[0].id;
      try {
        console.log('🔄 [recordPayment] Starting auto-settlement for lease:', leaseId);
        await this.autoSettleOwnerAdvances(
          leaseId,
          amount,
          transactionId,
          collectorId
        );
        console.log('✅ [recordPayment] Auto-settlement completed');
      } catch (error) {
        console.error('❌ Error auto-settling advances:', error);
        // Don't fail the payment if advance settlement fails
      }

      // Send WhatsApp receipt message (non-blocking)
      try {
        const renterInfoQuery = `
          SELECT 
            r.name as renter_name,
            r.phone as renter_phone,
            r.user_id as renter_user_id,
            u.id as unit_id,
            u.unit_number,
            u.unit_display_name,
            u.building_id,
            b.name as building_name,
            b.name_ar as building_name_ar,
            p.balance,
            p.status,
            p.status_ar
          FROM leases l
          JOIN renters r ON l.renter_id = r.id
          JOIN units u ON l.unit_id = u.id
          JOIN buildings b ON u.building_id = b.id
          JOIN payments p ON p.id = $1
          WHERE l.id = $2
        `;
        const renterInfoResult = await DatabaseService.query(renterInfoQuery, [
          updatedPayment.id,
          leaseId,
        ]);

        if (renterInfoResult.rows.length > 0) {
          const renterInfo = renterInfoResult.rows[0];
          if (renterInfo.renter_phone) {
            await WhatsAppService.sendPaymentReceiptMessage(
              renterInfo.renter_phone,
              renterInfo.renter_name,
              receipt.receipt_number,
              parseFloat(amount.toString()),
              paymentMethod,
              paymentMethodAr,
              month,
              year,
              collectorName,
              renterInfo.unit_number,
              renterInfo.building_name || '',
              renterInfo.building_name_ar || '',
              renterInfo.balance ? parseFloat(renterInfo.balance.toString()) : undefined,
              renterInfo.status,
              renterInfo.status_ar,
              receiptData.promotion_info
            );
          }

          console.log('📡 [recordPayment] Emitting payment_recorded socket event');
          
          // Emit socket event for payment recording
          emitSocketEvent('payment_recorded', {
            payment_id: updatedPayment.id,
            lease_id: leaseId,
            collector_id: collectorId,
            collector_name: collectorName,
            amount: parseFloat(amount.toString()),
            payment_method: paymentMethod,
            payment_method_ar: paymentMethodAr,
            month: month,
            year: year,
            building_id: renterInfo.building_id,
            building_name: renterInfo.building_name,
            building_name_ar: renterInfo.building_name_ar,
            unit_number: renterInfo.unit_number,
            renter_name: renterInfo.renter_name,
            receipt_number: receipt.receipt_number,
            receipt_id: receipt.id,
            transaction_id: transactionResult.rows[0].id,
            paid_amount: parseFloat(updatedPayment.paid_amount.toString()),
            status: updatedPayment.status,
            status_ar: updatedPayment.status_ar,
          });

          // Send FCM notifications
          const formattedAmount = new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          }).format(parseFloat(amount.toString()));

          // Notify admin with detailed information
          await FCMService.sendNotificationToRole('admin', {
            type: 'payment_collected',
            title: 'Payment Collected',
            title_ar: 'تحصيل جديد',
            body: `${collectorName} - ${renterInfo.building_name_ar} - ${renterInfo.unit_number}: ${formattedAmount} IQD`,
            body_ar: `تم تحصيل إيجار الشقة ${renterInfo.unit_number} في "${renterInfo.building_name_ar}" بقيمة ${formattedAmount} دينار`,
            data: {
              payment_id: updatedPayment.id,
              lease_id: leaseId,
              unit_id: renterInfo.unit_id,
              building_id: renterInfo.building_id,
              building_name: renterInfo.building_name_ar,
              unit_number: renterInfo.unit_number,
              collector_name: collectorName,
              amount: amount.toString(),
            },
          });

          // Notify building owners with detailed information
          if (renterInfo.building_id) {
            await FCMService.sendNotificationToOwners(renterInfo.building_id, {
              type: 'payment_collected',
              title: 'Payment Collected',
              title_ar: 'تحصيل جديد',
              body: `${collectorName} - ${renterInfo.unit_number}: ${formattedAmount} دينار`,
              body_ar: `تم تحصيل إيجار الشقة ${renterInfo.unit_number} في "${renterInfo.building_name_ar}" بقيمة ${formattedAmount} دينار`,
              data: {
                payment_id: updatedPayment.id,
                lease_id: leaseId,
                unit_id: renterInfo.unit_id,
                building_id: renterInfo.building_id,
                building_name: renterInfo.building_name_ar,
                unit_number: renterInfo.unit_number,
                collector_name: collectorName,
                amount: amount.toString(),
              },
            });
          }

          // Notify tenant if they have a user account
          if (renterInfo.renter_user_id) {
            try {
              const paymentStatus = updatedPayment.status === 'paid' ? 'paid' : 'partial';
              const paymentStatusEn = updatedPayment.status === 'paid' ? 'Full' : 'Partial';
              
              // Calculate remaining balance
              const totalAmount = parseFloat(updatedPayment.amount.toString());
              const paidAmount = parseFloat(updatedPayment.paid_amount.toString());
              const remainingBalance = totalAmount - paidAmount;
              
              // Arabic month names
              const arabicMonths = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
              const monthNameAr = arabicMonths[month - 1];
              
              // Format notification message based on status
              let bodyAr = '';
              if (paymentStatus === 'paid') {
                // Full payment: تم قبض الإيجار بالكامل للشهر (الشهر المعني) قيمة الايجار المدفوعة
                bodyAr = `تم قبض الإيجار بالكامل لشهر ${monthNameAr} ${year} بقيمة ${formattedAmount} دينار`;
              } else {
                // Partial payment: تم قبض الايجار بشكل جزئي بقيمة ( القيمة المدفوعة ) والمتبقي (القيمة المتبقية) للشهر المعني
                const formattedRemaining = new Intl.NumberFormat('en-US', {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0,
                }).format(remainingBalance);
                bodyAr = `تم قبض الإيجار بشكل جزئي بقيمة ${formattedAmount} دينار والمتبقي ${formattedRemaining} دينار لشهر ${monthNameAr} ${year}`;
              }
              
              await FCMService.sendNotificationToUser(renterInfo.renter_user_id, {
                type: 'payment_collected',
                title: `${paymentStatusEn} Payment Collected`,
                title_ar: paymentStatus === 'paid' ? 'تم قبض الإيجار بالكامل' : 'تم قبض الإيجار بشكل جزئي',
                body: `${collectorName} collected ${formattedAmount} IQD for ${renterInfo.unit_number} (${paymentStatusEn})`,
                body_ar: bodyAr,
                data: {
                  payment_id: updatedPayment.id,
                  lease_id: leaseId,
                  building_id: renterInfo.building_id,
                  building_name: renterInfo.building_name_ar,
                  unit_number: renterInfo.unit_number,
                  collector_name: collectorName,
                  amount: amount.toString(),
                  total_amount: totalAmount.toString(),
                  paid_amount: paidAmount.toString(),
                  remaining_balance: remainingBalance.toString(),
                  status: updatedPayment.status,
                  status_ar: updatedPayment.status_ar,
                  month: month.toString(),
                  year: year.toString(),
                  month_name_ar: monthNameAr,
                },
              });
            } catch (error) {
              console.error('Error sending tenant notification for payment collection:', error);
              // Don't fail the payment if tenant notification fails
            }
          }
        }
      } catch (error) {
        console.error('Error sending WhatsApp receipt message:', error);
        // Don't fail the payment if WhatsApp fails
      }

      return {
        payment: updatedPayment,
        receipt: receipt,
        transaction_id: transactionResult.rows[0].id,
      };
    } catch (error: any) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Auto-settle owner advances from rent collection
   * Called after a payment transaction is recorded
   */
  private static async autoSettleOwnerAdvances(
    leaseId: string,
    collectionAmount: number,
    paymentTransactionId: string,
    adminId: string
  ): Promise<void> {
    try {
      // Import AdvanceService dynamically to avoid circular dependency
      const { AdvanceService } = await import('./advance.service');

      // Get building and owners from lease
      const buildingOwnersQuery = `
        SELECT DISTINCT
          bo.owner_id,
          bo.owner_area_sqm,
          b.total_area_sqm
        FROM leases l
        INNER JOIN units u ON u.id = l.unit_id
        INNER JOIN buildings b ON b.id = u.building_id
        INNER JOIN building_owners bo ON bo.building_id = b.id
        WHERE l.id = $1
      `;

      const ownersResult = await DatabaseService.query<{
        owner_id: string;
        owner_area_sqm: number;
        total_area_sqm: number;
      }>(buildingOwnersQuery, [leaseId]);

      if (ownersResult.rows.length === 0) {
        return; // No owners to settle advances for
      }

      // For each owner, calculate their share and auto-settle advances
      for (const ownerRow of ownersResult.rows) {
        const { owner_id, owner_area_sqm, total_area_sqm } = ownerRow;

        // Calculate owner's share of this collection
        const sharePercentage = total_area_sqm > 0 
          ? (owner_area_sqm / total_area_sqm) * 100 
          : 0;
        
        const ownerShare = (collectionAmount * sharePercentage) / 100;

        if (ownerShare > 0) {
          // Auto-settle advances for this owner
          await AdvanceService.autoSettleFromCollection(
            owner_id,
            ownerShare,
            paymentTransactionId,
            adminId
          );
        }
      }
    } catch (error) {
      console.error('Error in autoSettleOwnerAdvances:', error);
      throw error;
    }
  }

  /**
   * Record an advance payment collection (multiple months)
   */
  static async recordAdvanceCollection(
    leaseId: string,
    totalAmount: number,
    paymentMethod: 'cash' | 'bank_transfer' | 'check',
    collectorId: string | null,
    collectorName: string,
    startMonth: number,
    startYear: number,
    periodMonths: number,
    notes?: string
  ): Promise<{ payment: PaymentRecord; receipt: ReceiptRecord; transaction_id: string; future_payments: PaymentRecord[] }> {
    const paymentTableExists = await this.paymentTableExists();
    if (!paymentTableExists) {
      throw new Error('Payments table does not exist');
    }

    const client = await DatabaseService.getClient();
    try {
      await client.query('BEGIN');

      // Get lease information including promotional fields
      const leaseQuery = `
        SELECT 
          id,
          rent_amount,
          rent_type,
          rent_type_ar,
          payment_day,
          status,
          payment_type,
          promotional_rent_amount,
          promotional_period_months,
          regular_rent_amount,
          services_fee,
          lease_start_date
        FROM leases
        WHERE id = $1 AND status = 'active'
      `;
      const leaseResult = await client.query<Lease>(leaseQuery, [leaseId]);
      if (leaseResult.rows.length === 0) {
        throw new Error('Active lease not found');
      }
      const lease = leaseResult.rows[0];

      // Calculate monthly rent amount (will be calculated per period in advance payment)
      const monthlyRent = parseFloat(lease.rent_amount.toString());

      // Calculate payment method Arabic translation
      const paymentMethodAr =
        paymentMethod === 'cash'
          ? 'نقدي'
          : paymentMethod === 'bank_transfer'
          ? 'تحويل بنكي'
          : 'شيك';

      // Create the main advance payment record (for the first month)
      const { period_start, period_end, due_date } = this.calculatePeriodDates(lease, startMonth, startYear);
      
      const advancePaymentQuery = `
        INSERT INTO payments (
          lease_id,
          amount,
          paid_amount,
          payment_type,
          payment_type_ar,
          payment_method,
          payment_method_ar,
          payment_date,
          due_date,
          period_start,
          period_end,
          collector_id,
          status,
          status_ar,
          is_advance_payment,
          advance_period_months,
          advance_start_month,
          advance_start_year,
          notes,
          notes_ar
        )
        VALUES ($1::UUID, $2::DECIMAL(10,2), $3::DECIMAL(10,2), $4::VARCHAR, $5::VARCHAR, $6::VARCHAR, $7::VARCHAR, CURRENT_DATE, $8::DATE, $9::DATE, $10::DATE, $11::UUID, $12::VARCHAR, $13::VARCHAR, TRUE, $14::INTEGER, $15::INTEGER, $16::INTEGER, $17::TEXT, $18::TEXT)
        RETURNING 
          id,
          lease_id,
          amount,
          paid_amount,
          status,
          status_ar,
          period_start,
          period_end,
          due_date,
          payment_date,
          is_advance_payment,
          advance_period_months,
          advance_start_month,
          advance_start_year
      `;

      const advancePaymentResult = await client.query<PaymentRecord>(advancePaymentQuery, [
        leaseId,
        totalAmount,
        totalAmount,
        'rent',
        'إيجار',
        paymentMethod,
        paymentMethodAr,
        due_date,
        period_start,
        period_end,
        collectorId,
        'paid',
        'مدفوع',
        periodMonths,
        startMonth,
        startYear,
        notes || null,
        notes || null,
      ]);

      const advancePayment = advancePaymentResult.rows[0];

      // Generate receipt number
      const receiptNumber = await this.generateReceiptNumber();

      // Calculate promotion info for advance payment periods
      const promotionDetails: Array<{ month: number; year: number; isPromotional: boolean; amount: number; promotionalAmount?: number; regularAmount: number }> = [];
      let totalPromotionalAmount = 0;
      let totalRegularAmount = 0;
      
      for (let i = 0; i < periodMonths; i++) {
        let calcMonth = startMonth + i;
        let calcYear = startYear;
        
        while (calcMonth > 12) {
          calcMonth -= 12;
          calcYear += 1;
        }
        
        const rentCalc = this.calculateRentAmountForPeriod(lease, calcMonth, calcYear);
        promotionDetails.push({
          month: calcMonth,
          year: calcYear,
          isPromotional: rentCalc.isPromotional,
          amount: rentCalc.amount,
          promotionalAmount: rentCalc.promotionalAmount,
          regularAmount: rentCalc.regularAmount,
        });
        
        if (rentCalc.isPromotional) {
          totalPromotionalAmount += rentCalc.amount;
        } else {
          totalRegularAmount += rentCalc.amount;
        }
      }

      // Calculate services_fee for advance payment (per month)
      const servicesFee = lease.services_fee ? parseFloat(lease.services_fee.toString()) : 0;
      const totalServicesFee = servicesFee * periodMonths;
      const totalRentAmount = totalPromotionalAmount + totalRegularAmount;

      // Create receipt for advance payment
      const receiptData = {
        lease_id: leaseId,
        amount: totalAmount,
        rent_amount: totalRentAmount,
        services_fee: totalServicesFee,
        total_amount: totalAmount,
        payment_method: paymentMethod,
        payment_method_ar: paymentMethodAr,
        collector_id: collectorId,
        collector_name: collectorName,
        is_advance_payment: true,
        advance_period_months: periodMonths,
        advance_start_month: startMonth,
        advance_start_year: startYear,
        notes: notes || null,
        promotion_details: promotionDetails,
        has_promotions: promotionDetails.some(p => p.isPromotional),
        total_promotional_amount: totalPromotionalAmount,
        total_regular_amount: totalRegularAmount,
        promotion_info: promotionDetails.some(p => p.isPromotional)
          ? `يحتوي على فترات ترويجية: ${promotionDetails.filter(p => p.isPromotional).length} من ${periodMonths} شهر`
          : null,
      };

      const receiptQuery = `
        INSERT INTO receipts (
          payment_id,
          receipt_number,
          receipt_type,
          amount,
          collector_name,
          collector_name_ar,
          receipt_data
        )
        VALUES ($1::UUID, $2::VARCHAR, $3::VARCHAR, $4::DECIMAL(10,2), $5::VARCHAR, $6::VARCHAR, $7::JSONB)
        RETURNING 
          id,
          payment_id,
          receipt_number,
          amount,
          collector_name,
          collector_name_ar,
          issued_date,
          receipt_data
      `;

      const receiptResult = await client.query<ReceiptRecord>(receiptQuery, [
        advancePayment.id,
        receiptNumber,
        'payment',
        totalAmount,
        collectorName,
        collectorName,
        JSON.stringify(receiptData),
      ]);

      const receipt = receiptResult.rows[0];

      // Create payment transaction
      const transactionQuery = `
        INSERT INTO payment_transactions (
          payment_id,
          receipt_id,
          amount,
          transaction_date,
          payment_method,
          payment_method_ar,
          collector_name,
          collector_id,
          notes,
          notes_ar
        )
        VALUES ($1::UUID, $2::UUID, $3::DECIMAL, CURRENT_TIMESTAMP, $4::VARCHAR, $5::VARCHAR, $6::VARCHAR, $7::UUID, $8::TEXT, $9::TEXT)
        RETURNING id
      `;

      const transactionResult = await client.query<{ id: string }>(transactionQuery, [
        advancePayment.id,
        receipt.id,
        totalAmount,
        paymentMethod,
        paymentMethodAr,
        collectorName,
        collectorId,
        notes || null,
        notes || null,
      ]);

      // Update payment receipt_number
      await client.query(
        `UPDATE payments SET receipt_number = $1 WHERE id = $2`,
        [receiptNumber, advancePayment.id]
      );

      // Create payment records for each future month covered by advance payment
      const futurePayments: PaymentRecord[] = [];
      for (let i = 1; i < periodMonths; i++) {
        let futureMonth = startMonth + i;
        let futureYear = startYear;
        
        // Handle year rollover
        while (futureMonth > 12) {
          futureMonth -= 12;
          futureYear += 1;
        }

        // Calculate rent amount for this period (considering promotions)
        const rentCalculation = this.calculateRentAmountForPeriod(lease, futureMonth, futureYear);
        
        // Add services_fee to payment amount (services_fee is collected with rent but tracked separately)
        const servicesFee = lease.services_fee ? parseFloat(lease.services_fee.toString()) : 0;
        const totalPaymentAmount = rentCalculation.amount + servicesFee;

        const { period_start: futurePeriodStart, period_end: futurePeriodEnd, due_date: futureDueDate } = 
          this.calculatePeriodDates(lease, futureMonth, futureYear);

        const futurePaymentQuery = `
          INSERT INTO payments (
            lease_id,
            amount,
            paid_amount,
            payment_type,
            payment_type_ar,
            payment_method,
            payment_method_ar,
            payment_date,
            due_date,
            period_start,
            period_end,
            collector_id,
            status,
            status_ar,
            is_advance_payment,
            advance_payment_id,
            advance_start_month,
            advance_start_year,
            notes,
            notes_ar
          )
          VALUES ($1::UUID, $2::DECIMAL(10,2), $3::DECIMAL(10,2), $4::VARCHAR, $5::VARCHAR, $6::VARCHAR, $7::VARCHAR, CURRENT_DATE, $8::DATE, $9::DATE, $10::DATE, $11::UUID, $12::VARCHAR, $13::VARCHAR, FALSE, $14::UUID, $15::INTEGER, $16::INTEGER, $17::TEXT, $18::TEXT)
          RETURNING 
            id,
            lease_id,
            amount,
            paid_amount,
            status,
            status_ar,
            period_start,
            period_end,
            due_date,
            payment_date,
            advance_payment_id,
            advance_start_month,
            advance_start_year
        `;

        const futurePaymentResult = await client.query<PaymentRecord>(futurePaymentQuery, [
          leaseId,
          totalPaymentAmount,
          totalPaymentAmount,
          'rent',
          'إيجار',
          paymentMethod,
          paymentMethodAr,
          futureDueDate,
          futurePeriodStart,
          futurePeriodEnd,
          collectorId,
          'paid',
          'مدفوع مسبقاً',
          advancePayment.id,
          startMonth,
          startYear,
          notes || null,
          notes || null,
        ]);

        futurePayments.push(futurePaymentResult.rows[0]);
      }

      await client.query('COMMIT');

      // Sync insurance payment status (non-blocking)
      try {
        await InsuranceService.syncInsuranceFromLease(leaseId);
      } catch (error) {
        console.error('Error syncing insurance after advance payment:', error);
        // Don't fail payment if insurance sync fails
      }

      // Send WhatsApp receipt message for advance payment (non-blocking)
      try {
        const renterInfoQuery = `
          SELECT 
            r.name as renter_name,
            r.phone as renter_phone,
            r.user_id as renter_user_id,
            u.unit_number,
            u.building_id,
            b.name as building_name,
            b.name_ar as building_name_ar,
            p.balance,
            p.status,
            p.status_ar,
            l.regular_rent_amount,
            l.promotional_period_months,
            l.lease_start_date,
            l.payment_type
          FROM leases l
          JOIN renters r ON l.renter_id = r.id
          JOIN units u ON l.unit_id = u.id
          JOIN buildings b ON u.building_id = b.id
          JOIN payments p ON p.id = $1
          WHERE l.id = $2
        `;
        const renterInfoResult = await DatabaseService.query(renterInfoQuery, [
          advancePayment.id,
          leaseId,
        ]);

        if (renterInfoResult.rows.length > 0) {
          const renterInfo = renterInfoResult.rows[0];
          if (renterInfo.renter_phone) {
            // For advance payments, show the start month/year
            await WhatsAppService.sendPaymentReceiptMessage(
              renterInfo.renter_phone,
              renterInfo.renter_name,
              receipt.receipt_number,
              parseFloat(totalAmount.toString()),
              paymentMethod,
              paymentMethodAr,
              startMonth,
              startYear,
              collectorName,
              renterInfo.unit_number,
              renterInfo.building_name || '',
              renterInfo.building_name_ar || '',
              renterInfo.balance ? parseFloat(renterInfo.balance.toString()) : undefined,
              renterInfo.status,
              renterInfo.status_ar,
              `Advance payment for ${periodMonths} months / دفعة مقدمة لـ ${periodMonths} أشهر`
            );
          }

          // Emit socket event for advance payment recording
          emitSocketEvent('payment_recorded', {
            payment_id: advancePayment.id,
            lease_id: leaseId,
            collector_id: collectorId,
            collector_name: collectorName,
            amount: parseFloat(totalAmount.toString()),
            payment_method: paymentMethod,
            payment_method_ar: paymentMethodAr,
            month: startMonth,
            year: startYear,
            building_id: renterInfo.building_id,
            building_name: renterInfo.building_name,
            building_name_ar: renterInfo.building_name_ar,
            unit_number: renterInfo.unit_number,
            renter_name: renterInfo.renter_name,
            receipt_number: receipt.receipt_number,
            receipt_id: receipt.id,
            transaction_id: transactionResult.rows[0].id,
            paid_amount: parseFloat(advancePayment.paid_amount.toString()),
            status: advancePayment.status,
            status_ar: advancePayment.status_ar,
            is_advance_payment: true,
            advance_period_months: periodMonths,
            future_payments_count: futurePayments.length,
          });

          // Send FCM notifications for advance payment
          const formattedAmount = new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          }).format(parseFloat(totalAmount.toString()));

          // Notify admin
          await FCMService.sendNotificationToRole('admin', {
            type: 'payment_collected',
            title: 'Advance Payment Collected',
            title_ar: 'تم تحصيل دفعة مقدمة',
            body: `${formattedAmount} IQD advance payment for ${periodMonths} months from ${renterInfo.unit_number}`,
            body_ar: `تم تحصيل دفعة مقدمة ${formattedAmount} دينار لـ ${periodMonths} أشهر من ${renterInfo.unit_number}`,
            data: {
              payment_id: advancePayment.id,
              lease_id: leaseId,
              building_id: renterInfo.building_id,
              amount: totalAmount.toString(),
              is_advance: 'true',
              period_months: periodMonths.toString(),
            },
          });

          // Notify building owners
          if (renterInfo.building_id) {
            await FCMService.sendNotificationToOwners(renterInfo.building_id, {
              type: 'payment_collected',
              title: 'Advance Payment Collected',
              title_ar: 'تم تحصيل دفعة مقدمة',
              body: `${formattedAmount} IQD advance payment for ${periodMonths} months from ${renterInfo.unit_number}`,
              body_ar: `دفعة مقدمة ${formattedAmount} دينار لـ ${periodMonths} أشهر من ${renterInfo.unit_number}`,
              data: {
                payment_id: advancePayment.id,
                lease_id: leaseId,
                building_id: renterInfo.building_id,
                amount: totalAmount.toString(),
                is_advance: 'true',
              },
            });
          }

          // Notify tenant if they have a user account
          if (renterInfo.renter_user_id) {
            try {
              // Advance payment: تم قبض (المبلغ المعني) للاشهر المعنية وسيتم تطبيق (الايجار المحدد بالعقد) بدءاً من تاريخ ( الشهر الذي يلي اخر شهر من العقد الترويجي )
              const arabicMonths = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
              
              // Calculate when regular rent starts
              // If there's a promotional period, regular rent starts after promotional period ends
              // Otherwise, regular rent starts after the advance payment period ends
              let regularRentStartMonth = startMonth;
              let regularRentStartYear = startYear;
              
              // Get lease start date to calculate promotional period end
              const leaseStartDate = new Date(renterInfo.lease_start_date);
              const leaseStartMonth = leaseStartDate.getMonth() + 1;
              const leaseStartYear = leaseStartDate.getFullYear();
              
              if (renterInfo.payment_type === 'promotional' && renterInfo.promotional_period_months) {
                // If there's a promotional period, regular rent starts after promotional period ends
                let currentMonth = leaseStartMonth;
                let currentYear = leaseStartYear;
                for (let i = 0; i < renterInfo.promotional_period_months; i++) {
                  currentMonth++;
                  if (currentMonth > 12) {
                    currentMonth = 1;
                    currentYear++;
                  }
                }
                regularRentStartMonth = currentMonth;
                regularRentStartYear = currentYear;
              } else {
                // No promotional period, regular rent starts after advance payment period ends
                let currentMonth = startMonth;
                let currentYear = startYear;
                for (let i = 0; i < periodMonths; i++) {
                  currentMonth++;
                  if (currentMonth > 12) {
                    currentMonth = 1;
                    currentYear++;
                  }
                }
                regularRentStartMonth = currentMonth;
                regularRentStartYear = currentYear;
              }
              
              const regularRentStartMonthName = arabicMonths[regularRentStartMonth - 1];
              const regularRentStartDateFormatted = `${regularRentStartMonthName} ${regularRentStartYear}`;
              
              const formattedRegularRent = new Intl.NumberFormat('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              }).format(parseFloat(renterInfo.regular_rent_amount.toString()));
              
              const bodyAr = `تم قبض ${formattedAmount} دينار للأشهر ${periodMonths} وسيتم تطبيق الإيجار المحدد بالعقد (${formattedRegularRent} دينار) بدءاً من تاريخ ${regularRentStartDateFormatted}`;
              
              await FCMService.sendNotificationToUser(renterInfo.renter_user_id, {
                type: 'payment_collected',
                title: 'Advance Payment Collected',
                title_ar: 'تم قبض دفعة مقدمة',
                body: `Advance payment collected: ${formattedAmount} IQD for ${periodMonths} months from ${renterInfo.unit_number}`,
                body_ar: bodyAr,
                data: {
                  payment_id: advancePayment.id,
                  lease_id: leaseId,
                  building_id: renterInfo.building_id,
                  building_name: renterInfo.building_name_ar,
                  unit_number: renterInfo.unit_number,
                  collector_name: collectorName,
                  amount: totalAmount.toString(),
                  is_advance: 'true',
                  period_months: periodMonths.toString(),
                  regular_rent_amount: renterInfo.regular_rent_amount.toString(),
                  regular_rent_start_month: regularRentStartMonth.toString(),
                  regular_rent_start_year: regularRentStartYear.toString(),
                  regular_rent_start_date: regularRentStartDateFormatted,
                },
              });
            } catch (error) {
              console.error('Error sending tenant notification for advance payment:', error);
              // Don't fail the payment if tenant notification fails
            }
          }
        }
      } catch (error) {
        console.error('Error sending WhatsApp receipt message for advance payment:', error);
        // Don't fail the payment if WhatsApp fails
      }

      return {
        payment: advancePayment,
        receipt: receipt,
        transaction_id: transactionResult.rows[0].id,
        future_payments: futurePayments,
      };
    } catch (error: any) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Record promotional payments when a promotional lease is created
   * Creates payment records for all promotional months and marks them as paid
   */
  static async recordPromotionalPayments(
    leaseId: string,
    adminId: string | null,
    adminName: string
  ): Promise<{ payments: PaymentRecord[]; receipt: ReceiptRecord; transaction_ids: string[] }> {
    const paymentTableExists = await this.paymentTableExists();
    if (!paymentTableExists) {
      throw new Error('Payments table does not exist');
    }

    const client = await DatabaseService.getClient();
    try {
      await client.query('BEGIN');

      // Get lease information including promotional fields
      const leaseQuery = `
        SELECT 
          id,
          rent_amount,
          rent_type,
          rent_type_ar,
          payment_day,
          status,
          payment_type,
          promotional_rent_amount,
          promotional_period_months,
          regular_rent_amount,
          services_fee,
          lease_start_date
        FROM leases
        WHERE id = $1 AND status = 'active'
      `;
      const leaseResult = await client.query<Lease>(leaseQuery, [leaseId]);
      if (leaseResult.rows.length === 0) {
        throw new Error('Active lease not found');
      }
      const lease = leaseResult.rows[0];

      // Validate promotional fields
      if (lease.payment_type !== 'promotional' || !lease.promotional_rent_amount || !lease.promotional_period_months) {
        throw new Error('Lease is not promotional or missing promotional fields');
      }

      const promotionalAmount = parseFloat(lease.promotional_rent_amount.toString());
      const servicesFee = lease.services_fee ? parseFloat(lease.services_fee.toString()) : 0;
      const totalPromotionalAmount = promotionalAmount + servicesFee;
      const promotionalMonths = lease.promotional_period_months;
      const leaseStartDate = new Date(lease.lease_start_date);
      const leaseStartMonth = leaseStartDate.getMonth() + 1;
      const leaseStartYear = leaseStartDate.getFullYear();

      // Create payment records for each promotional month
      const payments: PaymentRecord[] = [];
      const paymentDetails: Array<{ month: number; year: number; amount: number; period_start: Date; period_end: Date }> = [];
      let totalAmount = 0;

      for (let i = 0; i < promotionalMonths; i++) {
        let calcMonth = leaseStartMonth + i;
        let calcYear = leaseStartYear;
        
        while (calcMonth > 12) {
          calcMonth -= 12;
          calcYear += 1;
        }

        const { period_start, period_end, due_date } = this.calculatePeriodDates(lease, calcMonth, calcYear);

        const paymentQuery = `
          INSERT INTO payments (
            lease_id,
            amount,
            paid_amount,
            payment_type,
            payment_type_ar,
            payment_method,
            payment_method_ar,
            payment_date,
            due_date,
            period_start,
            period_end,
            collector_id,
            status,
            status_ar,
            notes,
            notes_ar
          )
          VALUES ($1::UUID, $2::DECIMAL(10,2), $3::DECIMAL(10,2), $4::VARCHAR, $5::VARCHAR, $6::VARCHAR, $7::VARCHAR, CURRENT_DATE, $8::DATE, $9::DATE, $10::DATE, $11::UUID, $12::VARCHAR, $13::VARCHAR, $14::TEXT, $15::TEXT)
          RETURNING 
            id,
            lease_id,
            amount,
            paid_amount,
            status,
            status_ar,
            period_start,
            period_end,
            due_date,
            payment_date
        `;

        const paymentResult = await client.query<PaymentRecord>(paymentQuery, [
          leaseId,
          totalPromotionalAmount,
          totalPromotionalAmount,
          'rent',
          'إيجار',
          'promotional',
          'ترويجي',
          due_date,
          period_start,
          period_end,
          adminId,
          'paid',
          'مدفوع (ترويجي)',
          `دفعة ترويجية - شهر ${calcMonth}/${calcYear}`,
          `دفعة ترويجية - شهر ${calcMonth}/${calcYear}`,
        ]);

        payments.push(paymentResult.rows[0]);
        paymentDetails.push({
          month: calcMonth,
          year: calcYear,
          amount: promotionalAmount,
          period_start,
          period_end,
        });
        totalAmount += totalPromotionalAmount;
      }

      // Generate receipt number
      const receiptNumber = await this.generateReceiptNumber();

      // Create unified receipt for all promotional payments
      const receiptData = {
        lease_id: leaseId,
        amount: totalAmount,
        rent_amount: promotionalAmount * promotionalMonths,
        services_fee: servicesFee * promotionalMonths,
        total_amount: totalAmount,
        payment_method: 'promotional',
        payment_method_ar: 'ترويجي',
        collector_id: adminId,
        collector_name: adminName,
        is_promotional: true,
        promotional_period_months: promotionalMonths,
        promotional_rent_amount: promotionalAmount,
        regular_rent_amount: parseFloat((lease.regular_rent_amount ?? lease.rent_amount).toString()),
        payment_details: paymentDetails,
        notes: `دفعة ترويجية لـ ${promotionalMonths} أشهر`,
        notes_ar: `دفعة ترويجية لـ ${promotionalMonths} أشهر`,
      };

      // Link receipt to the first payment (we'll create one unified receipt)
      const receiptQuery = `
        INSERT INTO receipts (
          payment_id,
          receipt_number,
          receipt_type,
          amount,
          collector_name,
          collector_name_ar,
          receipt_data
        )
        VALUES ($1::UUID, $2::VARCHAR, $3::VARCHAR, $4::DECIMAL(10,2), $5::VARCHAR, $6::VARCHAR, $7::JSONB)
        RETURNING 
          id,
          payment_id,
          receipt_number,
          amount,
          collector_name,
          collector_name_ar,
          issued_date,
          receipt_data
      `;

      const receiptResult = await client.query<ReceiptRecord>(receiptQuery, [
        payments[0].id,
        receiptNumber,
        'payment',
        totalAmount,
        adminName,
        adminName,
        JSON.stringify(receiptData),
      ]);

      const receipt = receiptResult.rows[0];

      // Create payment transactions for each month and trigger owner distribution
      const transactionIds: string[] = [];
      for (let i = 0; i < payments.length; i++) {
        const payment = payments[i];
        const detail = paymentDetails[i];

        // Create payment transaction (this enables owner share calculation)
        const transactionQuery = `
          INSERT INTO payment_transactions (
            payment_id,
            receipt_id,
            amount,
            transaction_date,
            payment_method,
            payment_method_ar,
            collector_name,
            collector_id,
            notes,
            notes_ar
          )
          VALUES ($1::UUID, $2::UUID, $3::DECIMAL, CURRENT_TIMESTAMP, $4::VARCHAR, $5::VARCHAR, $6::VARCHAR, $7::UUID, $8::TEXT, $9::TEXT)
          RETURNING id
        `;

        const transactionResult = await client.query<{ id: string }>(transactionQuery, [
          payment.id,
          receipt.id,
          detail.amount,
          'promotional',
          'ترويجي',
          adminName,
          adminId,
          `دفعة ترويجية - شهر ${detail.month}/${detail.year}`,
          `دفعة ترويجية - شهر ${detail.month}/${detail.year}`,
        ]);

        const transactionId = transactionResult.rows[0].id;
        transactionIds.push(transactionId);

        // Update payment receipt_number
        await client.query(
          `UPDATE payments SET receipt_number = $1 WHERE id = $2`,
          [receiptNumber, payment.id]
        );

        // Auto-settle owner advances if they exist (this is the loan settlement part)
        if (adminId) {
          try {
            await this.autoSettleOwnerAdvances(
              leaseId,
              detail.amount,
              transactionId,
              adminId
            );
          } catch (error) {
            console.error('Error auto-settling owner advances for promotional payment:', error);
            // Don't fail the payment if advance settlement fails
          }
        }
      }

      await client.query('COMMIT');

      // Get renter and building info for notifications
      const renterInfoQuery = `
        SELECT 
          r.name as renter_name,
          r.phone as renter_phone,
          r.user_id as renter_user_id,
          u.unit_number,
          u.building_id,
          b.name as building_name,
          b.name_ar as building_name_ar
        FROM leases l
        JOIN renters r ON l.renter_id = r.id
        JOIN units u ON l.unit_id = u.id
        JOIN buildings b ON u.building_id = b.id
        WHERE l.id = $1
      `;
      const renterInfoResult = await DatabaseService.query(renterInfoQuery, [leaseId]);
      const renterInfo = renterInfoResult.rows[0];

      // Format amounts
      const formattedAmount = new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(totalAmount);

      const formattedPromotionalAmount = new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(promotionalAmount);

      const regularRentAmount = lease.regular_rent_amount ?? lease.rent_amount;
      const formattedRegularAmount = new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(parseFloat(regularRentAmount.toString()));

      // Calculate when regular rent starts (after promotional period)
      const arabicMonths = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
      let regularRentStartMonth = leaseStartMonth;
      let regularRentStartYear = leaseStartYear;
      for (let i = 0; i < promotionalMonths; i++) {
        regularRentStartMonth++;
        if (regularRentStartMonth > 12) {
          regularRentStartMonth = 1;
          regularRentStartYear++;
        }
      }
      const regularRentStartMonthName = arabicMonths[regularRentStartMonth - 1];
      const regularRentStartDateFormatted = `${regularRentStartMonthName} ${regularRentStartYear}`;

      // Send notifications (non-blocking)
      try {
        // Notify admin
        await FCMService.sendNotificationToRole('admin', {
          type: 'promotional_lease_created',
          title: 'Promotional Lease Created',
          title_ar: 'تم إنشاء عقد ترويجي',
          body: `Promotional lease created - ${promotionalMonths} months paid (${formattedAmount} IQD)`,
          body_ar: `تم إنشاء عقد ترويجي - ${promotionalMonths} أشهر مدفوعة مسبقاً (${formattedAmount} دينار)`,
          data: {
            lease_id: leaseId,
            building_id: renterInfo.building_id,
            amount: totalAmount.toString(),
            promotional_months: promotionalMonths.toString(),
          },
        });

        // Notify building owners
        if (renterInfo.building_id) {
          await FCMService.sendNotificationToOwners(renterInfo.building_id, {
            type: 'promotional_payment_collected',
            title: 'Promotional Payment Collected',
            title_ar: 'تم تحصيل إيجار ترويجي',
            body: `${formattedAmount} IQD promotional payment for ${promotionalMonths} months from ${renterInfo.unit_number}`,
            body_ar: `تم تحصيل إيجار ترويجي ${formattedAmount} دينار لـ ${promotionalMonths} أشهر من ${renterInfo.unit_number}`,
            data: {
              lease_id: leaseId,
              building_id: renterInfo.building_id,
              amount: totalAmount.toString(),
              promotional_months: promotionalMonths.toString(),
            },
          });
        }

        // Notify tenant if they have a user account
        if (renterInfo.renter_user_id) {
          // Use the notification phrase pattern: تم قبض (المبلغ المعني) للاشهر المعنية وسيتم تطبيق (الايجار المحدد بالعقد) بدءاً من تاريخ ( الشهر الذي يلي اخر شهر من العقد الترويجي )
          const regularRentAmount = lease.regular_rent_amount ?? lease.rent_amount;
          const formattedRegularAmount = new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          }).format(parseFloat(regularRentAmount.toString()));
          const bodyAr = `تم قبض ${formattedAmount} دينار للأشهر ${promotionalMonths} (مبلغ ترويجي: ${formattedPromotionalAmount} دينار/شهر) وسيتم تطبيق الإيجار المحدد بالعقد (${formattedRegularAmount} دينار) بدءاً من تاريخ ${regularRentStartDateFormatted}`;
          
          await FCMService.sendNotificationToUser(renterInfo.renter_user_id, {
            type: 'promotional_payment_collected',
            title: 'Promotional Payment Collected',
            title_ar: 'تم قبض دفعة ترويجية',
            body: `Promotional payment collected: ${formattedAmount} IQD for ${promotionalMonths} months from ${renterInfo.unit_number}`,
            body_ar: bodyAr,
            data: {
              lease_id: leaseId,
              building_id: renterInfo.building_id,
              building_name: renterInfo.building_name_ar,
              unit_number: renterInfo.unit_number,
              collector_name: adminName,
              amount: totalAmount.toString(),
              is_promotional: 'true',
              promotional_months: promotionalMonths.toString(),
              promotional_amount: promotionalAmount.toString(),
              regular_rent_amount: (lease.regular_rent_amount ?? lease.rent_amount).toString(),
              regular_rent_start_month: regularRentStartMonth.toString(),
              regular_rent_start_year: regularRentStartYear.toString(),
              regular_rent_start_date: regularRentStartDateFormatted,
            },
          });
        }

        // Send WhatsApp receipt message if renter has phone
        if (renterInfo.renter_phone) {
          await WhatsAppService.sendPaymentReceiptMessage(
            renterInfo.renter_phone,
            renterInfo.renter_name,
            receipt.receipt_number,
            totalAmount,
            'promotional',
            'ترويجي',
            leaseStartMonth,
            leaseStartYear,
            adminName,
            renterInfo.unit_number,
            renterInfo.building_name || '',
            renterInfo.building_name_ar || '',
            undefined,
            'paid',
            'مدفوع (ترويجي)',
            `دفعة ترويجية لـ ${promotionalMonths} أشهر - مبلغ ترويجي: ${formattedPromotionalAmount} دينار/شهر`
          );
        }

        // Emit socket event
        emitSocketEvent('promotional_payments_recorded', {
          lease_id: leaseId,
          admin_id: adminId,
          admin_name: adminName,
          total_amount: totalAmount,
          promotional_months: promotionalMonths,
          building_id: renterInfo.building_id,
          building_name: renterInfo.building_name_ar,
          unit_number: renterInfo.unit_number,
          renter_name: renterInfo.renter_name,
          receipt_number: receipt.receipt_number,
          receipt_id: receipt.id,
          transaction_ids: transactionIds,
        });
      } catch (error) {
        console.error('Error sending notifications for promotional payments:', error);
        // Don't fail the payment if notifications fail
      }

      return {
        payments,
        receipt,
        transaction_ids: transactionIds,
      };
    } catch (error: any) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Record an insurance payment collection (one-time payment)
   */
  static async recordInsurancePayment(
    leaseId: string,
    amount: number,
    paymentMethod: 'cash' | 'bank_transfer' | 'check',
    collectorId: string | null,
    collectorName: string,
    notes?: string
  ): Promise<{ payment: PaymentRecord; receipt: ReceiptRecord; transaction_id: string }> {
    const paymentTableExists = await this.paymentTableExists();
    if (!paymentTableExists) {
      throw new Error('Payments table does not exist');
    }

    const client = await DatabaseService.getClient();
    try {
      await client.query('BEGIN');

      // Get lease information
      const leaseQuery = `
        SELECT 
          id,
          insurance_amount,
          status
        FROM leases
        WHERE id = $1 AND status = 'active'
      `;
      const leaseResult = await client.query<Lease>(leaseQuery, [leaseId]);
      if (leaseResult.rows.length === 0) {
        throw new Error('Active lease not found');
      }
      const lease = leaseResult.rows[0];

      // Check if insurance payment already exists for this lease
      const existingPaymentQuery = `
        SELECT id, status, paid_amount
        FROM payments
        WHERE lease_id = $1 AND payment_type = 'insurance'
        LIMIT 1
      `;
      const existingResult = await client.query<PaymentRecord>(existingPaymentQuery, [leaseId]);
      
      if (existingResult.rows.length > 0) {
        const existingPayment = existingResult.rows[0];
        if (existingPayment.status === 'paid') {
          throw new Error('Insurance payment already recorded for this lease');
        }
        // If exists but not paid, update it
        const updateQuery = `
          UPDATE payments
          SET 
            paid_amount = $1::DECIMAL(10,2),
            payment_method = $2::VARCHAR,
            payment_method_ar = $3::VARCHAR,
            payment_date = CURRENT_DATE,
            collector_id = $4::UUID,
            status = 'paid',
            status_ar = 'مدفوع',
            notes = CASE WHEN $5::TEXT IS NOT NULL THEN $5::TEXT ELSE notes END,
            notes_ar = CASE WHEN $5::TEXT IS NOT NULL THEN $5::TEXT ELSE notes_ar END,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = $6::UUID
          RETURNING 
            id,
            lease_id,
            amount,
            paid_amount,
            status,
            status_ar,
            payment_date
        `;

        const paymentMethodAr =
          paymentMethod === 'cash'
            ? 'نقدي'
            : paymentMethod === 'bank_transfer'
            ? 'تحويل بنكي'
            : 'شيك';

        const updateResult = await client.query<PaymentRecord>(updateQuery, [
          amount,
          paymentMethod,
          paymentMethodAr,
          collectorId,
          notes,
          existingPayment.id,
        ]);

        const updatedPayment = updateResult.rows[0];

        // Generate receipt number
        const receiptNumber = await this.generateReceiptNumber();

        // Create receipt
        const receiptQuery = `
          INSERT INTO receipts (
            payment_id,
            receipt_number,
            receipt_type,
            amount,
            collector_name,
            collector_name_ar,
            receipt_data
          )
          VALUES ($1::UUID, $2::VARCHAR, $3::VARCHAR, $4::DECIMAL(10,2), $5::VARCHAR, $6::VARCHAR, $7::JSONB)
          RETURNING 
            id,
            payment_id,
            receipt_number,
            amount,
            collector_name,
            collector_name_ar,
            issued_date,
            receipt_data
        `;

        const receiptData = {
          lease_id: leaseId,
          amount: amount,
          payment_method: paymentMethod,
          payment_method_ar: paymentMethodAr,
          collector_id: collectorId,
          collector_name: collectorName,
          payment_type: 'insurance',
          payment_type_ar: 'تأمين',
          notes: notes || null,
        };

        const receiptResult = await client.query<ReceiptRecord>(receiptQuery, [
          updatedPayment.id,
          receiptNumber,
          'payment',
          amount,
          collectorName,
          collectorName,
          JSON.stringify(receiptData),
        ]);

        const receipt = receiptResult.rows[0];

        // Create payment transaction
        const transactionQuery = `
          INSERT INTO payment_transactions (
            payment_id,
            receipt_id,
            amount,
            transaction_date,
            payment_method,
            payment_method_ar,
            collector_name,
            collector_id,
            notes,
            notes_ar
          )
          VALUES ($1::UUID, $2::UUID, $3::DECIMAL, CURRENT_TIMESTAMP, $4::VARCHAR, $5::VARCHAR, $6::VARCHAR, $7::UUID, $8::TEXT, $9::TEXT)
          RETURNING id
        `;

        const transactionResult = await client.query<{ id: string }>(transactionQuery, [
          updatedPayment.id,
          receipt.id,
          amount,
          paymentMethod,
          paymentMethodAr,
          collectorName,
          collectorId,
          notes || null,
          notes || null,
        ]);

        // Update payment receipt_number
        await client.query(
          `UPDATE payments SET receipt_number = $1 WHERE id = $2`,
          [receiptNumber, updatedPayment.id]
        );

        await client.query('COMMIT');

        // Sync insurance payment status (non-blocking)
        try {
          await InsuranceService.syncInsuranceFromLease(leaseId);
        } catch (error) {
          console.error('Error syncing insurance after insurance payment:', error);
          // Don't fail payment if insurance sync fails
        }

        // Send FCM notifications to building owners (non-blocking)
        try {
          const buildingInfoQuery = `
            SELECT 
              u.building_id,
              u.unit_number,
              b.name_ar as building_name_ar,
              r.user_id as renter_user_id
            FROM leases l
            JOIN units u ON l.unit_id = u.id
            JOIN buildings b ON u.building_id = b.id
            JOIN renters r ON l.renter_id = r.id
            WHERE l.id = $1
          `;
          const buildingInfoResult = await DatabaseService.query(buildingInfoQuery, [leaseId]);
          
          if (buildingInfoResult.rows.length > 0) {
            const buildingInfo = buildingInfoResult.rows[0];
            const formattedAmount = new Intl.NumberFormat('en-US', {
              minimumFractionDigits: 0,
              maximumFractionDigits: 0,
            }).format(parseFloat(amount.toString()));

            await FCMService.sendNotificationToOwners(buildingInfo.building_id, {
              type: 'insurance_collected',
              title: 'Insurance Collected',
              title_ar: 'تحصيل تأمين',
              body: `${collectorName} - ${buildingInfo.building_name_ar} - ${buildingInfo.unit_number}: ${formattedAmount} IQD`,
              body_ar: `${collectorName} - ${buildingInfo.building_name_ar} - ${buildingInfo.unit_number}: ${formattedAmount} دينار`,
              data: {
                payment_id: updatedPayment.id,
                lease_id: leaseId,
                building_id: buildingInfo.building_id,
                building_name: buildingInfo.building_name_ar,
                unit_number: buildingInfo.unit_number,
                collector_name: collectorName,
                amount: amount.toString(),
              },
            });

            // Notify tenant if they have a user account
            if (buildingInfo.renter_user_id) {
              try {
                // Insurance: تم قبض التأمين بقيمة (القيمة المدفوعة)
                const bodyAr = `تم قبض التأمين بقيمة ${formattedAmount} دينار`;
                
                await FCMService.sendNotificationToUser(buildingInfo.renter_user_id, {
                  type: 'insurance_collected',
                  title: 'Insurance Collected',
                  title_ar: 'تم قبض التأمين',
                  body: `${collectorName} collected insurance: ${formattedAmount} IQD for ${buildingInfo.unit_number}`,
                  body_ar: bodyAr,
                  data: {
                    payment_id: updatedPayment.id,
                    lease_id: leaseId,
                    building_id: buildingInfo.building_id,
                    building_name: buildingInfo.building_name_ar,
                    unit_number: buildingInfo.unit_number,
                    collector_name: collectorName,
                    amount: amount.toString(),
                  },
                });
              } catch (error) {
                console.error('Error sending tenant notification for insurance collection:', error);
                // Don't fail the payment if tenant notification fails
              }
            }
          }
        } catch (error) {
          console.error('Error sending FCM notification for insurance collection:', error);
          // Don't fail payment if notification fails
        }

        return {
          payment: updatedPayment,
          receipt: receipt,
          transaction_id: transactionResult.rows[0].id,
        };
      }

      // Create new insurance payment record
      const paymentMethodAr =
        paymentMethod === 'cash'
          ? 'نقدي'
          : paymentMethod === 'bank_transfer'
          ? 'تحويل بنكي'
          : 'شيك';

      const today = new Date();
      const paymentQuery = `
        INSERT INTO payments (
          lease_id,
          amount,
          paid_amount,
          payment_type,
          payment_type_ar,
          payment_method,
          payment_method_ar,
          payment_date,
          due_date,
          period_start,
          period_end,
          collector_id,
          status,
          status_ar,
          notes,
          notes_ar
        )
        VALUES ($1::UUID, $2::DECIMAL(10,2), $3::DECIMAL(10,2), $4::VARCHAR, $5::VARCHAR, $6::VARCHAR, $7::VARCHAR, CURRENT_DATE, CURRENT_DATE, CURRENT_DATE, CURRENT_DATE, $8::UUID, $9::VARCHAR, $10::VARCHAR, $11::TEXT, $12::TEXT)
        RETURNING 
          id,
          lease_id,
          amount,
          paid_amount,
          status,
          status_ar,
          payment_date
      `;

      const paymentResult = await client.query<PaymentRecord>(paymentQuery, [
        leaseId,
        amount,
        amount,
        'insurance',
        'تأمين',
        paymentMethod,
        paymentMethodAr,
        collectorId,
        'paid',
        'مدفوع',
        notes || null,
        notes || null,
      ]);

      const payment = paymentResult.rows[0];

      // Generate receipt number
      const receiptNumber = await this.generateReceiptNumber();

      // Create receipt
      const receiptQuery = `
        INSERT INTO receipts (
          payment_id,
          receipt_number,
          receipt_type,
          amount,
          collector_name,
          collector_name_ar,
          receipt_data
        )
        VALUES ($1::UUID, $2::VARCHAR, $3::VARCHAR, $4::DECIMAL(10,2), $5::VARCHAR, $6::VARCHAR, $7::JSONB)
        RETURNING 
          id,
          payment_id,
          receipt_number,
          amount,
          collector_name,
          collector_name_ar,
          issued_date,
          receipt_data
      `;

      const receiptData = {
        lease_id: leaseId,
        amount: amount,
        payment_method: paymentMethod,
        payment_method_ar: paymentMethodAr,
        collector_id: collectorId,
        collector_name: collectorName,
        payment_type: 'insurance',
        payment_type_ar: 'تأمين',
        notes: notes || null,
      };

      const receiptResult = await client.query<ReceiptRecord>(receiptQuery, [
        payment.id,
        receiptNumber,
        'payment',
        amount,
        collectorName,
        collectorName,
        JSON.stringify(receiptData),
      ]);

      const receipt = receiptResult.rows[0];

      // Create payment transaction
      const transactionQuery = `
        INSERT INTO payment_transactions (
          payment_id,
          receipt_id,
          amount,
          transaction_date,
          payment_method,
          payment_method_ar,
          collector_name,
          collector_id,
          notes,
          notes_ar
        )
        VALUES ($1::UUID, $2::UUID, $3::DECIMAL, CURRENT_TIMESTAMP, $4::VARCHAR, $5::VARCHAR, $6::VARCHAR, $7::UUID, $8::TEXT, $9::TEXT)
        RETURNING id
      `;

      const transactionResult = await client.query<{ id: string }>(transactionQuery, [
        payment.id,
        receipt.id,
        amount,
        paymentMethod,
        paymentMethodAr,
        collectorName,
        collectorId,
        notes || null,
        notes || null,
      ]);

      // Update payment receipt_number
      await client.query(
        `UPDATE payments SET receipt_number = $1 WHERE id = $2`,
        [receiptNumber, payment.id]
      );

      await client.query('COMMIT');

      // Sync insurance payment status (non-blocking)
      try {
        await InsuranceService.syncInsuranceFromLease(leaseId);
      } catch (error) {
        console.error('Error syncing insurance after insurance payment creation:', error);
        // Don't fail payment if insurance sync fails
      }

      // Send FCM notifications to building owners (non-blocking)
      try {
        const buildingInfoQuery = `
          SELECT 
            u.building_id,
            u.unit_number,
            b.name_ar as building_name_ar,
            r.name as renter_name,
            r.user_id as renter_user_id
          FROM leases l
          JOIN units u ON l.unit_id = u.id
          JOIN buildings b ON u.building_id = b.id
          LEFT JOIN renters r ON l.renter_id = r.id
          WHERE l.id = $1
        `;
        const buildingInfoResult = await DatabaseService.query(buildingInfoQuery, [leaseId]);
        
        if (buildingInfoResult.rows.length > 0) {
          const buildingInfo = buildingInfoResult.rows[0];
          const formattedAmount = new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          }).format(parseFloat(amount.toString()));

          await FCMService.sendNotificationToOwners(buildingInfo.building_id, {
            type: 'insurance_collected',
            title: 'Insurance Collected',
            title_ar: 'تحصيل تأمين',
            body: `${collectorName} - ${buildingInfo.building_name_ar} - ${buildingInfo.unit_number}: ${formattedAmount} IQD`,
            body_ar: `${collectorName} - ${buildingInfo.building_name_ar} - ${buildingInfo.unit_number}: ${formattedAmount} دينار`,
            data: {
              payment_id: payment.id,
              lease_id: leaseId,
              building_id: buildingInfo.building_id,
              building_name: buildingInfo.building_name_ar,
              unit_number: buildingInfo.unit_number,
              collector_name: collectorName,
              renter_name: buildingInfo.renter_name,
              amount: amount.toString(),
            },
          });

          // Notify tenant if they have a user account
          if (buildingInfo.renter_user_id) {
            try {
              // Insurance: تم قبض التأمين بقيمة (القيمة المدفوعة)
              const bodyAr = `تم قبض التأمين بقيمة ${formattedAmount} دينار`;
              
              await FCMService.sendNotificationToUser(buildingInfo.renter_user_id, {
                type: 'insurance_collected',
                title: 'Insurance Collected',
                title_ar: 'تم قبض التأمين',
                body: `${collectorName} collected insurance: ${formattedAmount} IQD for ${buildingInfo.unit_number}`,
                body_ar: bodyAr,
                data: {
                  payment_id: payment.id,
                  lease_id: leaseId,
                  building_id: buildingInfo.building_id,
                  building_name: buildingInfo.building_name_ar,
                  unit_number: buildingInfo.unit_number,
                  collector_name: collectorName,
                  amount: amount.toString(),
                },
              });
            } catch (error) {
              console.error('Error sending tenant notification for insurance collection:', error);
              // Don't fail the payment if tenant notification fails
            }
          }
        }
      } catch (error) {
        console.error('Error sending FCM notification for insurance collection:', error);
        // Don't fail payment if notification fails
      }

      return {
        payment: payment,
        receipt: receipt,
        transaction_id: transactionResult.rows[0].id,
      };
    } catch (error: any) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Check if a period is covered by an advance payment
   */
  static async isPeriodCoveredByAdvance(
    leaseId: string,
    month: number,
    year: number,
    client?: any
  ): Promise<{ covered: boolean; advance_payment?: PaymentRecord }> {
    const paymentTableExists = await this.paymentTableExists();
    if (!paymentTableExists) {
      return { covered: false };
    }

    // First check if there's a payment record for this exact period that's linked to advance payment
    const periodQuery = `
      SELECT 
        p.id,
        p.lease_id,
        p.amount,
        p.paid_amount,
        p.status,
        p.status_ar,
        p.period_start,
        p.period_end,
        p.due_date,
        p.payment_date,
        p.is_advance_payment,
        p.advance_period_months,
        p.advance_start_month,
        p.advance_start_year,
        p.advance_payment_id
      FROM payments p
      WHERE p.lease_id = $1::UUID
        AND EXTRACT(MONTH FROM p.period_start)::INTEGER = $2::INTEGER
        AND EXTRACT(YEAR FROM p.period_start)::INTEGER = $3::INTEGER
        AND (p.advance_payment_id IS NOT NULL OR p.is_advance_payment = TRUE)
        AND p.status = 'paid'
      ORDER BY p.created_at DESC
      LIMIT 1
    `;

    const periodResult = client
      ? await client.query(periodQuery, [leaseId, month, year])
      : await DatabaseService.query(periodQuery, [leaseId, month, year]);

    if (periodResult.rows.length > 0) {
      // If this is a linked payment, get the original advance payment
      const payment = periodResult.rows[0] as PaymentRecord;
      if (payment.advance_payment_id) {
        const advanceQuery = `
          SELECT 
            id,
            lease_id,
            amount,
            paid_amount,
            status,
            status_ar,
            period_start,
            period_end,
            due_date,
            payment_date,
            is_advance_payment,
            advance_period_months,
            advance_start_month,
            advance_start_year,
            advance_payment_id
          FROM payments
          WHERE id = $1::UUID
        `;
        const advanceResult = client
          ? await client.query(advanceQuery, [payment.advance_payment_id])
          : await DatabaseService.query(advanceQuery, [payment.advance_payment_id]);
        
        if (advanceResult.rows.length > 0) {
          return { covered: true, advance_payment: advanceResult.rows[0] as PaymentRecord };
        }
      } else {
        return { covered: true, advance_payment: payment };
      }
    }

    // Check if there's an advance payment that covers this period
    const advanceCoverageQuery = `
      SELECT 
        id,
        lease_id,
        amount,
        paid_amount,
        status,
        status_ar,
        period_start,
        period_end,
        due_date,
        payment_date,
        is_advance_payment,
        advance_period_months,
        advance_start_month,
        advance_start_year,
        advance_payment_id
      FROM payments
      WHERE lease_id = $1::UUID
        AND is_advance_payment = TRUE
        AND advance_start_month IS NOT NULL
        AND advance_start_year IS NOT NULL
        AND advance_period_months IS NOT NULL
      ORDER BY created_at DESC
    `;

    const advanceResult = client
      ? await client.query(advanceCoverageQuery, [leaseId])
      : await DatabaseService.query(advanceCoverageQuery, [leaseId]);

    // Check if any advance payment covers this month/year
    for (const advancePayment of advanceResult.rows as PaymentRecord[]) {
      if (!advancePayment.advance_start_month || !advancePayment.advance_start_year || !advancePayment.advance_period_months) {
        continue;
      }

      let currentMonth = advancePayment.advance_start_month;
      let currentYear = advancePayment.advance_start_year;
      
      for (let i = 0; i < advancePayment.advance_period_months; i++) {
        if (currentMonth === month && currentYear === year) {
          return { covered: true, advance_payment: advancePayment };
        }
        
        currentMonth++;
        if (currentMonth > 12) {
          currentMonth = 1;
          currentYear++;
        }
      }
    }

    return { covered: false };
  }

  /**
   * Get receipts for a lease
   */
  static async getReceiptsByLeaseId(leaseId: string): Promise<ReceiptRecord[]> {
    const paymentTableExists = await this.paymentTableExists();
    if (!paymentTableExists) {
      return [];
    }

    const receiptsTableExists = await DatabaseService.query<{ exists: boolean }>(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'receipts'
      ) as exists
    `);

    if (!receiptsTableExists.rows[0]?.exists) {
      return [];
    }

    const query = `
      SELECT r.*,
        l.unit_id,
        rt.name as renter_name,
        u.unit_number,
        b.name_ar as building_name_ar
      FROM receipts r
      INNER JOIN payments p ON p.id = r.payment_id
      INNER JOIN leases l ON l.id = p.lease_id
      LEFT JOIN renters rt ON rt.id = l.renter_id
      LEFT JOIN units u ON u.id = l.unit_id
      LEFT JOIN buildings b ON b.id = u.building_id
      WHERE p.lease_id = $1
      ORDER BY r.issued_date DESC
    `;

    const result = await DatabaseService.query<any>(query, [leaseId]);
    return result.rows.map((row: any) => {
      const { unit_id, renter_name, unit_number, building_name_ar, ...receiptRow } = row;
      return {
        ...receiptRow,
        unit: {
          unit_number: unit_number ?? '',
          building_name_ar: building_name_ar ?? '',
          renter: { name: renter_name ?? '' },
        },
      };
    });
  }

  /**
   * Record a pro-rata move-in payment (auto-collected at lease creation)
   */
  static async recordProrataPayment(
    leaseId: string,
    amount: number,
    paymentMethod: 'cash' | 'bank_transfer' | 'check',
    adminId: string,
    adminName: string,
    month: number,
    year: number,
    prorataDays: number,
    notes?: string
  ): Promise<{ payment: PaymentRecord; receipt: ReceiptRecord; transaction_id: string }> {
    const paymentTableExists = await this.paymentTableExists();
    if (!paymentTableExists) {
      throw new Error('Payments table does not exist');
    }

    const client = await DatabaseService.getClient();
    try {
      await client.query('BEGIN');

      // Get lease information
      const leaseQuery = `
        SELECT 
          id,
          rent_amount,
          rent_type,
          rent_type_ar,
          payment_day,
          status,
          services_fee,
          actual_move_in_date,
          lease_start_date
        FROM leases
        WHERE id = $1 AND status = 'active'
      `;
      const leaseResult = await client.query<Lease>(leaseQuery, [leaseId]);
      if (leaseResult.rows.length === 0) {
        throw new Error('Active lease not found');
      }
      const lease = leaseResult.rows[0];

      // Calculate payment method Arabic translation
      const paymentMethodAr =
        paymentMethod === 'cash'
          ? 'نقدي'
          : paymentMethod === 'bank_transfer'
          ? 'تحويل بنكي'
          : 'شيك';

      // Calendar month in UTC so pg/JSON ISO dates stay YYYY-MM-01 (local Date() shifts UTC-8h+ and breaks frontend filters that use split('T')[0]).
      const periodStart = new Date(Date.UTC(year, month - 1, 1));
      const periodEnd = new Date(Date.UTC(year, month, 0));
      const dueDate = new Date(periodStart);
      dueDate.setUTCDate(dueDate.getUTCDate() + 5);

      // Create pro-rata payment record
      const paymentQuery = `
        INSERT INTO payments (
          lease_id,
          amount,
          paid_amount,
          payment_type,
          payment_type_ar,
          payment_method,
          payment_method_ar,
          payment_date,
          due_date,
          period_start,
          period_end,
          collector_id,
          status,
          status_ar,
          notes,
          notes_ar
        )
        VALUES ($1::UUID, $2::DECIMAL(10,2), $3::DECIMAL(10,2), $4::VARCHAR, $5::VARCHAR, $6::VARCHAR, $7::VARCHAR, CURRENT_DATE, $8::DATE, $9::DATE, $10::DATE, $11::UUID, $12::VARCHAR, $13::VARCHAR, $14::TEXT, $15::TEXT)
        RETURNING 
          id,
          lease_id,
          amount,
          paid_amount,
          status,
          status_ar,
          period_start,
          period_end,
          due_date,
          payment_date
      `;

      const paymentResult = await client.query<PaymentRecord>(paymentQuery, [
        leaseId,
        amount,
        amount, // paid_amount equals amount (auto-paid)
        'prorata',
        'دخول مبكر',
        paymentMethod,
        paymentMethodAr,
        dueDate,
        periodStart,
        periodEnd,
        adminId,
        'paid',
        'مدفوع',
        notes || null,
        notes || null,
      ]);

      const payment = paymentResult.rows[0];

      // Also create/update the regular rent payment for this month and mark it as fully paid
      // This ensures the month shows as fully paid in collector view
      const rentCalculation = this.calculateRentAmountForPeriod(lease, month, year);
      
      // Calculate expected total amount for this period (rent + services_fee)
      const servicesFee = lease.services_fee ? parseFloat(lease.services_fee.toString()) : 0;
      const expectedTotalAmount = rentCalculation.amount + servicesFee;
      
      // Check if rent payment already exists for this period
      const existingRentPaymentQuery = `
        SELECT id, amount, paid_amount
        FROM payments
        WHERE lease_id = $1
          AND EXTRACT(MONTH FROM period_start) = $2
          AND EXTRACT(YEAR FROM period_start) = $3
          AND (payment_type IS NULL OR payment_type = 'rent')
        LIMIT 1
      `;
      const existingRentResult = await client.query(existingRentPaymentQuery, [leaseId, month, year]);

      if (existingRentResult.rows.length > 0) {
        // Update existing rent payment - ensure amount includes services_fee, then mark as fully paid
        // The pro-rata amount is separate, but we need to ensure the rent payment's amount is correct
        const currentPaymentAmount = parseFloat(existingRentResult.rows[0].amount.toString());
        const needsAmountUpdate = Math.abs(currentPaymentAmount - expectedTotalAmount) > 0.01;
        
        const updateRentPaymentQuery = `
          UPDATE payments
          SET 
            amount = CASE WHEN $7::BOOLEAN THEN $8::DECIMAL(10,2) ELSE amount END,
            paid_amount = $1::DECIMAL(10,2),
            payment_method = $2::VARCHAR,
            payment_method_ar = $3::VARCHAR,
            payment_date = CURRENT_DATE,
            collector_id = $4::UUID,
            status = 'paid',
            status_ar = 'مدفوع',
            notes = CASE WHEN $5::TEXT IS NOT NULL THEN $5::TEXT ELSE notes END,
            notes_ar = CASE WHEN $6::TEXT IS NOT NULL THEN $6::TEXT ELSE notes_ar END,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = $9::UUID
        `;

        await client.query(updateRentPaymentQuery, [
          amount, // paid_amount = pro-rata amount (fully paid for pro-rata portion)
          paymentMethod,
          paymentMethodAr,
          adminId,
          null, // No auto-generated notes
          null, // No auto-generated notes
          needsAmountUpdate,
          expectedTotalAmount,
          existingRentResult.rows[0].id,
        ]);
      } else {
        // Create new rent payment record for this month, marked as fully paid
        // Amount includes services_fee (expectedTotalAmount = rent + services_fee)
        // paid_amount can exceed amount when service fees are included
        const rentPaymentQuery = `
          INSERT INTO payments (
            lease_id,
            amount,
            paid_amount,
            payment_type,
            payment_type_ar,
            payment_method,
            payment_method_ar,
            payment_date,
            due_date,
            period_start,
            period_end,
            collector_id,
            status,
            status_ar,
            notes,
            notes_ar
          )
          VALUES ($1::UUID, $2::DECIMAL(10,2), $3::DECIMAL(10,2), $4::VARCHAR, $5::VARCHAR, $6::VARCHAR, $7::VARCHAR, CURRENT_DATE, $8::DATE, $9::DATE, $10::DATE, $11::UUID, $12::VARCHAR, $13::VARCHAR, $14::TEXT, $15::TEXT)
          RETURNING id
        `;

        await client.query(rentPaymentQuery, [
          leaseId,
          expectedTotalAmount, // amount = rent + services_fee (expected total for the period)
          amount, // paid_amount = pro-rata amount (what was actually paid)
          'rent',
          'إيجار',
          paymentMethod,
          paymentMethodAr,
          dueDate,
          periodStart,
          periodEnd,
          adminId,
          'paid',
          'مدفوع',
          null, // No auto-generated notes
          null, // No auto-generated notes
        ]);
      }

      // Generate receipt number
      const receiptNumber = await this.generateReceiptNumber();

      // Create receipt (reuse servicesFee already calculated above)
      const receiptData = {
        lease_id: leaseId,
        amount: amount,
        rent_amount: amount, // For prorata, the amount is the prorata rent amount
        services_fee: servicesFee, // Services fee for the period (full month's fee)
        total_amount: amount + servicesFee, // Total including services fee
        payment_method: paymentMethod,
        payment_method_ar: paymentMethodAr,
        collector_id: adminId,
        collector_name: adminName,
        payment_type: 'prorata',
        payment_type_ar: 'دخول مبكر',
        prorata_days: prorataDays,
        actual_move_in_date: isoDateOnlyForReceipt(lease.actual_move_in_date),
        lease_start_date: isoDateOnlyForReceipt(lease.lease_start_date),
        period_month: month,
        period_year: year,
        notes: notes || null,
      };

      const receiptQuery = `
        INSERT INTO receipts (
          payment_id,
          receipt_number,
          receipt_type,
          amount,
          collector_name,
          collector_name_ar,
          receipt_data
        )
        VALUES ($1::UUID, $2::VARCHAR, $3::VARCHAR, $4::DECIMAL(10,2), $5::VARCHAR, $6::VARCHAR, $7::JSONB)
        RETURNING 
          id,
          payment_id,
          receipt_number,
          amount,
          collector_name,
          collector_name_ar,
          issued_date,
          receipt_data
      `;

      const receiptResult = await client.query<ReceiptRecord>(receiptQuery, [
        payment.id,
        receiptNumber,
        'payment',
        amount,
        adminName,
        adminName,
        JSON.stringify(receiptData),
      ]);

      const receipt = receiptResult.rows[0];

      // Create payment transaction (this is what triggers owner distribution)
      const transactionQuery = `
        INSERT INTO payment_transactions (
          payment_id,
          receipt_id,
          amount,
          transaction_date,
          payment_method,
          payment_method_ar,
          collector_name,
          collector_id,
          notes,
          notes_ar
        )
        VALUES ($1::UUID, $2::UUID, $3::DECIMAL, CURRENT_TIMESTAMP, $4::VARCHAR, $5::VARCHAR, $6::VARCHAR, $7::UUID, $8::TEXT, $9::TEXT)
        RETURNING id
      `;

      const transactionResult = await client.query<{ id: string }>(transactionQuery, [
        payment.id,
        receipt.id,
        amount,
        paymentMethod,
        paymentMethodAr,
        adminName,
        adminId,
        notes || null,
        notes || null,
      ]);

      // Update payment receipt_number
      await client.query(
        `UPDATE payments SET receipt_number = $1 WHERE id = $2`,
        [receiptNumber, payment.id]
      );

      await client.query('COMMIT');

      // Auto-settle owner advances from this collection (same as regular rent)
      const transactionId = transactionResult.rows[0].id;
      try {
        await this.autoSettleOwnerAdvances(
          leaseId,
          amount,
          transactionId,
          adminId
        );
      } catch (error) {
        console.error('Error auto-settling advances for pro-rata payment:', error);
        // Don't fail the payment if advance settlement fails
      }

      // Send FCM notifications (non-blocking)
      try {
        const renterInfoQuery = `
          SELECT 
            r.name as renter_name,
            r.phone as renter_phone,
            r.user_id as renter_user_id,
            u.unit_number,
            u.building_id,
            b.name as building_name,
            b.name_ar as building_name_ar,
            l.lease_start_date,
            l.rent_amount
          FROM leases l
          JOIN renters r ON l.renter_id = r.id
          JOIN units u ON l.unit_id = u.id
          JOIN buildings b ON u.building_id = b.id
          WHERE l.id = $1
        `;
        const renterInfoResult = await DatabaseService.query(renterInfoQuery, [leaseId]);

        if (renterInfoResult.rows.length > 0) {
          const renterInfo = renterInfoResult.rows[0];
          const formattedAmount = new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          }).format(parseFloat(amount.toString()));

          // Notify building owners (admin doesn't need notification since they are the one collecting)
          if (renterInfo.building_id) {
            await FCMService.sendNotificationToOwners(renterInfo.building_id, {
              type: 'prorata_collected',
              title: 'Early Move-in Payment Collected',
              title_ar: 'تحصيل دخول مبكر',
              body: `Early move-in payment: ${renterInfo.unit_number} - ${formattedAmount} IQD (${prorataDays} days)`,
              body_ar: `تم تحصيل دخول مبكر للشقة ${renterInfo.unit_number} - ${formattedAmount} دينار (${prorataDays} يوم)`,
              data: {
                payment_id: payment.id,
                lease_id: leaseId,
                building_id: renterInfo.building_id,
                building_name: renterInfo.building_name_ar,
                unit_number: renterInfo.unit_number,
                collector_name: adminName,
                amount: amount.toString(),
                prorata_days: prorataDays.toString(),
                payment_type: 'prorata',
              },
            });
          }

          // Notify tenant if they have a user account
          if (renterInfo.renter_user_id) {
            try {
              // Pro-rata: تم قبض بما قيمته (القيمة المدفوعة) للمدة (المدة المحددة) لشهر (الشهر المعني) وسيتم تطبيق الايجار المتفق عليه بدءاً من تاريخ ( تاريخ بداية العقد )
              const arabicMonths = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
              const monthNameAr = arabicMonths[month - 1];
              
              // Format lease start date
              const leaseStartDate = new Date(renterInfo.lease_start_date);
              const leaseStartDay = leaseStartDate.getDate();
              const leaseStartMonth = arabicMonths[leaseStartDate.getMonth()];
              const leaseStartYear = leaseStartDate.getFullYear();
              const leaseStartDateFormatted = `${leaseStartDay} ${leaseStartMonth} ${leaseStartYear}`;
              
              const formattedRentAmount = new Intl.NumberFormat('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              }).format(parseFloat(renterInfo.rent_amount.toString()));
              
              const bodyAr = `تم قبض بما قيمته ${formattedAmount} دينار للمدة ${prorataDays} يوم لشهر ${monthNameAr} ${year} وسيتم تطبيق الإيجار المتفق عليه بدءاً من تاريخ ${leaseStartDateFormatted}`;
              
              await FCMService.sendNotificationToUser(renterInfo.renter_user_id, {
                type: 'prorata_collected',
                title: 'Early Move-in Payment Collected',
                title_ar: 'تم قبض دخول مبكر',
                body: `Early move-in payment collected: ${formattedAmount} IQD for ${renterInfo.unit_number} (${prorataDays} days)`,
                body_ar: bodyAr,
                data: {
                  payment_id: payment.id,
                  lease_id: leaseId,
                  building_id: renterInfo.building_id,
                  building_name: renterInfo.building_name_ar,
                  unit_number: renterInfo.unit_number,
                  collector_name: adminName,
                  amount: amount.toString(),
                  prorata_days: prorataDays.toString(),
                  payment_type: 'prorata',
                  month: month.toString(),
                  year: year.toString(),
                  month_name_ar: monthNameAr,
                  lease_start_date: renterInfo.lease_start_date,
                  rent_amount: renterInfo.rent_amount.toString(),
                },
              });
            } catch (error) {
              console.error('Error sending tenant notification for pro-rata payment:', error);
              // Don't fail the payment if tenant notification fails
            }
          }
        }
      } catch (error) {
        console.error('Error sending FCM notification for pro-rata payment:', error);
        // Don't fail the payment if notification fails
      }

      return {
        payment: payment,
        receipt: receipt,
        transaction_id: transactionResult.rows[0].id,
      };
    } catch (error: any) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Documentation-only receipt when early move-in days are waived (no collection).
   * Does not update rent rows or settle owner advances.
   */
  static async recordProrataWaiverReceipt(
    leaseId: string,
    prorataDays: number,
    wouldHaveBeenAmount: number,
    adminId: string,
    adminName: string,
    month: number,
    year: number
  ): Promise<{ payment: PaymentRecord; receipt: ReceiptRecord; transaction_id: string }> {
    const paymentTableExists = await this.paymentTableExists();
    if (!paymentTableExists) {
      throw new Error('Payments table does not exist');
    }

    const client = await DatabaseService.getClient();
    const paymentMethod: 'cash' = 'cash';
    const paymentMethodAr = 'نقدي';

    try {
      await client.query('BEGIN');

      const leaseQuery = `
        SELECT id, rent_amount, rent_type, rent_type_ar, payment_day, status, services_fee,
          actual_move_in_date, lease_start_date
        FROM leases
        WHERE id = $1 AND status = 'active'
      `;
      const leaseResult = await client.query<Lease>(leaseQuery, [leaseId]);
      if (leaseResult.rows.length === 0) {
        throw new Error('Active lease not found');
      }
      const lease = leaseResult.rows[0];
      const servicesFee = lease.services_fee ? parseFloat(lease.services_fee.toString()) : 0;
      const moveInIso = isoDateOnlyForReceipt(lease.actual_move_in_date);
      const leaseStartIso = isoDateOnlyForReceipt(lease.lease_start_date);
      const dateLineEn =
        moveInIso && leaseStartIso
          ? ` Move-in ${moveInIso}; official lease start ${leaseStartIso}.`
          : '';
      const dateLineAr =
        moveInIso && leaseStartIso
          ? ` تاريخ الدخول الفعلي ${moveInIso}؛ تاريخ بداية العقد ${leaseStartIso}.`
          : '';
      const notesEn = `No early move-in rent charged for ${prorataDays} day(s) before lease start (waived). Reference calculated amount: ${wouldHaveBeenAmount} IQD.${dateLineEn}`;
      const notesAr = `لم يُستوفَ أي مبلغ عن أجرة ${prorataDays} يوماً قبل بداية العقد (إعفاء). المبلغ المرجعي المحسوب: ${wouldHaveBeenAmount} د.ع${dateLineAr}`;

      const periodStart = new Date(Date.UTC(year, month - 1, 1));
      const periodEnd = new Date(Date.UTC(year, month, 0));
      const dueDate = new Date(periodStart);
      dueDate.setUTCDate(dueDate.getUTCDate() + 5);

      const paymentQuery = `
        INSERT INTO payments (
          lease_id,
          amount,
          paid_amount,
          payment_type,
          payment_type_ar,
          payment_method,
          payment_method_ar,
          payment_date,
          due_date,
          period_start,
          period_end,
          collector_id,
          status,
          status_ar,
          notes,
          notes_ar
        )
        VALUES ($1::UUID, $2::DECIMAL(10,2), $3::DECIMAL(10,2), $4::VARCHAR, $5::VARCHAR, $6::VARCHAR, $7::VARCHAR, CURRENT_DATE, $8::DATE, $9::DATE, $10::DATE, $11::UUID, $12::VARCHAR, $13::VARCHAR, $14::TEXT, $15::TEXT)
        RETURNING 
          id,
          lease_id,
          amount,
          paid_amount,
          status,
          status_ar,
          period_start,
          period_end,
          due_date,
          payment_date
      `;

      const paymentResult = await client.query<PaymentRecord>(paymentQuery, [
        leaseId,
        0,
        0,
        'prorata',
        'دخول مبكر',
        paymentMethod,
        paymentMethodAr,
        dueDate,
        periodStart,
        periodEnd,
        adminId,
        'paid',
        'مدفوع',
        notesEn,
        notesAr,
      ]);

      const payment = paymentResult.rows[0];
      const receiptNumber = await this.generateReceiptNumber();

      const receiptData = {
        lease_id: leaseId,
        amount: 0,
        rent_amount: 0,
        services_fee: servicesFee,
        total_amount: 0,
        payment_method: paymentMethod,
        payment_method_ar: paymentMethodAr,
        collector_id: adminId,
        collector_name: adminName,
        payment_type: 'prorata',
        payment_type_ar: 'دخول مبكر',
        prorata_days: prorataDays,
        prorata_waived: true,
        prorata_would_have_been_amount: wouldHaveBeenAmount,
        actual_move_in_date: moveInIso,
        lease_start_date: leaseStartIso,
        period_month: month,
        period_year: year,
        notes: notesEn,
        notes_ar: notesAr,
      };

      const receiptQuery = `
        INSERT INTO receipts (
          payment_id,
          receipt_number,
          receipt_type,
          amount,
          collector_name,
          collector_name_ar,
          receipt_data
        )
        VALUES ($1::UUID, $2::VARCHAR, $3::VARCHAR, $4::DECIMAL(10,2), $5::VARCHAR, $6::VARCHAR, $7::JSONB)
        RETURNING 
          id,
          payment_id,
          receipt_number,
          amount,
          collector_name,
          collector_name_ar,
          issued_date,
          receipt_data
      `;

      const receiptResult = await client.query<ReceiptRecord>(receiptQuery, [
        payment.id,
        receiptNumber,
        'payment',
        0,
        adminName,
        adminName,
        JSON.stringify(receiptData),
      ]);

      const receipt = receiptResult.rows[0];

      const transactionQuery = `
        INSERT INTO payment_transactions (
          payment_id,
          receipt_id,
          amount,
          transaction_date,
          payment_method,
          payment_method_ar,
          collector_name,
          collector_id,
          notes,
          notes_ar
        )
        VALUES ($1::UUID, $2::UUID, $3::DECIMAL, CURRENT_TIMESTAMP, $4::VARCHAR, $5::VARCHAR, $6::VARCHAR, $7::UUID, $8::TEXT, $9::TEXT)
        RETURNING id
      `;

      const transactionResult = await client.query<{ id: string }>(transactionQuery, [
        payment.id,
        receipt.id,
        0,
        paymentMethod,
        paymentMethodAr,
        adminName,
        adminId,
        notesEn,
        notesAr,
      ]);

      await client.query(`UPDATE payments SET receipt_number = $1 WHERE id = $2`, [receiptNumber, payment.id]);

      await client.query('COMMIT');

      try {
        const renterInfoQuery = `
          SELECT 
            r.name as renter_name,
            u.unit_number,
            u.building_id,
            b.name_ar as building_name_ar
          FROM leases l
          JOIN renters r ON l.renter_id = r.id
          JOIN units u ON l.unit_id = u.id
          JOIN buildings b ON u.building_id = b.id
          WHERE l.id = $1
        `;
        const renterInfoResult = await DatabaseService.query(renterInfoQuery, [leaseId]);
        if (renterInfoResult.rows.length > 0 && renterInfoResult.rows[0].building_id) {
          const ri = renterInfoResult.rows[0];
          const formattedRef = new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
          }).format(wouldHaveBeenAmount);
          await FCMService.sendNotificationToOwners(ri.building_id, {
            type: 'prorata_waived',
            title: 'Early move-in rent waived',
            title_ar: 'إعفاء أجرة الدخول المبكر',
            body: `Unit ${ri.unit_number}: no charge for ${prorataDays} early day(s). Reference amount ${formattedRef} IQD (not collected).`,
            body_ar: `الشقة ${ri.unit_number}: لم يُستوفَ مبلغ عن ${prorataDays} يوم دخول مبكر. المبلغ المرجعي ${formattedRef} د.ع (غير محصّل).`,
            data: {
              payment_id: payment.id,
              lease_id: leaseId,
              building_id: ri.building_id,
              building_name_ar: ri.building_name_ar,
              unit_number: ri.unit_number,
              prorata_days: prorataDays.toString(),
              would_have_been_amount: wouldHaveBeenAmount.toString(),
              payment_type: 'prorata_waiver',
            },
          });
        }
      } catch (e) {
        console.error('Error sending FCM for prorata waiver:', e);
      }

      return {
        payment,
        receipt,
        transaction_id: transactionResult.rows[0].id,
      };
    } catch (error: any) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get receipts for a renter (all leases)
   */
  static async getReceiptsByRenterId(renterId: string): Promise<ReceiptRecord[]> {
    const paymentTableExists = await this.paymentTableExists();
    if (!paymentTableExists) {
      return [];
    }

    const receiptsTableExists = await DatabaseService.query<{ exists: boolean }>(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'receipts'
      ) as exists
    `);

    if (!receiptsTableExists.rows[0]?.exists) {
      return [];
    }

    const query = `
      SELECT r.*
      FROM receipts r
      INNER JOIN payments p ON p.id = r.payment_id
      INNER JOIN leases l ON l.id = p.lease_id
      WHERE l.renter_id = $1::UUID
      ORDER BY r.issued_date DESC
    `;

    const result = await DatabaseService.query<ReceiptRecord>(query, [renterId]);
    
    // Parse receipt_data if it's a string (shouldn't happen with JSONB, but be safe)
    return result.rows.map(receipt => {
      if (receipt.receipt_data && typeof receipt.receipt_data === 'string') {
        try {
          receipt.receipt_data = JSON.parse(receipt.receipt_data);
        } catch (e) {
          console.error('Error parsing receipt_data:', e);
        }
      }
      return receipt;
    });
  }
}

