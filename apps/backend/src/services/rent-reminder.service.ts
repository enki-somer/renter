import { DatabaseService } from './database.service';
import { FCMService, NotificationPayload } from './fcm.service';
import { PaymentService, PaymentRecord } from './payment.service';
import { Lease } from '../types';

interface PaymentWithTenant {
  id: string;
  due_date: Date;
  amount: number;
  paid_amount: number;
  balance: number;
  status: string;
  user_id: string;
  renter_name: string;
  total_amount: number;
}

export class RentReminderService {
  /**
   * Check if notification was already sent today for a payment
   */
  private static async notificationSentToday(paymentId: string): Promise<boolean> {
    try {
      const query = `
        SELECT id FROM notifications
        WHERE type = 'rent_reminder'
          AND data->>'payment_id' = $1
          AND DATE(created_at) = CURRENT_DATE
        LIMIT 1
      `;
      const result = await DatabaseService.query(query, [paymentId]);
      return result.rows.length > 0;
    } catch (error) {
      console.error('Error checking notification:', error);
      return false;
    }
  }

  /**
   * Get payments due in 0-3 days with unpaid/partial status
   * Also checks leases and creates payment records if they don't exist
   */
  private static async getDuePayments(): Promise<PaymentWithTenant[]> {
    try {
      // First, get existing payments
      const existingPaymentsQuery = `
        SELECT 
          p.id,
          p.due_date,
          p.amount,
          p.paid_amount,
          p.balance,
          p.status,
          p.total_amount,
          r.user_id,
          r.name as renter_name
        FROM payments p
        INNER JOIN leases l ON p.lease_id = l.id
        INNER JOIN renters r ON l.renter_id = r.id
        WHERE 
          p.due_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '3 days'
          AND p.status IN ('pending', 'partial', 'partial_overdue')
          AND r.user_id IS NOT NULL
          AND l.status = 'active'
        ORDER BY p.due_date ASC
      `;
      const existingResult = await DatabaseService.query<PaymentWithTenant>(existingPaymentsQuery);
      
      // Also check active leases that might need payment records created
      // Get leases with renters that have user_id, and check if they need payment records for upcoming periods
      const leasesQuery = `
        SELECT 
          l.id,
          l.rent_amount,
          l.rent_type,
          l.rent_type_ar,
          l.payment_day,
          l.lease_start_date,
          l.payment_type,
          l.promotional_rent_amount,
          l.promotional_period_months,
          l.regular_rent_amount,
          r.id as renter_id,
          r.user_id,
          r.name as renter_name
        FROM leases l
        INNER JOIN renters r ON l.renter_id = r.id
        WHERE 
          l.status = 'active'
          AND r.user_id IS NOT NULL
          AND l.lease_start_date <= CURRENT_DATE + INTERVAL '3 days'
          AND (l.lease_end_date IS NULL OR l.lease_end_date >= CURRENT_DATE)
      `;
      const leasesResult = await DatabaseService.query<Lease & { renter_id: string; user_id: string; renter_name: string }>(leasesQuery);
      
      console.log(`📋 Found ${leasesResult.rows.length} active leases with tenants`);
      leasesResult.rows.forEach(l => {
        console.log(`  - Lease ${l.id}: Tenant ${l.renter_name}, payment_day: ${l.payment_day}, lease_start: ${l.lease_start_date}, user_id: ${l.user_id || 'NULL'}`);
      });
      
      const allPayments: PaymentWithTenant[] = [...existingResult.rows];
      
      // For each lease, check if we need to create payment records for upcoming periods
      for (const lease of leasesResult.rows) {
        console.log(`\n🔍 Processing lease ${lease.id} for tenant ${lease.renter_name} (payment_day: ${lease.payment_day})`);
        // Calculate the current month and next few months
        const today = new Date();
        const currentMonth = today.getMonth() + 1;
        const currentYear = today.getFullYear();
        
        // Check current month and next 2 months (to cover 0-3 days ahead)
        // Also check previous month in case lease started mid-month
        for (let monthOffset = -1; monthOffset <= 2; monthOffset++) {
          let checkMonth = currentMonth + monthOffset;
          let checkYear = currentYear;
          
          // Handle year rollover
          if (checkMonth < 1) {
            checkMonth += 12;
            checkYear -= 1;
          } else if (checkMonth > 12) {
            checkMonth -= 12;
            checkYear += 1;
          }
          
          // Skip if this period is before lease start date
          const leaseStart = new Date(lease.lease_start_date);
          const periodStartDate = new Date(checkYear, checkMonth - 1, 1);
          if (periodStartDate < leaseStart) {
            continue;
          }
          
          // Calculate the due date based on payment_day
          // For reminder purposes, payment_day IS the due date (not period_start + 5)
          const paymentDay = lease.payment_day || 1;
          // Create date in local timezone to avoid timezone conversion issues
          const dueDate = new Date(checkYear, checkMonth - 1, paymentDay);
          dueDate.setHours(0, 0, 0, 0); // Set to midnight to avoid timezone issues
          const daysUntilDue = this.getDaysUntilDue(dueDate);
          
          // Format date for display (YYYY-MM-DD)
          const dueDateStr = `${checkYear}-${String(checkMonth).padStart(2, '0')}-${String(paymentDay).padStart(2, '0')}`;
          console.log(`  Checking month ${checkMonth}/${checkYear}: payment_day=${paymentDay}, calculated_due_date=${dueDateStr}, daysUntilDue=${daysUntilDue}`);
          
          // Only process if due date is within 0-3 days
          if (daysUntilDue >= 0 && daysUntilDue <= 3) {
            // Get or create payment record for this period
            let payment: PaymentRecord | null = null;
            try {
              payment = await PaymentService.getCurrentPeriodPayment(
                lease.id,
                checkMonth,
                checkYear,
                lease as Lease
              );
            } catch (error) {
              console.error(`  ⚠️  Error getting payment for ${checkMonth}/${checkYear}:`, error);
              continue;
            }
            
            if (!payment) {
              console.log(`  ⏭️  No payment record for ${checkMonth}/${checkYear}`);
              continue;
            }
            
            console.log(`  Payment record: id=${payment.id}, status=${payment.status}, db_due_date=${new Date(payment.due_date).toISOString().split('T')[0]}`);
            
            // Only process if payment is unpaid/partial
            if (payment.status === 'pending' || payment.status === 'partial' || payment.status === 'partial_overdue') {
              // Check if payment already exists in our results
              const paymentExists = allPayments.some(p => p.id === payment.id);
              
              if (!paymentExists) {
                // Get the payment with balance info
                const paymentWithBalanceQuery = `
                  SELECT 
                    p.id,
                    p.due_date,
                    p.amount,
                    p.paid_amount,
                    p.balance,
                    p.status,
                    p.total_amount
                  FROM payments p
                  WHERE p.id = $1
                `;
                const paymentResult = await DatabaseService.query<PaymentWithTenant>(paymentWithBalanceQuery, [payment.id]);
                
                if (paymentResult.rows.length > 0) {
                  const paymentData = paymentResult.rows[0];
                  // Override the due_date with our calculated one (based on payment_day)
                  // This ensures reminders are sent based on payment_day, not payment_day + 5
                  paymentData.due_date = dueDate;
                  
                  // Ensure numeric fields are numbers (PostgreSQL returns them as strings/Decimal)
                  paymentData.total_amount = typeof paymentData.total_amount === 'number' 
                    ? paymentData.total_amount 
                    : parseFloat(String(paymentData.total_amount || 0));
                  paymentData.balance = typeof paymentData.balance === 'number' 
                    ? paymentData.balance 
                    : parseFloat(String(paymentData.balance || 0));
                  paymentData.amount = typeof paymentData.amount === 'number' 
                    ? paymentData.amount 
                    : parseFloat(String(paymentData.amount || 0));
                  paymentData.paid_amount = typeof paymentData.paid_amount === 'number' 
                    ? paymentData.paid_amount 
                    : parseFloat(String(paymentData.paid_amount || 0));
                  
                  const dueDateDisplay = `${checkYear}-${String(checkMonth).padStart(2, '0')}-${String(paymentDay).padStart(2, '0')}`;
                  console.log(`  ✅ Added payment ${paymentData.id} with calculated_due_date ${dueDateDisplay} (db_due_date: ${new Date(paymentResult.rows[0].due_date).toISOString().split('T')[0]}), status: ${paymentData.status}, balance: ${paymentData.balance}`);
                  allPayments.push({
                    ...paymentData,
                    user_id: lease.user_id,
                    renter_name: lease.renter_name,
                  });
                }
              } else {
                console.log(`  ✓ Payment already exists in results`);
              }
            } else {
              console.log(`  ⏭️  Payment status is '${payment.status}' (not pending/partial/partial_overdue)`);
            }
          } else {
            console.log(`  ⏭️  Skipping - due date is ${daysUntilDue} days away (outside 0-3 day window)`);
          }
        }
      }
      
      // Remove duplicates and sort by due date
      const uniquePayments = Array.from(
        new Map(allPayments.map(p => [p.id, p])).values()
      ).sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());
      
      return uniquePayments;
    } catch (error) {
      console.error('Error fetching due payments:', error);
      return [];
    }
  }

  /**
   * Calculate days until due date
   */
  private static getDaysUntilDue(dueDate: Date): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  /**
   * Generate Arabic notification message based on days until due
   */
  private static generateNotificationMessage(
    payment: PaymentWithTenant,
    daysUntilDue: number
  ): { title_ar: string; body_ar: string; title: string; body: string } {
    // Ensure values are numbers (they might come as strings from database)
    const totalAmount = typeof payment.total_amount === 'number' ? payment.total_amount : parseFloat(String(payment.total_amount || 0));
    const balance = typeof payment.balance === 'number' ? payment.balance : parseFloat(String(payment.balance || 0));
    
    const formattedAmount = totalAmount.toFixed(2);
    const formattedBalance = balance.toFixed(2);

    let title_ar: string;
    let body_ar: string;

    if (daysUntilDue === 3) {
      title_ar = 'تذكير: موعد استحقاق الإيجار بعد 3 أيام';
      body_ar = `عزيزي المستأجر، نود تذكيركم بأن موعد استحقاق الإيجار بعد 3 أيام. المبلغ المستحق: ${formattedAmount} دينار. المبلغ المتبقي: ${formattedBalance} دينار. نرجو منكم المبادرة بالسداد في الوقت المحدد.`;
    } else if (daysUntilDue === 2) {
      title_ar = 'تذكير: موعد استحقاق الإيجار بعد يومين';
      body_ar = `عزيزي المستأجر، نود تذكيركم بأن موعد استحقاق الإيجار بعد يومين. المبلغ المستحق: ${formattedAmount} دينار. المبلغ المتبقي: ${formattedBalance} دينار. نرجو منكم المبادرة بالسداد في الوقت المحدد.`;
    } else if (daysUntilDue === 1) {
      title_ar = 'تذكير: موعد استحقاق الإيجار غداً';
      body_ar = `عزيزي المستأجر، نود تذكيركم بأن موعد استحقاق الإيجار غداً. المبلغ المستحق: ${formattedAmount} دينار. المبلغ المتبقي: ${formattedBalance} دينار. نرجو منكم المبادرة بالسداد في الوقت المحدد.`;
    } else {
      // daysUntilDue === 0 (due today)
      title_ar = 'تذكير: موعد استحقاق الإيجار اليوم';
      body_ar = `عزيزي المستأجر، نود تذكيركم بأن موعد استحقاق الإيجار اليوم. المبلغ المستحق: ${formattedAmount} دينار. المبلغ المتبقي: ${formattedBalance} دينار. نرجو منكم المبادرة بالسداد في أقرب وقت ممكن.`;
    }

    // English versions for reference
    const title = daysUntilDue === 0 
      ? 'Reminder: Rent Due Today'
      : `Reminder: Rent Due in ${daysUntilDue} Day${daysUntilDue > 1 ? 's' : ''}`;
    
    const body = `Dear tenant, this is a reminder that your rent payment is due ${daysUntilDue === 0 ? 'today' : `in ${daysUntilDue} day${daysUntilDue > 1 ? 's' : ''}`}. Amount due: ${formattedAmount} IQD. Remaining balance: ${formattedBalance} IQD. Please proceed with payment.`;

    return { title_ar, body_ar, title, body };
  }

  /**
   * Send rent reminder notifications for due payments
   */
  static async sendRentReminders(): Promise<void> {
    try {
      console.log('🔔 Starting rent reminder notification job...');
      console.log(`📅 Current date: ${new Date().toISOString().split('T')[0]}`);
      
      const payments = await this.getDuePayments();
      console.log(`Found ${payments.length} payments due in 0-3 days`);
      
      if (payments.length > 0) {
        console.log('📋 Payments found:');
        payments.forEach(p => {
          const dueDate = new Date(p.due_date).toISOString().split('T')[0];
          const daysUntil = this.getDaysUntilDue(p.due_date);
          console.log(`  - Payment ${p.id}: Due ${dueDate} (${daysUntil} days), Status: ${p.status}, Tenant: ${p.renter_name}`);
        });
      }

      if (payments.length === 0) {
        console.log('No payments to notify about');
        return;
      }

      let sentCount = 0;
      let skippedCount = 0;

      for (const payment of payments) {
        // Check if notification already sent today
        const alreadySent = await this.notificationSentToday(payment.id);
        if (alreadySent) {
          console.log(`⏭️  Skipping payment ${payment.id} - notification already sent today`);
          skippedCount++;
          continue;
        }

        // Calculate days until due
        const daysUntilDue = this.getDaysUntilDue(payment.due_date);

        // Only send for payments due in 0-3 days
        if (daysUntilDue < 0 || daysUntilDue > 3) {
          console.log(`⏭️  Skipping payment ${payment.id} - due date is ${daysUntilDue} days away`);
          skippedCount++;
          continue;
        }

        // Generate notification message
        const message = this.generateNotificationMessage(payment, daysUntilDue);

        // Prepare notification payload
        const notification: NotificationPayload = {
          type: 'rent_reminder',
          title: message.title,
          title_ar: message.title_ar,
          body: message.body,
          body_ar: message.body_ar,
          data: {
            payment_id: payment.id,
            due_date: payment.due_date.toISOString().split('T')[0],
            days_until_due: daysUntilDue,
            amount: payment.total_amount,
            balance: payment.balance,
            status: payment.status,
          },
        };

        // Send notification to tenant
        try {
          await FCMService.sendNotificationToUser(payment.user_id, notification);
          console.log(`✅ Sent reminder to tenant ${payment.renter_name} (user: ${payment.user_id}) for payment due in ${daysUntilDue} day(s)`);
          sentCount++;
        } catch (error) {
          console.error(`❌ Failed to send notification to user ${payment.user_id}:`, error);
        }
      }

      console.log(`✅ Rent reminder job completed. Sent: ${sentCount}, Skipped: ${skippedCount}`);
    } catch (error) {
      console.error('❌ Error in rent reminder job:', error);
    }
  }
}

