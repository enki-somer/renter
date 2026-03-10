import { DatabaseService } from './database.service';
import { PaymentService } from './payment.service';
import { FCMService } from './fcm.service';
import {
  UnitInsurance,
  UnitInsuranceWithDetails,
  InsuranceSummary,
  DepositToOwnerRequest,
  DepositBuildingInsurancesRequest,
  ReturnToTenantRequest,
  PaymentStatus,
  InsuranceStatus,
} from '../types';

export class InsuranceService {
  /**
   * Get all insurances with optional filters
   * This method also auto-creates insurance records for leases that have insurance_amount but no insurance record
   */
  static async getAllInsurances(
    buildingId?: string,
    paymentStatus?: PaymentStatus,
    insuranceStatus?: InsuranceStatus,
    unitId?: string
  ): Promise<UnitInsuranceWithDetails[]> {
    // First, sync insurance records for all active leases with insurance_amount
    try {
      const syncParams: any[] = [];
      let syncWhere = `l.status = 'active'
          AND l.insurance_amount IS NOT NULL
          AND l.insurance_amount > 0
          AND NOT EXISTS (
            SELECT 1 FROM unit_insurances ui WHERE ui.lease_id = l.id
          )`;
      if (unitId) {
        syncParams.push(unitId);
        syncWhere += ` AND u.id = $${syncParams.length}`;
      } else if (buildingId) {
        syncParams.push(buildingId);
        syncWhere += ` AND u.building_id = $${syncParams.length}`;
      }
      const leasesToSyncQuery = `
        SELECT l.id
        FROM leases l
        INNER JOIN units u ON u.id = l.unit_id
        WHERE ${syncWhere}
      `;
      const leasesToSync = await DatabaseService.query<{ id: string }>(
        leasesToSyncQuery,
        syncParams
      );

      // Sync each lease
      for (const lease of leasesToSync.rows) {
        try {
          await this.syncInsuranceFromLease(lease.id);
        } catch (error) {
          console.error(`Error syncing insurance for lease ${lease.id}:`, error);
          // Continue with other leases
        }
      }
    } catch (error) {
      console.error('Error syncing insurance records:', error);
      // Continue with query even if sync fails
    }

    let query = `
      SELECT 
        ui.*,
        u.unit_number,
        u.unit_display_name,
        u.unit_type,
        u.unit_type_ar,
        b.name_ar as building_name_ar,
        l.rent_amount,
        l.status as lease_status,
        r.id as renter_id_full,
        r.name as renter_name,
        r.phone as renter_phone,
        o.id as owner_id,
        o.name as owner_name,
        rec.id as receipt_id,
        rec.receipt_number,
        rec.amount as receipt_amount,
        rec.issued_date as receipt_issued_date,
        rec_return.id as return_rec_id,
        rec_return.receipt_number as return_rec_number,
        rec_return.amount as return_rec_amount,
        rec_return.issued_date as return_rec_issued_date
      FROM unit_insurances ui
      INNER JOIN units u ON u.id = ui.unit_id
      INNER JOIN buildings b ON b.id = ui.building_id
      INNER JOIN leases l ON l.id = ui.lease_id
      LEFT JOIN renters r ON r.id = l.renter_id
      LEFT JOIN users o ON o.id = ui.deposited_to_owner_id
      LEFT JOIN receipts rec ON rec.id = ui.deposit_receipt_id
      LEFT JOIN receipts rec_return ON rec_return.id = ui.return_receipt_id
      WHERE 1=1
    `;

    const params: any[] = [];
    let paramIndex = 1;

    if (buildingId) {
      query += ` AND ui.building_id = $${paramIndex}`;
      params.push(buildingId);
      paramIndex++;
    }

    if (paymentStatus) {
      query += ` AND ui.payment_status = $${paramIndex}`;
      params.push(paymentStatus);
      paramIndex++;
    }

    if (insuranceStatus) {
      query += ` AND ui.insurance_status = $${paramIndex}`;
      params.push(insuranceStatus);
      paramIndex++;
    }

    if (unitId) {
      query += ` AND ui.unit_id = $${paramIndex}`;
      params.push(unitId);
      paramIndex++;
    }

    query += ` ORDER BY ui.created_at DESC`;

    const result = await DatabaseService.query<UnitInsurance & {
      unit_number: string;
      unit_display_name?: string;
      unit_type: string;
      unit_type_ar: string;
      building_name_ar: string;
      rent_amount: number;
      lease_status: string;
      renter_id_full?: string;
      renter_name?: string;
      renter_phone?: string;
      owner_id?: string;
      owner_name?: string;
      receipt_id?: string;
      receipt_number?: string;
      receipt_amount?: number;
      receipt_issued_date?: Date;
      return_rec_id?: string;
      return_rec_number?: string;
      return_rec_amount?: number;
      return_rec_issued_date?: Date;
    }>(query, params);

    return result.rows.map(row => ({
      id: row.id,
      lease_id: row.lease_id,
      unit_id: row.unit_id,
      building_id: row.building_id,
      insurance_amount: parseFloat(row.insurance_amount.toString()),
      payment_status: row.payment_status,
      insurance_status: row.insurance_status,
      deposited_to_owner_id: row.deposited_to_owner_id || undefined,
      deposit_date: row.deposit_date || undefined,
      return_date: row.return_date || undefined,
      deposit_receipt_id: row.deposit_receipt_id || undefined,
      return_receipt_id: row.return_receipt_id || undefined,
      notes: row.notes || undefined,
      notes_ar: row.notes_ar || undefined,
      created_at: row.created_at,
      updated_at: row.updated_at,
      unit: {
        id: row.unit_id,
        unit_number: row.unit_number,
        unit_display_name: row.unit_display_name,
        unit_type: row.unit_type as any,
        unit_type_ar: row.unit_type_ar,
      },
      building: {
        id: row.building_id,
        name_ar: row.building_name_ar,
      },
      lease: {
        id: row.lease_id,
        rent_amount: parseFloat(row.rent_amount.toString()),
        status: row.lease_status as any,
      },
      renter: row.renter_id_full ? {
        id: row.renter_id_full,
        name: row.renter_name || '',
        phone: row.renter_phone,
      } : undefined,
      owner: row.owner_id ? {
        id: row.owner_id,
        name: row.owner_name,
      } : undefined,
      deposit_receipt: row.receipt_id ? {
        id: row.receipt_id,
        receipt_number: row.receipt_number || '',
        amount: parseFloat((row.receipt_amount || 0).toString()),
        issued_date: row.receipt_issued_date || new Date(),
      } : undefined,
      return_receipt: row.return_rec_id ? {
        id: row.return_rec_id,
        receipt_number: row.return_rec_number || '',
        amount: parseFloat((row.return_rec_amount || 0).toString()),
        issued_date: row.return_rec_issued_date || new Date(),
      } : undefined,
    } as UnitInsuranceWithDetails));
  }

