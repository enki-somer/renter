import { DatabaseService } from './database.service';
import { PaymentService } from './payment.service';
import { FCMService } from './fcm.service';
import { emitSocketEvent } from '../utils/socket';
import { Lease } from '../types';

export interface CancelLeaseRequest {
  lease_id: string;
  cancellation_date: string;
  refund_rent: boolean;
  refund_rent_amount: number | null;
  refund_services_fee: boolean;
  refund_services_amount: number | null;
  refund_insurance: boolean;
  refund_insurance_amount: number | null;
  reverse_advance_settlements: boolean;
  notes?: string;
}

export interface CancellationPreview {
  lease: any;
  renter: any;
  unit: any;
  building: any;
  current_period_payment: any | null;
  period_rent_amount: number;
  period_services_fee: number;
  insurance_amount: number;
  insurance_status: string | null;
  days_used: number;
  days_remaining: number;
  total_period_days: number;
  auto_rent_refund: number;
  advance_settlements: any[];
}

export interface CancellationResult {
  refund_id: string;
  receipt_id: string | null;
  receipt_number: string | null;
  total_refund_amount: number;
  rent_refund_amount: number;
  services_refund_amount: number;
  insurance_refund_amount: number;
  days_used: number;
  days_remaining: number;
  advance_settlements_reversed: boolean;
  reversed_settlement_total: number;
  receipt_data: any;
}

export class LeaseCancellationService {

  /**
   * Build a preview of what would happen if this lease is cancelled on a given date.
   * Read-only — no DB mutations.
   */
  static async getPreview(leaseId: string, cancellationDate: string): Promise<CancellationPreview> {
    const leaseQuery = `
      SELECT l.*,
             r.id AS renter_id, r.name AS renter_name, r.phone AS renter_phone,
             u.id AS unit_id, u.unit_number, u.unit_display_name, u.building_id,
             b.name_ar AS building_name_ar, b.total_area_sqm
      FROM leases l
      INNER JOIN renters r ON r.id = l.renter_id
      INNER JOIN units u ON u.id = l.unit_id
      INNER JOIN buildings b ON b.id = u.building_id
      WHERE l.id = $1
    `;
    const leaseRes = await DatabaseService.query(leaseQuery, [leaseId]);
    if (leaseRes.rows.length === 0) throw new Error('Lease not found');
    const row = leaseRes.rows[0];

    const lease: Lease = row as Lease;
    const cancelDate = new Date(cancellationDate);
    const cancelMonth = cancelDate.getMonth() + 1;
    const cancelYear = cancelDate.getFullYear();

    const rentCalc = PaymentService.calculateRentAmountForPeriod(lease, cancelMonth, cancelYear);
    const servicesFee = lease.services_fee ? parseFloat(lease.services_fee.toString()) : 0;

    const paymentDay = lease.payment_day || 1;
    const periodStart = new Date(cancelYear, cancelMonth - 1, paymentDay);
    if (periodStart > cancelDate) {
      periodStart.setMonth(periodStart.getMonth() - 1);
    }
    const periodEnd = new Date(periodStart);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const totalPeriodDays = Math.round((periodEnd.getTime() - periodStart.getTime()) / (1000 * 60 * 60 * 24));
    const daysUsed = Math.max(0, Math.round((cancelDate.getTime() - periodStart.getTime()) / (1000 * 60 * 60 * 24)));
    const daysRemaining = Math.max(0, totalPeriodDays - daysUsed);

    const autoRentRefund = totalPeriodDays > 0
      ? parseFloat(((daysRemaining / totalPeriodDays) * rentCalc.amount).toFixed(2))
      : 0;

    const paymentQuery = `
      SELECT * FROM payments
      WHERE lease_id = $1 AND period_start <= $2 AND period_end > $2
      ORDER BY created_at DESC LIMIT 1
    `;
    const payRes = await DatabaseService.query(paymentQuery, [leaseId, cancellationDate]);
    const currentPayment = payRes.rows[0] || null;

    const insuranceQuery = `
      SELECT insurance_amount, insurance_status, payment_status
      FROM unit_insurances WHERE lease_id = $1 LIMIT 1
    `;
    const insRes = await DatabaseService.query(insuranceQuery, [leaseId]);
    const ins = insRes.rows[0] || null;

    let advanceSettlements: any[] = [];
    if (currentPayment) {
      const txQuery = `
        SELECT pt.id AS transaction_id FROM payment_transactions pt
        WHERE pt.payment_id = $1
      `;
      const txRes = await DatabaseService.query(txQuery, [currentPayment.id]);
      const txIds = txRes.rows.map((r: any) => r.transaction_id);

      if (txIds.length > 0) {
        const settQuery = `
          SELECT oas.*, oa.owner_id, oa.amount AS advance_amount,
                 oa.remaining_balance, oa.status AS advance_status,
                 u_owner.name AS owner_name
          FROM owner_advance_settlements oas
          INNER JOIN owner_advances oa ON oa.id = oas.advance_id
          LEFT JOIN users u_owner ON u_owner.id = oa.owner_id
          WHERE oas.payment_transaction_id = ANY($1)
        `;
        const settRes = await DatabaseService.query(settQuery, [txIds]);
        advanceSettlements = settRes.rows;
      }
    }

    return {
      lease: {
        id: row.id,
        rent_amount: parseFloat(row.rent_amount),
        rent_type: row.rent_type,
        rent_type_ar: row.rent_type_ar,
        payment_day: row.payment_day,
        status: row.status,
        services_fee: servicesFee,
        insurance_amount: parseFloat(row.insurance_amount || '0'),
        lease_start_date: row.lease_start_date,
        lease_end_date: row.lease_end_date,
        payment_type: row.payment_type,
        prorata_amount: row.prorata_amount ? parseFloat(row.prorata_amount) : null,
        prorata_days: row.prorata_days,
      },
      renter: { id: row.renter_id, name: row.renter_name, phone: row.renter_phone },
      unit: { id: row.unit_id, unit_number: row.unit_number, unit_display_name: row.unit_display_name, building_id: row.building_id },
      building: { id: row.building_id, name_ar: row.building_name_ar, total_area_sqm: parseFloat(row.total_area_sqm || '0') },
      current_period_payment: currentPayment,
      period_rent_amount: rentCalc.amount,
      period_services_fee: servicesFee,
      insurance_amount: ins ? parseFloat(ins.insurance_amount || '0') : 0,
      insurance_status: ins ? ins.insurance_status : null,
      days_used: daysUsed,
      days_remaining: daysRemaining,
      total_period_days: totalPeriodDays,
      auto_rent_refund: autoRentRefund,
      advance_settlements: advanceSettlements,
    };
  }

