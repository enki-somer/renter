import { DatabaseService } from './database.service';
import { ContractService } from './contract.service';
import { WhatsAppService } from './whatsapp.service';
import { InsuranceService } from './insurance.service';
import { FCMService } from './fcm.service';
import { PaymentService } from './payment.service';
import { emitSocketEvent } from '../utils/socket';
import {
  Renter,
  RenterResponse,
  Lease,
  CreateRenterRequest,
  UpdateRenterRequest,
  CreateLeaseRequest,
  UpdateLeaseRequest,
} from '../types';

export class RenterService {
  /**
   * Calendar month/year from a date-only ISO string (YYYY-MM-DD), matching how the UI filters payments.
   * Avoids timezone shifts from Date#getMonth() when the client sends "YYYY-MM-DD".
   */
  private static calendarMonthYearFromIsoDate(iso: string | undefined | null): { month: number; year: number } | null {
    if (!iso) return null;
    const datePart = String(iso).trim().split('T')[0];
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart);
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      if (year > 0 && month >= 1 && month <= 12) return { month, year };
    }
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return { month: d.getUTCMonth() + 1, year: d.getUTCFullYear() };
  }

  // Helper method to convert base64 to Buffer
  private static base64ToBuffer(base64String: string): Buffer {
    // Remove data URL prefix if present (e.g., "data:image/jpeg;base64,")
    const base64Data = base64String.replace(/^data:image\/[a-z]+;base64,/, '');
    return Buffer.from(base64Data, 'base64');
  }

  // Helper method to convert Buffer to base64 data URL
  private static bufferToBase64(buffer: Buffer, mimeType: string): string {
    if (!buffer || !mimeType) {
      return '';
    }
    const base64 = buffer.toString('base64');
    return `data:${mimeType};base64,${base64}`;
  }

  // Renter CRUD operations
  static async createRenter(data: CreateRenterRequest): Promise<RenterResponse> {
    const dbClient = await DatabaseService.getClient();
    
    try {
      await dbClient.query('BEGIN');

      let userId: string | null = null;

      // Create user account if username and password are provided
      if (data.username && data.password) {
        const bcrypt = require('bcryptjs');
        const passwordHash = await bcrypt.hash(data.password, 10);

        const createUserQuery = `
          INSERT INTO users (email_or_phone, password_hash, role, status, name, phone)
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING id
        `;
        
        const userResult = await dbClient.query(createUserQuery, [
          data.username,
          passwordHash,
          'tenant',
          'active',
          data.name,
          data.phone || null,
        ]);

        userId = userResult.rows[0].id;
      }

      const query = `
        INSERT INTO renters (
          name, phone, email, national_id, 
          address, address_ar, emergency_contact_name, 
          emergency_contact_phone, notes, notes_ar,
          profile_picture, profile_picture_mime_type, user_id, documents
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        RETURNING *
      `;
      
      // Convert base64 to Buffer if profile picture is provided
      let profilePictureBuffer: Buffer | null = null;
      if (data.profile_picture) {
        profilePictureBuffer = this.base64ToBuffer(data.profile_picture);
      }
      
      const values = [
        data.name,
        data.phone || null,
        data.email || null,
        data.national_id || null,
        data.address || null,
        data.address_ar || null,
        data.emergency_contact_name || null,
        data.emergency_contact_phone || null,
        data.notes || null,
        data.notes_ar || null,
        profilePictureBuffer,
        data.profile_picture_mime_type || null,
        userId,
        data.documents ? JSON.stringify(data.documents) : '[]',
      ];

      const result = await dbClient.query<Renter>(query, values);
      const renter = result.rows[0];

      await dbClient.query('COMMIT');
      
      // Convert Buffer to base64 for API response
      return {
        ...renter,
        profile_picture: renter.profile_picture && renter.profile_picture_mime_type 
          ? this.bufferToBase64(renter.profile_picture, renter.profile_picture_mime_type)
          : undefined,
        profile_picture_mime_type: renter.profile_picture_mime_type || undefined,
        documents: renter.documents || [],
      };
    } catch (error) {
      await dbClient.query('ROLLBACK');
      throw error;
    } finally {
      dbClient.release();
    }
  }

  static async getAllRenters(): Promise<RenterResponse[]> {
    const query = `
      SELECT r.*,
             r.deleted_at,
             l.id as active_lease_id,
             l.rent_amount,
             l.rent_type,
             l.rent_type_ar,
             l.lease_start_date,
             l.lease_end_date,
             l.status as lease_status,
             l.status_ar as lease_status_ar,
             l.insurance_amount,
             u.unit_number,
             u.unit_display_name,
             u.unit_type,
             u.unit_type_ar,
             f.floor_number,
             b.name as building_name,
             b.name_ar as building_name_ar,
             CASE 
               WHEN l.id IS NOT NULL AND l.insurance_amount > 0 THEN
                 CASE 
                   WHEN EXISTS (
                     SELECT 1 FROM payments p 
                     WHERE p.lease_id = l.id 
                     AND p.payment_type = 'insurance'
                     AND p.status = 'paid'
                   ) THEN false
                   ELSE true
                 END
               ELSE false
             END as has_unpaid_insurance,
             CASE 
               WHEN l.id IS NOT NULL AND l.lease_end_date IS NOT NULL 
                 AND l.lease_end_date >= CURRENT_DATE 
                 AND l.lease_end_date <= CURRENT_DATE + INTERVAL '3 days' 
               THEN true 
               ELSE false 
             END as lease_ending_soon,
             ll.id as last_lease_id,
             ll.status as last_lease_status,
             ll.status_ar as last_lease_status_ar,
             lu.unit_number as last_unit_number,
             lu.unit_display_name as last_unit_display_name,
             lu.unit_type as last_unit_type,
             lu.unit_type_ar as last_unit_type_ar,
             lf.floor_number as last_floor_number,
             lb.name as last_building_name,
             lb.name_ar as last_building_name_ar
      FROM renters r
      LEFT JOIN leases l ON r.id = l.renter_id AND l.status = 'active'
      LEFT JOIN units u ON l.unit_id = u.id
      LEFT JOIN floors f ON u.floor_id = f.id
      LEFT JOIN buildings b ON u.building_id = b.id
      LEFT JOIN LATERAL (
        SELECT id, unit_id, status, status_ar
        FROM leases
        WHERE renter_id = r.id AND status != 'active'
        ORDER BY created_at DESC
        LIMIT 1
      ) ll ON l.id IS NULL
      LEFT JOIN units lu ON ll.unit_id = lu.id
      LEFT JOIN floors lf ON lu.floor_id = lf.id
      LEFT JOIN buildings lb ON lu.building_id = lb.id
      ORDER BY r.deleted_at NULLS FIRST, r.created_at DESC
    `;
    
    const result = await DatabaseService.query(query);
    
    // Convert Buffer to base64 for API responses and structure the data
    return result.rows.map(row => ({
      id: row.id,
      name: row.name,
      phone: row.phone,
      email: row.email,
      national_id: row.national_id,
      address: row.address,
      address_ar: row.address_ar,
      emergency_contact_name: row.emergency_contact_name,
      emergency_contact_phone: row.emergency_contact_phone,
      notes: row.notes,
      notes_ar: row.notes_ar,
      profile_picture: row.profile_picture && row.profile_picture_mime_type 
        ? this.bufferToBase64(row.profile_picture, row.profile_picture_mime_type)
        : undefined,
      profile_picture_mime_type: row.profile_picture_mime_type || undefined,
      documents: row.documents || [],
      user_id: row.user_id,
      deleted_at: row.deleted_at || null,
      created_at: row.created_at,
      updated_at: row.updated_at,
      // Active lease information
      active_lease: row.active_lease_id ? {
        id: row.active_lease_id,
        rent_amount: row.rent_amount,
        rent_type: row.rent_type,
        rent_type_ar: row.rent_type_ar,
        lease_start_date: row.lease_start_date,
        lease_end_date: row.lease_end_date,
        status: row.lease_status,
        status_ar: row.lease_status_ar,
        insurance_amount: row.insurance_amount,
        has_unpaid_insurance: row.has_unpaid_insurance,
        lease_ending_soon: row.lease_ending_soon || false,
        unit: {
          unit_number: row.unit_number,
          unit_display_name: row.unit_display_name,
          unit_type: row.unit_type,
          unit_type_ar: row.unit_type_ar,
          floor_number: row.floor_number,
          building_name: row.building_name,
          building_name_ar: row.building_name_ar,
        }
      } : null,
      // Most recent non-active lease (expired / cancelled / terminated)
      last_lease: row.last_lease_id ? {
        id: row.last_lease_id,
        status: row.last_lease_status,
        status_ar: row.last_lease_status_ar,
        unit: row.last_unit_number ? {
          unit_number: row.last_unit_number,
          unit_display_name: row.last_unit_display_name,
          unit_type: row.last_unit_type,
          unit_type_ar: row.last_unit_type_ar,
          floor_number: row.last_floor_number,
          building_name: row.last_building_name,
          building_name_ar: row.last_building_name_ar,
        } : undefined,
      } : null,
    }));
  }

  static async getRenterById(id: string): Promise<RenterResponse | null> {
    const query = `SELECT * FROM renters WHERE id = $1`;
    const result = await DatabaseService.query<Renter>(query, [id]);
    
    if (!result.rows[0]) {
      return null;
    }
    
    const renter = result.rows[0];
    
    // Convert Buffer to base64 for API response
    return {
      ...renter,
      profile_picture: renter.profile_picture && renter.profile_picture_mime_type 
        ? this.bufferToBase64(renter.profile_picture, renter.profile_picture_mime_type)
        : undefined,
      profile_picture_mime_type: renter.profile_picture_mime_type || undefined,
      documents: renter.documents || [],
      user_id: renter.user_id,
    };
  }

  static async updateRenter(id: string, data: UpdateRenterRequest): Promise<RenterResponse | null> {
    const dbClient = await DatabaseService.getClient();
    
    try {
      await dbClient.query('BEGIN');

      // Get current renter to check if user_id exists
      const currentRenter = await this.getRenterById(id);
      if (!currentRenter) {
        await dbClient.query('ROLLBACK');
        return null;
      }

      // Handle user account creation/update if username/password provided
      const { username, password, ...renterData } = data;
      let userId = currentRenter.user_id;

      if (username || password) {
        const bcrypt = require('bcryptjs');
        
        if (currentRenter.user_id) {
          // Update existing user account
          if (password) {
            const passwordHash = await bcrypt.hash(password, 10);
            await dbClient.query(
              `UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
              [passwordHash, currentRenter.user_id]
            );
          }
          if (username && username !== currentRenter.user_id) {
            // Check if username already exists
            const existingUser = await dbClient.query(
              `SELECT id FROM users WHERE email_or_phone = $1 AND id != $2`,
              [username, currentRenter.user_id]
            );
            if (existingUser.rows.length > 0) {
              await dbClient.query('ROLLBACK');
              throw new Error('Username already exists');
            }
            await dbClient.query(
              `UPDATE users SET email_or_phone = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
              [username, currentRenter.user_id]
            );
          }
        } else if (username && password) {
          // Create new user account
          const passwordHash = await bcrypt.hash(password, 10);
          const createUserQuery = `
            INSERT INTO users (email_or_phone, password_hash, role, status, name, phone)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id
          `;
          
          const userResult = await dbClient.query(createUserQuery, [
            username,
            passwordHash,
            'tenant',
            'active',
            renterData.name || currentRenter.name,
            renterData.phone || currentRenter.phone || null,
          ]);

          userId = userResult.rows[0].id;
        }
      }

      // Update renter fields
      const fields: string[] = [];
      const values: any[] = [];
      let paramCount = 1;

      // Build dynamic update query (excluding username/password)
      Object.entries(renterData).forEach(([key, value]) => {
        if (value !== undefined && key !== 'username' && key !== 'password') {
          if (key === 'profile_picture' && value) {
            fields.push(`profile_picture = $${paramCount++}`);
            values.push(this.base64ToBuffer(value as string));
          } else if (key === 'documents') {
            fields.push(`documents = $${paramCount++}`);
            values.push(JSON.stringify(value));
          } else {
            fields.push(`${key} = $${paramCount++}`);
            values.push(value);
          }
        }
      });

      // Add user_id if it was created/updated
      if (userId !== currentRenter.user_id) {
        fields.push(`user_id = $${paramCount++}`);
        values.push(userId);
      }

      if (fields.length > 0) {
        fields.push(`updated_at = CURRENT_TIMESTAMP`);
        values.push(id);

        const query = `
          UPDATE renters 
          SET ${fields.join(', ')}
          WHERE id = $${paramCount}
          RETURNING *
        `;

        const result = await dbClient.query<Renter>(query, values);
        
        if (!result.rows[0]) {
          await dbClient.query('ROLLBACK');
          return null;
        }
      }

      await dbClient.query('COMMIT');
      
      // Return updated renter
      return this.getRenterById(id);
    } catch (error) {
      await dbClient.query('ROLLBACK');
      throw error;
    } finally {
      dbClient.release();
    }
  }

  static async deleteRenter(id: string): Promise<boolean> {
    const dbClient = await DatabaseService.getClient();
    try {
      await dbClient.query('BEGIN');

      // Detect case: does the renter have any lease?
      const leaseResult = await dbClient.query(
        `SELECT id FROM leases WHERE renter_id = $1 LIMIT 1`,
        [id]
      );

      if (leaseResult.rowCount && leaseResult.rowCount > 0) {
        // Case A / Case B: has a lease → mark all leases as cancelled + soft-delete renter
        await dbClient.query(
          `UPDATE leases SET status = 'cancelled', status_ar = 'عقد مفسوخ', updated_at = NOW()
           WHERE renter_id = $1`,
          [id]
        );
        await dbClient.query(
          `UPDATE renters SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1`,
          [id]
        );
      } else {
        // Case C: no lease → hard delete immediately
        await dbClient.query(`DELETE FROM renters WHERE id = $1`, [id]);
      }

      await dbClient.query('COMMIT');
      return true;
    } catch (error) {
      await dbClient.query('ROLLBACK');
      throw error;
    } finally {
      dbClient.release();
    }
  }

  static async purgeExpiredRenters(): Promise<number> {
    const result = await DatabaseService.query(
      `DELETE FROM renters WHERE deleted_at IS NOT NULL AND deleted_at < NOW() - INTERVAL '60 days'`
    );
    return result.rowCount ?? 0;
  }

  // Get renter by user_id (for tenant authentication)
  static async getRenterByUserId(userId: string): Promise<RenterResponse | null> {
    const query = `SELECT * FROM renters WHERE user_id = $1`;
    const result = await DatabaseService.query<Renter>(query, [userId]);
    
    if (!result.rows[0]) {
      return null;
    }
    
    const renter = result.rows[0];
    
    // Convert Buffer to base64 for API response
    return {
      ...renter,
      profile_picture: renter.profile_picture && renter.profile_picture_mime_type 
        ? this.bufferToBase64(renter.profile_picture, renter.profile_picture_mime_type)
        : undefined,
      profile_picture_mime_type: renter.profile_picture_mime_type || undefined,
      documents: renter.documents || [],
    };
  }

  // Lease CRUD operations
  static async createLease(data: CreateLeaseRequest): Promise<Lease> {
    // Determine payment type and regular rent amount
    const paymentType = data.payment_type || 'basic';
    const regularRentAmount = data.regular_rent_amount ?? data.rent_amount;
    // For backward compatibility, rent_amount should equal regular_rent_amount
    const rentAmount = regularRentAmount;
    
    // Calculate pro-rata if actual_move_in_date is provided
    let prorataAmount: number | null = null;
    let prorataDays: number | null = null;
    let prorataWaived = false;

    if (data.actual_move_in_date) {
      const moveInDate = new Date(data.actual_move_in_date);
      const leaseStartDate = new Date(data.lease_start_date);

      // Only calculate if move-in is before lease start
      if (moveInDate < leaseStartDate) {
        if (data.prorata_waived) {
          prorataWaived = true;
          if (data.prorata_days !== undefined && data.prorata_days !== null) {
            prorataDays = data.prorata_days;
          } else {
            const diffTime = leaseStartDate.getTime() - moveInDate.getTime();
            prorataDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          }
          prorataAmount = 0;
        } else {
          if (data.prorata_days !== undefined && data.prorata_days !== null) {
            prorataDays = data.prorata_days;
          } else {
            const diffTime = leaseStartDate.getTime() - moveInDate.getTime();
            prorataDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          }

          if (data.prorata_amount !== undefined && data.prorata_amount !== null) {
            prorataAmount = data.prorata_amount;
          } else {
            const dailyRate = rentAmount / 30;
            prorataAmount = Math.round(dailyRate * (prorataDays || 0) * 100) / 100;
          }
        }
      }
    }

    const query = `
      INSERT INTO leases (
        unit_id, renter_id, rent_amount, rent_type, rent_type_ar,
        security_deposit, insurance_amount, services_fee, lease_start_date, lease_end_date, 
        payment_day, status, status_ar, contract_file, notes, notes_ar,
        payment_type, promotional_rent_amount, promotional_period_months, regular_rent_amount,
        actual_move_in_date, prorata_amount, prorata_days, prorata_waived
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)
      RETURNING *
    `;

    const values = [
      data.unit_id,
      data.renter_id,
      rentAmount,
      data.rent_type || 'monthly',
      data.rent_type_ar || 'شهري',
      data.security_deposit || 0,
      data.insurance_amount || 0,
      data.services_fee || null,
      data.lease_start_date,
      data.lease_end_date || null,
      data.payment_day || 1,
      data.status || 'active',
      data.status_ar || 'نشط',
      data.contract_file || null,
      data.notes || null,
      data.notes_ar || null,
      paymentType,
      data.promotional_rent_amount || null,
      data.promotional_period_months || null,
      regularRentAmount,
      data.actual_move_in_date || null,
      prorataAmount,
      prorataDays,
      prorataWaived,
    ];

    const result = await DatabaseService.query<Lease>(query, values);
    const newLease = result.rows[0];

    // Generate and store contract data
    try {
      const contractData = await ContractService.generateContractData(newLease.id);
      await ContractService.storeContractData(newLease.id, contractData);
      
      // Also generate HTML contract
      const { ContractHTMLService } = await import('./contract-html.service');
      await ContractHTMLService.generateFilledHTML(newLease.id);
    } catch (error) {
      console.error('Error generating contract data:', error);
      // Don't fail the lease creation if contract generation fails
    }

    // If promotional lease, create promotional payments automatically
    if (paymentType === 'promotional' && data.promotional_rent_amount && data.promotional_period_months) {
      try {
        // Get admin info from request if available (passed via optional parameter)
        const adminId = (data as any).admin_id || null;
        const adminName = (data as any).admin_name || 'مدير النظام';
        
        await PaymentService.recordPromotionalPayments(
          newLease.id,
          adminId,
          adminName
        );
      } catch (error) {
        console.error('Error creating promotional payments:', error);
        // Don't fail the lease creation if promotional payment creation fails
        // Log the error but continue
      }
    }

    // Send WhatsApp welcome message (non-blocking)
    try {
      const leaseDetails = await this.getLeaseById(newLease.id);
      if (leaseDetails && (leaseDetails as any).renter_phone) {
        const leaseStartDate = typeof newLease.lease_start_date === 'string' 
          ? newLease.lease_start_date 
          : (newLease.lease_start_date as Date).toISOString().split('T')[0];
        const leaseEndDate = newLease.lease_end_date 
          ? (typeof newLease.lease_end_date === 'string' 
              ? newLease.lease_end_date 
              : (newLease.lease_end_date as Date).toISOString().split('T')[0])
          : null;
        
        await WhatsAppService.sendLeaseWelcomeMessage(
          (leaseDetails as any).renter_phone,
          (leaseDetails as any).renter_name,
          (leaseDetails as any).unit_number,
          (leaseDetails as any).building_name || '',
          (leaseDetails as any).building_name_ar || '',
          leaseStartDate,
          leaseEndDate,
          parseFloat(newLease.rent_amount.toString()),
          newLease.payment_day,
          parseFloat((newLease.security_deposit || 0).toString()),
          newLease.rent_type,
          newLease.rent_type_ar
        );
      }
    } catch (error) {
      console.error('Error sending WhatsApp welcome message:', error);
      // Don't fail the lease creation if WhatsApp fails
    }

    // Emit socket event for lease creation (non-blocking)
    try {
      // Get unit and building information
      const unitQuery = `
        SELECT u.building_id, b.name_ar as building_name_ar, u.unit_number
        FROM units u
        JOIN buildings b ON b.id = u.building_id
        WHERE u.id = $1
      `;
      const unitResult = await DatabaseService.query(unitQuery, [data.unit_id]);
      
      if (unitResult.rows.length > 0) {
        const unit = unitResult.rows[0];
        const buildingId = unit.building_id;
        
        // Get collector IDs for this building
        const collectorQuery = `
          SELECT collector_id
          FROM collector_buildings
          WHERE building_id = $1
        `;
        const collectorResult = await DatabaseService.query(collectorQuery, [buildingId]);
        const collectorIds = collectorResult.rows.map(row => row.collector_id);
        
        // Get renter information
        const renterQuery = `
          SELECT name, phone
          FROM renters
          WHERE id = $1
        `;
        const renterResult = await DatabaseService.query(renterQuery, [data.renter_id]);
        const renter = renterResult.rows.length > 0 ? renterResult.rows[0] : null;
        
        // Emit socket event
        emitSocketEvent('lease_created', {
          lease_id: newLease.id,
          unit_id: data.unit_id,
          building_id: buildingId,
          building_name_ar: unit.building_name_ar,
          unit_number: unit.unit_number,
          renter_id: data.renter_id,
          renter_name: renter?.name || null,
          renter_phone: renter?.phone || null,
          collector_ids: collectorIds,
          rent_amount: parseFloat(newLease.rent_amount.toString()),
          rent_type: newLease.rent_type,
          rent_type_ar: newLease.rent_type_ar,
          lease_start_date: typeof newLease.lease_start_date === 'string' 
            ? newLease.lease_start_date 
            : (newLease.lease_start_date as Date).toISOString(),
          lease_end_date: newLease.lease_end_date 
            ? (typeof newLease.lease_end_date === 'string' 
                ? newLease.lease_end_date 
                : (newLease.lease_end_date as Date).toISOString())
            : null,
          created_at: typeof newLease.created_at === 'string' 
            ? newLease.created_at 
            : (newLease.created_at as Date).toISOString(),
        });
      }
    } catch (error) {
      console.error('Error emitting lease_created socket event:', error);
      // Don't fail the lease creation if socket emission fails
    }

    // Sync insurance record (non-blocking)
    try {
      if (newLease.insurance_amount && parseFloat(newLease.insurance_amount.toString()) > 0) {
        await InsuranceService.syncInsuranceFromLease(newLease.id);
      }
    } catch (error) {
      console.error('Error syncing insurance from lease:', error);
      // Don't fail the lease creation if insurance sync fails
    }

    // Record pro-rata payment if applicable (non-blocking)
    if (prorataAmount && prorataAmount > 0 && prorataDays && prorataDays > 0) {
      try {
        const adminQuery = `
          SELECT id, name
          FROM users
          WHERE role = 'admin' AND status = 'active'
          LIMIT 1
        `;
        const adminResult = await DatabaseService.query<{ id: string; name?: string }>(adminQuery);
        const admin = adminResult.rows[0];

        if (admin) {
          const cal = RenterService.calendarMonthYearFromIsoDate(data.actual_move_in_date);
          if (cal) {
            await PaymentService.recordProrataPayment(
              newLease.id,
              prorataAmount,
              'cash',
              admin.id,
              admin.name || 'Admin',
              cal.month,
              cal.year,
              prorataDays,
              undefined
            );
          }
        }
      } catch (error) {
        console.error('Error recording pro-rata payment:', error);
      }
    }

    // Documentation receipt when early move-in prorata is waived (non-blocking)
    if (prorataWaived && prorataDays && prorataDays > 0) {
      try {
        const adminQuery = `
          SELECT id, name
          FROM users
          WHERE role = 'admin' AND status = 'active'
          LIMIT 1
        `;
        const adminResult = await DatabaseService.query<{ id: string; name?: string }>(adminQuery);
        const admin = adminResult.rows[0];

        if (admin) {
          const cal = RenterService.calendarMonthYearFromIsoDate(data.actual_move_in_date);
          if (cal) {
            const wouldHaveBeen = Math.round((rentAmount / 30) * prorataDays * 100) / 100;

            await PaymentService.recordProrataWaiverReceipt(
              newLease.id,
              prorataDays,
              wouldHaveBeen,
              admin.id,
              admin.name || 'Admin',
              cal.month,
              cal.year
            );
          }
        }
      } catch (error) {
        console.error('Error recording prorata waiver receipt:', error);
      }
    }

    // Send FCM notification to building owners (non-blocking)
    try {
      const unitQuery = `
        SELECT u.building_id, u.unit_number, b.name_ar as building_name_ar
        FROM units u
        JOIN buildings b ON b.id = u.building_id
        WHERE u.id = $1
      `;
      const unitResult = await DatabaseService.query(unitQuery, [data.unit_id]);
      
      if (unitResult.rows.length > 0) {
        const unit = unitResult.rows[0];
        const formattedRent = new Intl.NumberFormat('en-US', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(parseFloat(newLease.rent_amount.toString()));

        await FCMService.sendNotificationToOwners(unit.building_id, {
          type: 'lease_created',
          title: 'New Lease',
          title_ar: 'عقد إيجار جديد',
          body: `${unit.building_name_ar} - ${unit.unit_number}: ${formattedRent} دينار/${newLease.rent_type_ar}`,
          body_ar: `${unit.building_name_ar} - ${unit.unit_number}: ${formattedRent} دينار/${newLease.rent_type_ar}`,
          data: {
            lease_id: newLease.id,
            unit_id: data.unit_id,
            unit_number: unit.unit_number,
            building_id: unit.building_id,
            building_name: unit.building_name_ar,
            amount: newLease.rent_amount.toString(),
            rent_type: newLease.rent_type_ar,
          },
        });
      }
    } catch (error) {
      console.error('Error sending FCM notification for new lease:', error);
      // Don't fail the lease creation if FCM fails
    }

    return newLease;
  }

  static async getAllLeases(): Promise<Lease[]> {
    const query = `
      SELECT l.*, 
             r.name as renter_name, r.phone as renter_phone,
             u.unit_number, u.unit_type, u.unit_type_ar,
             f.floor_number,
             b.name as building_name, b.name_ar as building_name_ar
      FROM leases l
      JOIN renters r ON l.renter_id = r.id
      JOIN units u ON l.unit_id = u.id
      JOIN floors f ON u.floor_id = f.id
      JOIN buildings b ON u.building_id = b.id
      ORDER BY l.created_at DESC
    `;
    
    const result = await DatabaseService.query(query);
    return result.rows;
  }

  static async getLeaseById(id: string): Promise<Lease | null> {
    const query = `
      SELECT l.*, 
             r.name as renter_name, r.phone as renter_phone,
             u.unit_number, u.unit_type, u.unit_type_ar,
             f.floor_number,
             b.name as building_name, b.name_ar as building_name_ar
      FROM leases l
      JOIN renters r ON l.renter_id = r.id
      JOIN units u ON l.unit_id = u.id
      JOIN floors f ON u.floor_id = f.id
      JOIN buildings b ON u.building_id = b.id
      WHERE l.id = $1
    `;
    
    const result = await DatabaseService.query(query, [id]);
    return result.rows[0] || null;
  }

  static async getLeasesByUnitId(unitId: string): Promise<Lease[]> {
    console.log(`🔍 getLeasesByUnitId called for unitId: ${unitId}`);
    
    const query = `
      SELECT l.*, 
             r.name as renter_name, r.phone as renter_phone
      FROM leases l
      JOIN renters r ON l.renter_id = r.id
      WHERE l.unit_id = $1
      ORDER BY l.created_at DESC
    `;
    
    const result = await DatabaseService.query(query, [unitId]);
    console.log(`📊 Found ${result.rows.length} leases for unit ${unitId}:`, result.rows);
    
    return result.rows;
  }

  static async getLeasesByRenterId(renterId: string): Promise<Lease[]> {
    const query = `
      SELECT l.*, 
             u.unit_number, u.unit_type, u.unit_type_ar,
             f.floor_number,
             b.name as building_name, b.name_ar as building_name_ar
      FROM leases l
      JOIN units u ON l.unit_id = u.id
      JOIN floors f ON u.floor_id = f.id
      JOIN buildings b ON u.building_id = b.id
      WHERE l.renter_id = $1
      ORDER BY l.created_at DESC
    `;
    
    const result = await DatabaseService.query(query, [renterId]);
    return result.rows;
  }

  static async updateLease(id: string, data: UpdateLeaseRequest): Promise<Lease | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    // Handle payment type update logic
    if (data.payment_type !== undefined) {
      fields.push(`payment_type = $${paramCount++}`);
      values.push(data.payment_type);
      
      // If switching to basic, clear promotional fields
      if (data.payment_type === 'basic') {
        fields.push(`promotional_rent_amount = $${paramCount++}`);
        values.push(null);
        fields.push(`promotional_period_months = $${paramCount++}`);
        values.push(null);
      }
    }
    
    // Handle regular_rent_amount (use rent_amount if regular_rent_amount not provided)
    if (data.regular_rent_amount !== undefined) {
      fields.push(`regular_rent_amount = $${paramCount++}`);
      values.push(data.regular_rent_amount);
    } else if (data.rent_amount !== undefined) {
      // If rent_amount is updated but regular_rent_amount is not, update regular_rent_amount too
      fields.push(`regular_rent_amount = $${paramCount++}`);
      values.push(data.rent_amount);
    }

    // Build dynamic update query for other fields
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && 
          key !== 'payment_type' && 
          key !== 'regular_rent_amount' && 
          key !== 'promotional_rent_amount' && 
          key !== 'promotional_period_months') {
        fields.push(`${key} = $${paramCount++}`);
        values.push(value);
      }
    });
    
    // Handle promotional fields
    if (data.promotional_rent_amount !== undefined) {
      fields.push(`promotional_rent_amount = $${paramCount++}`);
      values.push(data.promotional_rent_amount);
    }
    if (data.promotional_period_months !== undefined) {
      fields.push(`promotional_period_months = $${paramCount++}`);
      values.push(data.promotional_period_months);
    }

    if (fields.length === 0) {
      return this.getLeaseById(id);
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE leases 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await DatabaseService.query<Lease>(query, values);
    const updatedLease = result.rows[0] || null;

    // Regenerate and store contract data if lease was updated
    if (updatedLease) {
      try {
        const contractData = await ContractService.generateContractData(updatedLease.id);
        await ContractService.storeContractData(updatedLease.id, contractData);
      } catch (error) {
        console.error('Error regenerating contract data:', error);
        // Don't fail the lease update if contract generation fails
      }

      // Sync insurance record (non-blocking)
      try {
        if (updatedLease.insurance_amount && parseFloat(updatedLease.insurance_amount.toString()) > 0) {
          await InsuranceService.syncInsuranceFromLease(updatedLease.id);
        }
      } catch (error) {
        console.error('Error syncing insurance from lease update:', error);
        // Don't fail the lease update if insurance sync fails
      }
    }

    return updatedLease;
  }

  static async deleteLease(id: string): Promise<boolean> {
    const query = `DELETE FROM leases WHERE id = $1`;
    const result = await DatabaseService.query(query, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  // Utility methods
  static async getAvailableUnits(): Promise<any[]> {
    const query = `
      SELECT u.*, f.floor_number, COALESCE(b.name_ar, b.name) as building_name, b.name_ar as building_name_ar
      FROM units u
      JOIN floors f ON u.floor_id = f.id
      JOIN buildings b ON u.building_id = b.id
      WHERE u.id NOT IN (
        SELECT unit_id FROM leases WHERE status = 'active'
      )
      ORDER BY COALESCE(b.name_ar, b.name), f.floor_number, u.unit_number
    `;
    
    const result = await DatabaseService.query(query);
    return result.rows;
  }

  static async getOccupiedUnits(): Promise<any[]> {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const query = `
      SELECT u.*, f.floor_number, COALESCE(b.name_ar, b.name) as building_name, b.name_ar as building_name_ar,
             l.id as lease_id,
             l.renter_id,
             l.rent_amount, 
             l.rent_type, 
             l.rent_type_ar,
             l.security_deposit,
             l.insurance_amount,
             l.services_fee,
             l.lease_start_date,
             l.lease_end_date,
             l.payment_day,
             l.status,
             l.status_ar,
             l.notes,
             l.notes_ar,
             l.contract_file,
             l.created_at as lease_created_at,
             l.updated_at as lease_updated_at,
             r.name as renter_name, 
             r.phone as renter_phone,
             r.profile_picture,
             r.profile_picture_mime_type,
             CASE
               WHEN EXISTS (SELECT 1 FROM payments p WHERE p.lease_id = l.id AND EXTRACT(MONTH FROM p.period_start) = $1 AND EXTRACT(YEAR FROM p.period_start) = $2 AND (p.payment_type IS NULL OR p.payment_type = 'rent') AND p.status = 'paid') THEN 'paid'
               WHEN EXISTS (SELECT 1 FROM payments p WHERE p.lease_id = l.id AND EXTRACT(MONTH FROM p.period_start) = $1 AND EXTRACT(YEAR FROM p.period_start) = $2 AND (p.payment_type IS NULL OR p.payment_type = 'rent') AND p.status IN ('partial', 'partial_overdue')) THEN 'partial'
               ELSE 'unpaid'
             END as payment_status
      FROM units u
      JOIN floors f ON u.floor_id = f.id
      JOIN buildings b ON u.building_id = b.id
      JOIN leases l ON u.id = l.unit_id AND l.status = 'active'
      JOIN renters r ON l.renter_id = r.id
      ORDER BY COALESCE(b.name_ar, b.name), f.floor_number, u.unit_number
    `;
    
    const result = await DatabaseService.query(query, [currentMonth, currentYear]);
    
    // Convert string values to numbers and build profile picture data URL
    return result.rows.map(row => {
      const base = {
        ...row,
        rent_amount: parseFloat(row.rent_amount) || 0,
        security_deposit: parseFloat(row.security_deposit) || 0,
        area_sqm: parseFloat(row.area_sqm) || 0,
        bedrooms: parseInt(row.bedrooms) || 0,
        bathrooms: parseInt(row.bathrooms) || 0,
        position_x: parseFloat(row.position_x) || 0,
        position_y: parseFloat(row.position_y) || 0,
        width: parseFloat(row.width) || 0,
        height: parseFloat(row.height) || 0,
      };
      if (row.profile_picture && row.profile_picture_mime_type) {
        const buf = Buffer.isBuffer(row.profile_picture) ? row.profile_picture : Buffer.from(row.profile_picture);
        base.renter_profile_picture = `data:${row.profile_picture_mime_type};base64,${buf.toString('base64')}`;
      } else {
        base.renter_profile_picture = null;
      }
      return base;
    });
  }

  /**
   * Check if a renter has unpaid insurance for a lease
   */
  static async hasUnpaidInsurance(leaseId: string): Promise<boolean> {
    // Check if lease has insurance_amount > 0
    const leaseQuery = `
      SELECT insurance_amount
      FROM leases
      WHERE id = $1 AND status = 'active'
    `;
    const leaseResult = await DatabaseService.query<{ insurance_amount: number }>(leaseQuery, [leaseId]);
    
    if (leaseResult.rows.length === 0) {
      return false;
    }
    
    const lease = leaseResult.rows[0];
    if (!lease.insurance_amount || lease.insurance_amount <= 0) {
      return false; // No insurance amount set, so no unpaid insurance
    }

    // Check if there's a paid insurance payment for this lease
    const paymentQuery = `
      SELECT id
      FROM payments
      WHERE lease_id = $1 
        AND payment_type = 'insurance' 
        AND status = 'paid'
      LIMIT 1
    `;
    const paymentResult = await DatabaseService.query<{ id: string }>(paymentQuery, [leaseId]);
    
    // If no paid insurance payment exists, insurance is unpaid
    return paymentResult.rows.length === 0;
  }
}