  /**
   * Get insurance by ID
   */
  static async getInsuranceById(id: string): Promise<UnitInsuranceWithDetails | null> {
    const result = await this.getAllInsurances();
    return result.find(insurance => insurance.id === id) || null;
  }

  /**
   * Get insurance summary with totals
   */
  static async getInsuranceSummary(buildingId?: string): Promise<InsuranceSummary> {
    let query = `
      SELECT 
        COUNT(*) as total_count,
        COALESCE(SUM(insurance_amount), 0) as total_amount,
        COUNT(CASE WHEN payment_status = 'paid' THEN 1 END) as paid_count,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN insurance_amount ELSE 0 END), 0) as paid_amount,
        COUNT(CASE WHEN payment_status = 'unpaid' THEN 1 END) as unpaid_count,
        COALESCE(SUM(CASE WHEN payment_status = 'unpaid' THEN insurance_amount ELSE 0 END), 0) as unpaid_amount,
        COUNT(CASE WHEN insurance_status = 'held' THEN 1 END) as held_count,
        COALESCE(SUM(CASE WHEN insurance_status = 'held' THEN insurance_amount ELSE 0 END), 0) as held_amount,
        COUNT(CASE WHEN insurance_status = 'deposited_to_owner' THEN 1 END) as deposited_count,
        COALESCE(SUM(CASE WHEN insurance_status = 'deposited_to_owner' THEN insurance_amount ELSE 0 END), 0) as deposited_amount,
        COUNT(CASE WHEN insurance_status = 'returned_to_tenant' THEN 1 END) as returned_count,
        COALESCE(SUM(CASE WHEN insurance_status = 'returned_to_tenant' THEN insurance_amount ELSE 0 END), 0) as returned_amount
      FROM unit_insurances
      WHERE 1=1
    `;

    const params: any[] = [];
    if (buildingId) {
      query += ` AND building_id = $1`;
      params.push(buildingId);
    }

    const result = await DatabaseService.query<{
      total_count: string;
      total_amount: string;
      paid_count: string;
      paid_amount: string;
      unpaid_count: string;
      unpaid_amount: string;
      held_count: string;
      held_amount: string;
      deposited_count: string;
      deposited_amount: string;
      returned_count: string;
      returned_amount: string;
    }>(query, params);

    const row = result.rows[0];

    return {
      total_amount: parseFloat(row.total_amount),
      paid_amount: parseFloat(row.paid_amount),
      unpaid_amount: parseFloat(row.unpaid_amount),
      held_amount: parseFloat(row.held_amount),
      deposited_amount: parseFloat(row.deposited_amount),
      returned_amount: parseFloat(row.returned_amount),
      total_count: parseInt(row.total_count),
      paid_count: parseInt(row.paid_count),
      unpaid_count: parseInt(row.unpaid_count),
      held_count: parseInt(row.held_count),
      deposited_count: parseInt(row.deposited_count),
      returned_count: parseInt(row.returned_count),
    };
  }