  /**
   * Execute lease cancellation with optional refund.
   */
  static async cancelLease(req: CancelLeaseRequest, adminId?: string): Promise<CancellationResult> {
    const preview = await this.getPreview(req.lease_id, req.cancellation_date);
    const client = await DatabaseService.getClient();

    try {
      await client.query('BEGIN');

      const rentRefund = req.refund_rent
        ? (req.refund_rent_amount != null ? req.refund_rent_amount : preview.auto_rent_refund)
        : 0;
      const servicesRefund = req.refund_services_fee
        ? (req.refund_services_amount != null ? req.refund_services_amount : preview.period_services_fee)
        : 0;
      const insuranceRefund = req.refund_insurance
        ? (req.refund_insurance_amount != null ? req.refund_insurance_amount : preview.insurance_amount)
        : 0;
      const totalRefund = parseFloat((rentRefund + servicesRefund + insuranceRefund).toFixed(2));

      // --- Reverse advance settlements if requested ---
      let reversedIds: string[] = [];
      let reversedTotal = 0;

      if (req.reverse_advance_settlements && preview.advance_settlements.length > 0) {
        for (const sett of preview.advance_settlements) {
          const settledAmount = parseFloat(sett.settled_amount);

          await client.query(
            `UPDATE owner_advances
             SET remaining_balance = remaining_balance + $1,
                 status = CASE
                   WHEN remaining_balance + $1 >= amount THEN 'pending'
                   ELSE 'partially_settled'
                 END
             WHERE id = $2`,
            [settledAmount, sett.advance_id]
          );

          await client.query(
            `DELETE FROM owner_advance_settlements WHERE id = $1`,
            [sett.id]
          );

          reversedIds.push(sett.id);
          reversedTotal += settledAmount;
        }
      }

      // --- Generate refund receipt ---
      let receiptId: string | null = null;
      let receiptNumber: string | null = null;
      let receiptData: any = null;

      if (totalRefund > 0) {
        receiptNumber = await PaymentService.generateReceiptNumber();

        receiptData = {
          type: 'lease_cancellation_refund',
          lease_id: req.lease_id,
          cancellation_date: req.cancellation_date,
          renter_name: preview.renter.name,
          renter_phone: preview.renter.phone,
          unit_number: preview.unit.unit_number,
          unit_display_name: preview.unit.unit_display_name,
          building_name_ar: preview.building.name_ar,
          days_used: preview.days_used,
          days_remaining: preview.days_remaining,
          total_period_days: preview.total_period_days,
          period_rent_amount: preview.period_rent_amount,
          period_services_fee: preview.period_services_fee,
          period_insurance_amount: preview.insurance_amount,
          rent_refund_amount: rentRefund,
          services_refund_amount: servicesRefund,
          insurance_refund_amount: insuranceRefund,
          total_refund_amount: totalRefund,
          advance_settlements_reversed: req.reverse_advance_settlements,
          reversed_settlement_total: reversedTotal,
          notes: req.notes || null,
        };

        const receiptRes = await client.query<{ id: string }>(
          `INSERT INTO receipts (payment_id, receipt_number, receipt_type, amount, receipt_data)
           VALUES ($1, $2, $3, $4, $5) RETURNING id`,
          [null, receiptNumber, 'lease_cancellation_refund', totalRefund, JSON.stringify(receiptData)]
        );
        receiptId = receiptRes.rows[0].id;
      }

      // --- Record in lease_cancellation_refunds ---
      const refundRes = await client.query<{ id: string }>(
        `INSERT INTO lease_cancellation_refunds (
           lease_id, cancelled_by_admin_id, cancellation_date,
           days_used, days_remaining, total_period_days,
           period_rent_amount, period_services_fee, period_insurance_amount,
           rent_refund_amount, services_refund_amount, insurance_refund_amount,
           total_refund_amount, advance_settlements_reversed,
           reversed_settlement_ids, reversed_settlement_total,
           receipt_id, payment_id, building_id, unit_id, renter_id,
           renter_name, unit_number, building_name_ar,
           notes, notes_ar
         ) VALUES (
           $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26
         ) RETURNING id`,
        [
          req.lease_id,
          adminId || null,
          req.cancellation_date,
          preview.days_used,
          preview.days_remaining,
          preview.total_period_days,
          preview.period_rent_amount,
          preview.period_services_fee,
          preview.insurance_amount,
          rentRefund,
          servicesRefund,
          insuranceRefund,
          totalRefund,
          req.reverse_advance_settlements && reversedIds.length > 0,
          reversedIds,
          reversedTotal,
          receiptId,
          preview.current_period_payment?.id || null,
          preview.building.id,
          preview.unit.id,
          preview.renter.id,
          preview.renter.name,
          preview.unit.unit_number,
          preview.building.name_ar,
          req.notes || null,
          req.notes || null,
        ]
      );
      const refundId = refundRes.rows[0].id;

      // --- Mark lease cancelled + soft-delete renter ---
      await client.query(
        `UPDATE leases SET status = 'cancelled', status_ar = 'عقد مفسوخ', updated_at = NOW()
         WHERE id = $1`,
        [req.lease_id]
      );
      await client.query(
        `UPDATE renters SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1`,
        [preview.renter.id]
      );

      // --- Return insurance if requested ---
      if (req.refund_insurance && insuranceRefund > 0) {
        await client.query(
          `UPDATE unit_insurances SET insurance_status = 'returned_to_tenant', return_date = NOW(), updated_at = NOW()
           WHERE lease_id = $1`,
          [req.lease_id]
        );
      }

      await client.query('COMMIT');

      // --- Post-commit: notifications ---
      try {
        await this.sendCancellationNotifications(
          preview, totalRefund, rentRefund, servicesRefund, insuranceRefund,
          refundId, receiptNumber
        );
      } catch (err) {
        console.error('Error sending cancellation notifications:', err);
      }

      return {
        refund_id: refundId,
        receipt_id: receiptId,
        receipt_number: receiptNumber,
        total_refund_amount: totalRefund,
        rent_refund_amount: rentRefund,
        services_refund_amount: servicesRefund,
        insurance_refund_amount: insuranceRefund,
        days_used: preview.days_used,
        days_remaining: preview.days_remaining,
        advance_settlements_reversed: req.reverse_advance_settlements && reversedIds.length > 0,
        reversed_settlement_total: reversedTotal,
        receipt_data: receiptData,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Send FCM / socket notifications after cancellation.
   */
  private static async sendCancellationNotifications(
    preview: CancellationPreview,
    totalRefund: number,
    rentRefund: number,
    servicesRefund: number,
    insuranceRefund: number,
    refundId: string,
    receiptNumber: string | null,
  ): Promise<void> {
    const formattedRefund = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0, maximumFractionDigits: 0,
    }).format(totalRefund);

    const buildingId = preview.unit.building_id;
    const unitNumber = preview.unit.unit_number || preview.unit.unit_display_name;
    const renterName = preview.renter.name;

    // Notify owners with their share of the refund deduction
    if (totalRefund > 0) {
      await FCMService.sendNotificationToOwnersWithShare(
        buildingId,
        totalRefund,
        (ownerShare, sharePct) => ({
          type: 'lease_cancelled_refund',
          title: 'Lease Cancelled – Refund Deduction',
          title_ar: 'فسخ عقد – خصم مبلغ مسترد',
          body: `Unit ${unitNumber}: ${formattedRefund} IQD refunded to tenant. Your share deducted: ${ownerShare.toFixed(0)} IQD`,
          body_ar: `تم فسخ عقد الوحدة ${unitNumber} وإرجاع ${formattedRefund} دينار للمستأجر "${renterName}". تم خصم حصتك: ${ownerShare.toFixed(0)} دينار`,
          data: {
            refund_id: refundId,
            building_id: buildingId,
            unit_number: unitNumber,
            renter_name: renterName,
            total_refund: totalRefund.toString(),
            rent_refund: rentRefund.toString(),
            services_refund: servicesRefund.toString(),
            insurance_refund: insuranceRefund.toString(),
            owner_share_deducted: ownerShare.toFixed(2),
            share_percentage: sharePct.toFixed(2),
            receipt_number: receiptNumber || '',
          },
        })
      );
    } else {
      await FCMService.sendNotificationToOwners(buildingId, {
        type: 'lease_cancelled',
        title: 'Lease Cancelled',
        title_ar: 'فسخ عقد',
        body: `Unit ${unitNumber} lease cancelled. Tenant: ${renterName}`,
        body_ar: `تم فسخ عقد الوحدة ${unitNumber} للمستأجر "${renterName}"`,
        data: { refund_id: refundId, building_id: buildingId, unit_number: unitNumber },
      });
    }

    // Notify collectors assigned to this building
    try {
      const collectorQuery = `
        SELECT DISTINCT u.id FROM users u
        INNER JOIN collector_buildings cb ON cb.collector_id = u.id
        WHERE cb.building_id = $1 AND u.status = 'active' AND u.role = 'collector'
      `;
      const colRes = await DatabaseService.query(collectorQuery, [buildingId]);
      for (const col of colRes.rows) {
        await FCMService.sendNotificationToUser(col.id, {
          type: 'lease_cancelled',
          title: 'Lease Cancelled',
          title_ar: 'فسخ عقد',
          body: `Lease cancelled for unit ${unitNumber}`,
          body_ar: `تم فسخ عقد الوحدة ${unitNumber} للمستأجر "${renterName}" في "${preview.building.name_ar}"`,
          data: { refund_id: refundId, building_id: buildingId, unit_number: unitNumber },
        });
      }
    } catch (err) {
      console.error('Error notifying collectors:', err);
    }

    // Notify admins
    await FCMService.sendNotificationToRole('admin', {
      type: 'lease_cancelled',
      title: 'Lease Cancelled',
      title_ar: 'تم فسخ عقد',
      body: `Unit ${unitNumber}: tenant "${renterName}" lease cancelled. Refund: ${formattedRefund} IQD`,
      body_ar: `تم فسخ عقد الوحدة ${unitNumber} للمستأجر "${renterName}". المبلغ المسترد: ${formattedRefund} دينار`,
      data: { refund_id: refundId, building_id: buildingId, unit_number: unitNumber, total_refund: totalRefund.toString() },
    });

    // Socket event
    emitSocketEvent('lease_cancelled', {
      refund_id: refundId,
      lease_id: preview.lease.id,
      building_id: buildingId,
      unit_number: unitNumber,
      renter_name: renterName,
      total_refund: totalRefund,
    });
  }
}