  /**
   * Deposit insurance to owner
   */
  static async depositToOwner(
    insuranceId: string,
    request: DepositToOwnerRequest
  ): Promise<UnitInsuranceWithDetails> {
    const client = await DatabaseService.getClient();
    try {
      await client.query('BEGIN');

      // Get insurance record
      const insuranceQuery = `
        SELECT * FROM unit_insurances WHERE id = $1
      `;
      const insuranceResult = await client.query<UnitInsurance>(insuranceQuery, [insuranceId]);
      
      if (insuranceResult.rows.length === 0) {
        throw new Error('Insurance not found');
      }

      const insurance = insuranceResult.rows[0];

      if (insurance.insurance_status !== 'held') {
        throw new Error('Insurance is not in held status');
      }

      if (insurance.payment_status !== 'paid') {
        throw new Error('Insurance must be paid before deposit');
      }

      // Verify owner exists and is an owner role
      const ownerQuery = `
        SELECT id, name FROM users WHERE id = $1 AND role = 'owner'
      `;
      const ownerResult = await client.query<{ id: string; name?: string }>(ownerQuery, [request.owner_id]);
      
      if (ownerResult.rows.length === 0) {
        throw new Error('Owner not found');
      }

      const owner = ownerResult.rows[0];

      // Get building and unit details for receipt
      const detailsQuery = `
        SELECT 
          b.name_ar as building_name_ar,
          u.unit_number,
          u.unit_display_name,
          f.floor_number
        FROM buildings b
        INNER JOIN units u ON u.building_id = b.id
        INNER JOIN floors f ON u.floor_id = f.id
        WHERE u.id = $1
      `;
      const detailsResult = await client.query<{
        building_name_ar: string;
        unit_number: string;
        unit_display_name?: string;
        floor_number: number;
      }>(detailsQuery, [insurance.unit_id]);

      const details = detailsResult.rows[0];

      // Generate receipt
      const receiptNumber = await PaymentService.generateReceiptNumber();
      const receiptQuery = `
        INSERT INTO receipts (
          payment_id,
          receipt_number,
          receipt_type,
          amount,
          receipt_data
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id
      `;
      const receiptData = {
        type: 'insurance_deposit',
        building_name_ar: details.building_name_ar,
        unit_number: details.unit_number,
        unit_display_name: details.unit_display_name,
        insurance_amount: insurance.insurance_amount,
        owner_name: owner.name,
        deposit_date: new Date().toISOString(),
        notes: request.notes,
        notes_ar: request.notes_ar,
      };
      const receiptResult = await client.query<{ id: string }>(receiptQuery, [
        null, // payment_id is NULL for insurance deposits (not linked to rent payments)
        receiptNumber,
        'insurance_deposit',
        insurance.insurance_amount,
        JSON.stringify(receiptData),
      ]);

      const receiptId = receiptResult.rows[0].id;

      // Update insurance record
      const updateQuery = `
        UPDATE unit_insurances
        SET 
          insurance_status = 'deposited_to_owner',
          deposited_to_owner_id = $1,
          deposit_date = CURRENT_TIMESTAMP,
          deposit_receipt_id = $2,
          notes = CASE WHEN $3::TEXT IS NOT NULL THEN $3::TEXT ELSE notes END,
          notes_ar = CASE WHEN $4::TEXT IS NOT NULL THEN $4::TEXT ELSE notes_ar END,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $5
        RETURNING *
      `;
      const updateResult = await client.query<UnitInsurance>(updateQuery, [
        request.owner_id,
        receiptId,
        request.notes,
        request.notes_ar,
        insuranceId,
      ]);

      await client.query('COMMIT');

      // Send FCM notifications to building owners (non-blocking)
      try {
        const formattedAmount = new Intl.NumberFormat('en-US', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(parseFloat(insurance.insurance_amount.toString()));

        // Get all building owners
        const ownersQuery = `
          SELECT DISTINCT u.id, u.name
          FROM users u
          INNER JOIN building_owners bo ON bo.owner_id = u.id
          WHERE bo.building_id = $1 AND u.status = 'active'
        `;
        const ownersResult = await DatabaseService.query<{ id: string; name?: string }>(ownersQuery, [insurance.building_id]);

        if (ownersResult.rows.length > 0) {
          const ownerName = owner.name || 'المالك';
          const unitDisplay = details.unit_display_name || details.unit_number;

          // Send personalized notification to each owner
          const notificationPromises = ownersResult.rows.map(async (buildingOwner) => {
            if (buildingOwner.id === request.owner_id) {
              // Selected owner gets personalized message
              await FCMService.sendNotificationToUser(buildingOwner.id, {
                type: 'insurance_deposited',
                title: 'Insurance Deposited',
                title_ar: 'تم إيداع التأمين',
                body: `You have received insurance for ${details.building_name_ar} - ${unitDisplay}: ${formattedAmount} IQD`,
                body_ar: `تم استلامك تأمين لـ ${details.building_name_ar} - ${unitDisplay}: ${formattedAmount} دينار`,
                data: {
                  insurance_id: insuranceId,
                  building_id: insurance.building_id,
                  building_name: details.building_name_ar,
                  unit_number: details.unit_number,
                  floor_number: details.floor_number?.toString(),
                  owner_id: request.owner_id,
                  owner_name: ownerName,
                  amount: insurance.insurance_amount.toString(),
                },
              });
            } else {
              // Other owners get notification about the selected owner
              await FCMService.sendNotificationToUser(buildingOwner.id, {
                type: 'insurance_deposited',
                title: 'Insurance Deposited',
                title_ar: 'تم إيداع التأمين',
                body: `${ownerName} has received insurance for ${details.building_name_ar} - ${unitDisplay}: ${formattedAmount} IQD`,
                body_ar: `${ownerName} تم استلامه تأمين لـ ${details.building_name_ar} - ${unitDisplay}: ${formattedAmount} دينار`,
                data: {
                  insurance_id: insuranceId,
                  building_id: insurance.building_id,
                  building_name: details.building_name_ar,
                  unit_number: details.unit_number,
                  floor_number: details.floor_number?.toString(),
                  owner_id: request.owner_id,
                  owner_name: ownerName,
                  amount: insurance.insurance_amount.toString(),
                },
              });
            }
          });

          await Promise.all(notificationPromises);
        }
      } catch (error) {
        console.error('Error sending FCM notification for insurance deposit:', error);
        // Don't fail deposit if notification fails
      }

      // Return updated insurance with details
      const updated = await this.getInsuranceById(insuranceId);
      if (!updated) {
        throw new Error('Failed to retrieve updated insurance');
      }
      return updated;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Deposit all building insurances to owner (bulk operation)
   */
  static async depositBuildingInsurancesToOwner(
    buildingId: string,
    request: DepositBuildingInsurancesRequest
  ): Promise<{ count: number; total_amount: number }> {
    const client = await DatabaseService.getClient();
    try {
      await client.query('BEGIN');

      // Get all held and paid insurances for the building
      const insurancesQuery = `
        SELECT id, insurance_amount
        FROM unit_insurances
        WHERE building_id = $1 AND insurance_status = 'held' AND payment_status = 'paid'
      `;
      const insurancesResult = await client.query<{ id: string; insurance_amount: number }>(
        insurancesQuery,
        [buildingId]
      );

      if (insurancesResult.rows.length === 0) {
        await client.query('COMMIT');
        return { count: 0, total_amount: 0 };
      }

      // Verify owner exists
      const ownerQuery = `
        SELECT id, name FROM users WHERE id = $1 AND role = 'owner'
      `;
      const ownerResult = await client.query<{ id: string; name?: string }>(ownerQuery, [request.owner_id]);
      
      if (ownerResult.rows.length === 0) {
        throw new Error('Owner not found');
      }

      const owner = ownerResult.rows[0];
      let totalAmount = 0;
      const receiptIds: string[] = [];

      // Process each insurance
      for (const insurance of insurancesResult.rows) {
        // Get unit details
        const detailsQuery = `
          SELECT 
            b.name_ar as building_name_ar,
            u.unit_number,
            u.unit_display_name
          FROM buildings b
          INNER JOIN units u ON u.building_id = b.id
          WHERE u.id = (SELECT unit_id FROM unit_insurances WHERE id = $1)
        `;
        const detailsResult = await client.query<{
          building_name_ar: string;
          unit_number: string;
          unit_display_name?: string;
        }>(detailsQuery, [insurance.id]);

        const details = detailsResult.rows[0];

        // Generate receipt for each insurance
        const receiptNumber = await PaymentService.generateReceiptNumber();
        const receiptData = {
          type: 'insurance_deposit',
          building_name_ar: details.building_name_ar,
          unit_number: details.unit_number,
          unit_display_name: details.unit_display_name,
          insurance_amount: insurance.insurance_amount,
          owner_name: owner.name,
          deposit_date: new Date().toISOString(),
          notes: request.notes,
          notes_ar: request.notes_ar,
        };
        const receiptResult = await client.query<{ id: string }>(
          `INSERT INTO receipts (payment_id, receipt_number, receipt_type, amount, receipt_data) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
          [null, receiptNumber, 'insurance_deposit', insurance.insurance_amount, JSON.stringify(receiptData)]
        );

        receiptIds.push(receiptResult.rows[0].id);
        totalAmount += parseFloat(insurance.insurance_amount.toString());

        // Update insurance record
        await client.query(
          `UPDATE unit_insurances SET insurance_status = 'deposited_to_owner', deposited_to_owner_id = $1, deposit_date = CURRENT_TIMESTAMP, deposit_receipt_id = $2, notes = CASE WHEN $3::TEXT IS NOT NULL THEN $3::TEXT ELSE notes END, notes_ar = CASE WHEN $4::TEXT IS NOT NULL THEN $4::TEXT ELSE notes_ar END, updated_at = CURRENT_TIMESTAMP WHERE id = $5`,
          [request.owner_id, receiptResult.rows[0].id, request.notes, request.notes_ar, insurance.id]
        );
      }

      await client.query('COMMIT');

      // Send FCM notifications to all building owners (non-blocking)
      try {
        const formattedTotal = new Intl.NumberFormat('en-US', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(totalAmount);

        // Get building name
        const buildingQuery = `SELECT name_ar FROM buildings WHERE id = $1`;
        const buildingResult = await DatabaseService.query(buildingQuery, [buildingId]);
        const buildingName = buildingResult.rows[0]?.name_ar || 'مبنى';

        // Get all building owners
        const ownersQuery = `
          SELECT DISTINCT u.id, u.name
          FROM users u
          INNER JOIN building_owners bo ON bo.owner_id = u.id
          WHERE bo.building_id = $1 AND u.status = 'active'
        `;
        const ownersResult = await DatabaseService.query<{ id: string; name?: string }>(ownersQuery, [buildingId]);

        if (ownersResult.rows.length > 0) {
          const ownerName = owner.name || 'المالك';

          // Send personalized notification to each owner
          const notificationPromises = ownersResult.rows.map(async (buildingOwner) => {
            if (buildingOwner.id === request.owner_id) {
              // Selected owner gets personalized message
              await FCMService.sendNotificationToUser(buildingOwner.id, {
                type: 'insurance_deposited',
                title: 'Insurance Deposit',
                title_ar: 'إيداع تأمينات',
                body: `You have received ${insurancesResult.rows.length} insurances for ${buildingName}: ${formattedTotal} IQD`,
                body_ar: `تم استلامك ${insurancesResult.rows.length} تأمين لـ ${buildingName}: ${formattedTotal} دينار`,
                data: {
                  building_id: buildingId,
                  building_name: buildingName,
                  count: insurancesResult.rows.length.toString(),
                  amount: totalAmount.toString(),
                  owner_id: request.owner_id,
                  owner_name: ownerName,
                },
              });
            } else {
              // Other owners get notification about the selected owner
              await FCMService.sendNotificationToUser(buildingOwner.id, {
                type: 'insurance_deposited',
                title: 'Insurance Deposit',
                title_ar: 'إيداع تأمينات',
                body: `${ownerName} has received ${insurancesResult.rows.length} insurances for ${buildingName}: ${formattedTotal} IQD`,
                body_ar: `${ownerName} تم استلامه ${insurancesResult.rows.length} تأمين لـ ${buildingName}: ${formattedTotal} دينار`,
                data: {
                  building_id: buildingId,
                  building_name: buildingName,
                  count: insurancesResult.rows.length.toString(),
                  amount: totalAmount.toString(),
                  owner_id: request.owner_id,
                  owner_name: ownerName,
                },
              });
            }
          });

          await Promise.all(notificationPromises);
        }
      } catch (error) {
        console.error('Error sending FCM notification for bulk insurance deposit:', error);
        // Don't fail deposit if notification fails
      }

      return {
        count: insurancesResult.rows.length,
        total_amount: totalAmount,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Return insurance to tenant
   */
  static async returnToTenant(
    insuranceId: string,
    request: ReturnToTenantRequest
  ): Promise<UnitInsuranceWithDetails> {
    const client = await DatabaseService.getClient();
    try {
      await client.query('BEGIN');

      // Get insurance record with unit, building, renter details for receipt
      const insuranceQuery = `
        SELECT 
          ui.*,
          b.name_ar as building_name_ar,
          u.unit_number,
          u.unit_display_name,
          r.name as renter_name
        FROM unit_insurances ui
        INNER JOIN units u ON u.id = ui.unit_id
        INNER JOIN buildings b ON b.id = ui.building_id
        INNER JOIN leases l ON l.id = ui.lease_id
        LEFT JOIN renters r ON r.id = l.renter_id
        WHERE ui.id = $1
      `;
      const insuranceResult = await client.query<{
        id: string;
        unit_id: string;
        building_id: string;
        insurance_amount: number;
        insurance_status: string;
        payment_status: string;
        building_name_ar: string;
        unit_number: string;
        unit_display_name?: string;
        renter_name?: string;
      }>(insuranceQuery, [insuranceId]);

      if (insuranceResult.rows.length === 0) {
        throw new Error('Insurance not found');
      }

      const insurance = insuranceResult.rows[0];

      if (insurance.insurance_status === 'returned_to_tenant') {
        throw new Error('Insurance already returned to tenant');
      }

      if (insurance.payment_status !== 'paid') {
        throw new Error('Insurance must be paid before return');
      }

      // Create return receipt
      const receiptNumber = await PaymentService.generateReceiptNumber();
      const receiptData = {
        type: 'insurance_return',
        building_name_ar: insurance.building_name_ar,
        unit_number: insurance.unit_number,
        unit_display_name: insurance.unit_display_name,
        renter_name: insurance.renter_name,
        insurance_amount: insurance.insurance_amount,
        return_date: new Date().toISOString(),
        notes: request.notes,
        notes_ar: request.notes_ar,
      };
      const receiptResult = await client.query<{ id: string }>(
        `INSERT INTO receipts (payment_id, receipt_number, receipt_type, amount, receipt_data) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [null, receiptNumber, 'insurance_return', insurance.insurance_amount, JSON.stringify(receiptData)]
      );
      const returnReceiptId = receiptResult.rows[0].id;

      // Update insurance record
      const updateQuery = `
        UPDATE unit_insurances
        SET 
          insurance_status = 'returned_to_tenant',
          return_date = CURRENT_TIMESTAMP,
          return_receipt_id = $1,
          notes = CASE WHEN $2::TEXT IS NOT NULL THEN $2::TEXT ELSE notes END,
          notes_ar = CASE WHEN $3::TEXT IS NOT NULL THEN $3::TEXT ELSE notes_ar END,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $4
        RETURNING *
      `;
      await client.query(updateQuery, [returnReceiptId, request.notes, request.notes_ar, insuranceId]);

      await client.query('COMMIT');

      // Return updated insurance with details
      const updated = await this.getInsuranceById(insuranceId);
      if (!updated) {
        throw new Error('Failed to retrieve updated insurance');
      }
      return updated;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Sync insurance from lease (create or update)
   */
  static async syncInsuranceFromLease(leaseId: string): Promise<UnitInsurance> {
    const client = await DatabaseService.getClient();
    try {
      await client.query('BEGIN');

      // Get lease with unit and building info
      // Check payment status more accurately - if ANY payment exists for this lease, consider insurance as potentially paid
      // We'll mark as 'paid' if there are any payment_transactions OR if there's a payment with payment_type='insurance' that's paid
      const leaseQuery = `
        SELECT 
          l.id as lease_id,
          l.unit_id,
          l.insurance_amount,
          l.status as lease_status,
          u.building_id,
          CASE 
            WHEN EXISTS (
              SELECT 1 FROM payment_transactions pt
              INNER JOIN payments p ON p.id = pt.payment_id
              WHERE p.lease_id = l.id
            ) OR EXISTS (
              SELECT 1 FROM payments p
              WHERE p.lease_id = l.id 
                AND p.payment_type = 'insurance' 
                AND p.status = 'paid'
            ) THEN 'paid'
            ELSE 'unpaid'
          END as payment_status
        FROM leases l
        INNER JOIN units u ON u.id = l.unit_id
        WHERE l.id = $1
      `;
      const leaseResult = await client.query<{
        lease_id: string;
        unit_id: string;
        insurance_amount: number;
        lease_status: string;
        building_id: string;
        payment_status: PaymentStatus;
      }>(leaseQuery, [leaseId]);

      if (leaseResult.rows.length === 0) {
        throw new Error('Lease not found');
      }

      const lease = leaseResult.rows[0];

      // If no insurance amount, delete existing insurance record if any
      if (!lease.insurance_amount || parseFloat(lease.insurance_amount.toString()) <= 0) {
        await client.query('DELETE FROM unit_insurances WHERE lease_id = $1', [leaseId]);
        await client.query('COMMIT');
        return null as any;
      }

      // Check if insurance record exists
      const existingQuery = `
        SELECT * FROM unit_insurances WHERE lease_id = $1
      `;
      const existingResult = await client.query<UnitInsurance>(existingQuery, [leaseId]);

      if (existingResult.rows.length > 0) {
        // Update existing
        const updateQuery = `
          UPDATE unit_insurances
          SET 
            insurance_amount = $1,
            payment_status = $2,
            updated_at = CURRENT_TIMESTAMP
          WHERE lease_id = $3
          RETURNING *
        `;
        const updateResult = await client.query<UnitInsurance>(updateQuery, [
          lease.insurance_amount,
          lease.payment_status,
          leaseId,
        ]);
        await client.query('COMMIT');
        return updateResult.rows[0];
      } else {
        // Create new
        const insertQuery = `
          INSERT INTO unit_insurances (
            lease_id,
            unit_id,
            building_id,
            insurance_amount,
            payment_status,
            insurance_status
          )
          VALUES ($1, $2, $3, $4, $5, 'held')
          RETURNING *
        `;
        const insertResult = await client.query<UnitInsurance>(insertQuery, [
          lease.lease_id,
          lease.unit_id,
          lease.building_id,
          lease.insurance_amount,
          lease.payment_status,
        ]);
        await client.query('COMMIT');
        return insertResult.rows[0];
      }
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get all deposits for a specific owner
   */
  static async getOwnerDeposits(ownerId: string): Promise<UnitInsuranceWithDetails[]> {
    const query = `
      SELECT 
        ui.*,
        u.unit_number,
        u.unit_display_name,
        u.unit_type,
        u.unit_type_ar,
        b.name_ar as building_name_ar,
        rec.id as receipt_id,
        rec.receipt_number,
        rec.amount as receipt_amount,
        rec.issued_date as receipt_issued_date
      FROM unit_insurances ui
      INNER JOIN units u ON u.id = ui.unit_id
      INNER JOIN buildings b ON b.id = ui.building_id
      LEFT JOIN receipts rec ON rec.id = ui.deposit_receipt_id
      WHERE ui.deposited_to_owner_id = $1
        AND ui.insurance_status = 'deposited_to_owner'
      ORDER BY ui.deposit_date DESC
    `;

    const result = await DatabaseService.query<UnitInsurance & {
      unit_number: string;
      unit_display_name?: string;
      unit_type: string;
      unit_type_ar: string;
      building_name_ar: string;
      receipt_id?: string;
      receipt_number?: string;
      receipt_amount?: number;
      receipt_issued_date?: Date;
    }>(query, [ownerId]);

    return result.rows.map(row => ({
      id: row.id,
      lease_id: row.lease_id,
      unit_id: row.unit_id,
      building_id: row.building_id,
      insurance_amount: parseFloat(row.insurance_amount.toString()),
      payment_status: row.payment_status,
      insurance_status: row.insurance_status,
      deposited_to_owner_id: row.deposited_to_owner_id || undefined,
      deposit_date: row.deposit_date || undefined,
      return_date: row.return_date || undefined,
      deposit_receipt_id: row.deposit_receipt_id || undefined,
      notes: row.notes || undefined,
      notes_ar: row.notes_ar || undefined,
      created_at: row.created_at,
      updated_at: row.updated_at,
      unit: {
        id: row.unit_id,
        unit_number: row.unit_number,
        unit_display_name: row.unit_display_name,
        unit_type: row.unit_type as any,
        unit_type_ar: row.unit_type_ar,
      },
      building: {
        id: row.building_id,
        name_ar: row.building_name_ar,
      },
      deposit_receipt: row.deposit_receipt_id && row.receipt_id ? {
        id: row.receipt_id,
        receipt_number: row.receipt_number || '',
        amount: parseFloat((row.receipt_amount || 0).toString()),
        issued_date: row.receipt_issued_date || new Date(),
      } : undefined,
    }));
  }

}

