import bcrypt from 'bcryptjs';
import { DatabaseService } from './database.service';
import { FCMService } from './fcm.service';
import {
  Collector,
  User,
  CreateCollectorRequest,
  UpdateCollectorRequest,
  AssignBuildingsRequest,
  Building,
  UnitWithRenter,
} from '../types';

export class CollectorService {
  /**
   * Check if payment_transactions table exists
   */
  private static async paymentTableExists(): Promise<boolean> {
    try {
      const query = `
        SELECT EXISTS (
          SELECT 1 FROM information_schema.tables 
          WHERE table_name = 'payment_transactions'
        ) as exists;
      `;
      const result = await DatabaseService.query<{ exists: boolean }>(query);
      return result.rows[0]?.exists ?? false;
    } catch {
      return false;
    }
  }

  /**
   * Create a new collector user
   */
  static async createCollector(data: CreateCollectorRequest): Promise<Collector> {
    const client = await DatabaseService.getClient();
    try {
      await client.query('BEGIN');

      // Hash password
      const passwordHash = await bcrypt.hash(data.password, 10);

      // Create user with collector role (documents stored in users.documents)
      const createUserQuery = `
        INSERT INTO users (email_or_phone, password_hash, role, status, name, phone, documents, national_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, email_or_phone, role, status, name, phone, documents, national_id, created_at, updated_at
      `;
      
      const userResult = await client.query<User>(createUserQuery, [
        data.username,
        passwordHash,
        'collector',
        'active',
        data.name,
        data.phone || null,
        data.documents ? JSON.stringify(data.documents) : '[]',
        data.national_id || null,
      ]);

      const user = userResult.rows[0];

      // Assign buildings if provided
      if (data.building_ids && data.building_ids.length > 0) {
        await this.assignBuildingsToCollector(user.id, data.building_ids, client);
      }

      await client.query('COMMIT');

      // Fetch collector with buildings
      return (await this.getCollectorById(user.id)) as Collector;
    } catch (error: any) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get units and renters for a collector's buildings
   */
  static async getCollectorUnitsAndRenters(collectorId: string, month?: number, year?: number, buildingId?: string): Promise<UnitWithRenter[]> {
    const now = new Date();
    const targetMonth = month ?? now.getMonth() + 1;
    const targetYear = year ?? now.getFullYear();

    // Check if payments table exists
    const paymentTableExists = await this.paymentTableExists();

    const buildingFilter = buildingId ? ' AND u.building_id = $4' : '';
    const buildingFilterSimple = buildingId ? ' AND u.building_id = $2' : '';

    let query: string;
    let params: any[];

    if (paymentTableExists) {
      // Query with payment status check - using actual amounts instead of status field
      query = `
        SELECT
          u.id,
          u.floor_id,
          u.building_id,
          u.unit_number,
          u.unit_display_name,
          u.unit_type,
          u.unit_type_ar,
          u.area_sqm,
          u.bedrooms,
          u.bathrooms,
          u.description,
          u.description_ar,
          u.position_x,
          u.position_y,
          u.width,
          u.height,
          u.created_at,
          u.updated_at,
          b.name_ar as building_name_ar,
          f.floor_number,
          CASE WHEN l.id IS NOT NULL THEN
            json_build_object(
              'id', l.id::text,
              'rent_amount', l.rent_amount,
              'rent_type', l.rent_type,
              'rent_type_ar', l.rent_type_ar,
              'status', l.status,
              'status_ar', l.status_ar,
              'lease_start_date', l.lease_start_date::text,
              'lease_end_date', CASE WHEN l.lease_end_date IS NOT NULL THEN l.lease_end_date::text ELSE NULL END,
              'payment_day', l.payment_day,
              'security_deposit', l.security_deposit,
              'insurance_amount', l.insurance_amount,
              'services_fee', l.services_fee,
              'notes', l.notes,
              'notes_ar', l.notes_ar,
              'contract_file', l.contract_file,
              'payment_type', l.payment_type,
              'promotional_rent_amount', l.promotional_rent_amount,
              'promotional_period_months', l.promotional_period_months,
              'regular_rent_amount', l.regular_rent_amount,
              'created_at', l.created_at::text,
              'updated_at', l.updated_at::text
            )::jsonb
          ELSE NULL END as lease,
          CASE WHEN r.id IS NOT NULL THEN
            json_build_object(
              'id', r.id::text,
              'name', r.name,
              'phone', r.phone,
              'email', r.email,
              'national_id', r.national_id,
              'address', r.address,
              'address_ar', r.address_ar,
              'emergency_contact_name', r.emergency_contact_name,
              'emergency_contact_phone', r.emergency_contact_phone,
              'notes', r.notes,
              'notes_ar', r.notes_ar,
              'profile_picture', CASE 
                WHEN r.profile_picture IS NOT NULL AND r.profile_picture_mime_type IS NOT NULL 
                THEN encode(r.profile_picture, 'base64')
                ELSE NULL 
              END,
              'profile_picture_mime_type', r.profile_picture_mime_type,
              'created_at', r.created_at::text,
              'updated_at', r.updated_at::text
            )::jsonb
          ELSE NULL END as renter,
          -- Payment status calculated from actual amounts, not just status field
          CASE 
            WHEN l.id IS NOT NULL THEN
              CASE 
                -- Check for promotional payments first (if month is within promotional period and payment exists)
                WHEN l.payment_type = 'promotional' 
                  AND l.promotional_period_months IS NOT NULL
                  AND l.lease_start_date IS NOT NULL
                  AND (
                    -- Calculate months from lease start
                    (($3 - EXTRACT(YEAR FROM l.lease_start_date)) * 12 + ($2 - EXTRACT(MONTH FROM l.lease_start_date))) >= 0
                    AND (($3 - EXTRACT(YEAR FROM l.lease_start_date)) * 12 + ($2 - EXTRACT(MONTH FROM l.lease_start_date))) < l.promotional_period_months
                  )
                  AND EXISTS (
                    SELECT 1 FROM payments p 
                    WHERE p.lease_id = l.id 
                    AND EXTRACT(MONTH FROM p.period_start) = $2
                    AND EXTRACT(YEAR FROM p.period_start) = $3
                    AND p.status = 'paid'
                    AND p.payment_method = 'promotional'
                  ) THEN 'paid'
                -- Check for advance payments
                WHEN EXISTS (
                  SELECT 1 FROM payments p 
                  WHERE p.lease_id = l.id 
                  AND (
                    (EXTRACT(MONTH FROM p.period_start) = $2 AND EXTRACT(YEAR FROM p.period_start) = $3 AND p.advance_payment_id IS NOT NULL)
                    OR (
                      p.is_advance_payment = TRUE
                      AND p.advance_start_month IS NOT NULL
                      AND p.advance_start_year IS NOT NULL
                      AND p.advance_period_months IS NOT NULL
                      AND (
                        (p.advance_start_year < $3) OR
                        (p.advance_start_year = $3 AND p.advance_start_month <= $2)
                      )
                      AND (
                        CASE 
                          WHEN p.advance_start_year = $3 THEN ($2 - p.advance_start_month + 1)
                          ELSE (12 - p.advance_start_month + 1) + ($2 - 1) + (($3 - p.advance_start_year - 1) * 12)
                        END
                      ) <= p.advance_period_months
                    )
                  )
                ) THEN 'paid_advance'
                -- Check actual payment status for current period (using status field set by trigger)
                -- The trigger now correctly calculates status based on total amount (rent + service_fee)
                WHEN EXISTS (
                  SELECT 1 FROM payments p 
                  WHERE p.lease_id = l.id 
                  AND EXTRACT(MONTH FROM p.period_start) = $2
                  AND EXTRACT(YEAR FROM p.period_start) = $3
                  AND (p.payment_type IS NULL OR p.payment_type = 'rent' OR p.payment_type = 'prorata')
                  AND (
                    (p.payment_type = 'prorata' AND p.status = 'paid')
                    OR (p.payment_type IS NULL OR p.payment_type = 'rent')
                    AND p.status IN ('paid')
                  )
                ) THEN 'paid'
                -- Check for partial payments using status field (includes partial and partial_overdue)
                WHEN EXISTS (
                  SELECT 1 FROM payments p 
                  WHERE p.lease_id = l.id 
                  AND EXTRACT(MONTH FROM p.period_start) = $2
                  AND EXTRACT(YEAR FROM p.period_start) = $3
                  AND (p.payment_type IS NULL OR p.payment_type = 'rent')
                  AND p.status IN ('partial', 'partial_overdue')
                ) THEN 'partial'
                ELSE 'unpaid'
              END
            ELSE NULL
          END as payment_status,
          -- Payment details: always return for units with lease so expected amount is correct when no payment row
          CASE 
            WHEN l.id IS NOT NULL THEN
              COALESCE(
                (
                  SELECT json_build_object(
                    'paid_amount', COALESCE(p.paid_amount, 0),
                    'total_amount', COALESCE(p.amount + COALESCE(p.carryover_amount, 0) + COALESCE(p.penalty_amount, 0), 0),
                    'balance', COALESCE(p.balance, 0),
                    'amount', COALESCE(p.amount, 0),
                    'carryover_amount', COALESCE(p.carryover_amount, 0),
                    'penalty_amount', COALESCE(p.penalty_amount, 0)
                  )
                  FROM payments p
                  WHERE p.lease_id = l.id 
                  AND EXTRACT(MONTH FROM p.period_start) = $2
                  AND EXTRACT(YEAR FROM p.period_start) = $3
                  AND (p.payment_type IS NULL OR p.payment_type = 'rent')
                  LIMIT 1
                ),
                json_build_object(
                  'paid_amount', 0,
                  'total_amount', l.rent_amount + COALESCE(l.services_fee, 0),
                  'balance', l.rent_amount + COALESCE(l.services_fee, 0),
                  'amount', l.rent_amount + COALESCE(l.services_fee, 0),
                  'carryover_amount', 0,
                  'penalty_amount', 0
                )
              )
            ELSE NULL
          END as payment_details,
          CASE 
            WHEN l.id IS NOT NULL AND l.insurance_amount > 0 THEN
              CASE 
                WHEN EXISTS (
                  SELECT 1 FROM payments p 
                  WHERE p.lease_id = l.id 
                  AND p.payment_type = 'insurance'
                  AND p.paid_amount >= (p.amount + COALESCE(p.carryover_amount, 0) + COALESCE(p.penalty_amount, 0) - 0.01)
                ) THEN false
                ELSE true
              END
            ELSE false
          END as has_unpaid_insurance,
          CASE
            WHEN l.id IS NOT NULL AND l.payment_type = 'promotional'
              AND l.promotional_period_months IS NOT NULL
              AND l.lease_start_date IS NOT NULL
              AND (($3 - EXTRACT(YEAR FROM l.lease_start_date)) * 12 + ($2 - EXTRACT(MONTH FROM l.lease_start_date))) >= 0
              AND (($3 - EXTRACT(YEAR FROM l.lease_start_date)) * 12 + ($2 - EXTRACT(MONTH FROM l.lease_start_date))) < l.promotional_period_months
              AND EXISTS (
                SELECT 1 FROM payments p
                WHERE p.lease_id = l.id
                  AND EXTRACT(MONTH FROM p.period_start) = $2
                  AND EXTRACT(YEAR FROM p.period_start) = $3
                  AND p.status = 'paid'
                  AND p.payment_method = 'promotional'
              ) THEN true
            ELSE false
          END as is_promotional
        FROM units u
        INNER JOIN collector_buildings cb ON cb.building_id = u.building_id
        INNER JOIN buildings b ON b.id = u.building_id
        INNER JOIN floors f ON f.id = u.floor_id
        LEFT JOIN leases l ON u.id = l.unit_id AND l.status = 'active'
        LEFT JOIN renters r ON l.renter_id = r.id
        WHERE cb.collector_id = $1${buildingFilter}
        ORDER BY b.name_ar ASC, f.floor_number ASC, u.unit_number ASC
      `;
      params = buildingId ? [collectorId, targetMonth, targetYear, buildingId] : [collectorId, targetMonth, targetYear];
    } else {
      // Query without payment status (default to unpaid if unit has lease)
      query = `
        SELECT
          u.id,
          u.floor_id,
          u.building_id,
          u.unit_number,
          u.unit_display_name,
          u.unit_type,
          u.unit_type_ar,
          u.area_sqm,
          u.bedrooms,
          u.bathrooms,
          u.description,
          u.description_ar,
          u.position_x,
          u.position_y,
          u.width,
          u.height,
          u.created_at,
          u.updated_at,
          b.name_ar as building_name_ar,
          f.floor_number,
          CASE WHEN l.id IS NOT NULL THEN
            json_build_object(
              'id', l.id::text,
              'rent_amount', l.rent_amount,
              'rent_type', l.rent_type,
              'rent_type_ar', l.rent_type_ar,
              'status', l.status,
              'status_ar', l.status_ar,
              'lease_start_date', l.lease_start_date::text,
              'lease_end_date', CASE WHEN l.lease_end_date IS NOT NULL THEN l.lease_end_date::text ELSE NULL END,
              'payment_day', l.payment_day,
              'security_deposit', l.security_deposit,
              'insurance_amount', l.insurance_amount,
              'services_fee', l.services_fee,
              'notes', l.notes,
              'notes_ar', l.notes_ar,
              'contract_file', l.contract_file,
              'payment_type', l.payment_type,
              'promotional_rent_amount', l.promotional_rent_amount,
              'promotional_period_months', l.promotional_period_months,
              'regular_rent_amount', l.regular_rent_amount,
              'created_at', l.created_at::text,
              'updated_at', l.updated_at::text
            )::jsonb
          ELSE NULL END as lease,
          CASE WHEN r.id IS NOT NULL THEN
            json_build_object(
              'id', r.id::text,
              'name', r.name,
              'phone', r.phone,
              'email', r.email,
              'national_id', r.national_id,
              'address', r.address,
              'address_ar', r.address_ar,
              'emergency_contact_name', r.emergency_contact_name,
              'emergency_contact_phone', r.emergency_contact_phone,
              'notes', r.notes,
              'notes_ar', r.notes_ar,
              'profile_picture', CASE 
                WHEN r.profile_picture IS NOT NULL AND r.profile_picture_mime_type IS NOT NULL 
                THEN encode(r.profile_picture, 'base64')
                ELSE NULL 
              END,
              'profile_picture_mime_type', r.profile_picture_mime_type,
              'created_at', r.created_at::text,
              'updated_at', r.updated_at::text
            )::jsonb
          ELSE NULL END as renter,
          CASE WHEN l.id IS NOT NULL THEN 'unpaid' ELSE NULL END as payment_status,
          false as is_promotional
        FROM units u
        INNER JOIN collector_buildings cb ON cb.building_id = u.building_id
        INNER JOIN buildings b ON b.id = u.building_id
        INNER JOIN floors f ON f.id = u.floor_id
        LEFT JOIN leases l ON u.id = l.unit_id AND l.status = 'active'
        LEFT JOIN renters r ON l.renter_id = r.id
        WHERE cb.collector_id = $1${buildingFilterSimple}
        ORDER BY b.name_ar ASC, f.floor_number ASC, u.unit_number ASC
      `;
      params = buildingId ? [collectorId, buildingId] : [collectorId];
    }

    const result = await DatabaseService.query<any>(query, params);
    
    // Parse JSONB fields to objects and convert profile picture to data URL
    return result.rows.map((row: any) => {
      const lease = row.lease ? (typeof row.lease === 'string' ? JSON.parse(row.lease) : row.lease) : undefined;
      let renter = row.renter ? (typeof row.renter === 'string' ? JSON.parse(row.renter) : row.renter) : undefined;
      
      // Convert base64 profile picture to data URL if present
      if (renter && renter.profile_picture && renter.profile_picture_mime_type) {
        renter = {
          ...renter,
          profile_picture: `data:${renter.profile_picture_mime_type};base64,${renter.profile_picture}`,
        };
      }
      
      return {
        ...row,
        lease,
        renter,
        payment_status: row.payment_status || (lease ? 'unpaid' : null),
      };
    }) as UnitWithRenter[];
  }

  /**
   * Get all collectors with their buildings and stats
   */
  static async getAllCollectors(month?: number, year?: number): Promise<Collector[]> {
    const now = new Date();
    const targetMonth = month ?? now.getMonth() + 1; // 1-12
    const targetYear = year ?? now.getFullYear();

    const paymentTableExists = await this.paymentTableExists();
    
    let query: string;
    let params: any[];

    if (paymentTableExists) {
      // Query with payment statistics
      query = `
        SELECT 
          u.id,
          u.email_or_phone as username,
          u.role,
          u.status,
          u.name,
          u.phone,
          u.documents,
          u.national_id,
          u.created_at,
          u.updated_at,
          COALESCE(
            SUM(CASE 
              WHEN pt.collector_id = u.id 
              AND EXTRACT(MONTH FROM pt.transaction_date) = $1 
              AND EXTRACT(YEAR FROM pt.transaction_date) = $2
              THEN pt.amount ELSE 0 END
            ), 0
          ) as total_collections_amount,
          COUNT(DISTINCT CASE 
            WHEN pt.collector_id = u.id 
            AND EXTRACT(MONTH FROM pt.transaction_date) = $1 
            AND EXTRACT(YEAR FROM pt.transaction_date) = $2
            THEN pt.id END
          ) as total_collections_count
        FROM users u
        LEFT JOIN payment_transactions pt ON pt.collector_id = u.id
        WHERE u.role = 'collector'
        GROUP BY u.id, u.email_or_phone, u.role, u.status, u.name, u.phone, u.documents, u.national_id, u.created_at, u.updated_at
        ORDER BY u.name ASC
      `;
      params = [targetMonth, targetYear];
    } else {
      // Query without payment statistics (return 0 for stats)
      query = `
        SELECT 
          u.id,
          u.email_or_phone as username,
          u.role,
          u.status,
          u.name,
          u.phone,
          u.documents,
          u.national_id,
          u.created_at,
          u.updated_at,
          0 as total_collections_amount,
          0 as total_collections_count
        FROM users u
        WHERE u.role = 'collector'
        ORDER BY u.name ASC
      `;
      params = [];
    }

    const result = await DatabaseService.query<Collector & { username: string }>(query, params);
    
    // Fetch buildings for each collector
    const collectors = await Promise.all(
      result.rows.map(async (row) => {
        try {
          const buildings = await this.getCollectorBuildings(row.id);
          const units = await this.getCollectorUnitsAndRenters(row.id, targetMonth, targetYear);
          const { owners, total_expected_collection } = await this.getCollectorOwnersAndExpectedCollection(row.id);
          return {
            ...row,
            username: row.username,
            buildings,
            units,
            owners,
            total_expected_collection,
          } as Collector;
        } catch (error: any) {
          console.error(`Error fetching data for collector ${row.id}:`, error);
          console.error(`Error in getCollectorBuildings/getCollectorUnitsAndRenters/getCollectorOwnersAndExpectedCollection`);
          // Return collector with empty data rather than failing completely
          return {
            ...row,
            username: row.username,
            buildings: [],
            units: [],
            owners: [],
            total_expected_collection: 0,
          } as Collector;
        }
      })
    );

    return collectors;
  }

  /**
   * Get collector by ID with buildings and stats
   */
  static async getCollectorById(id: string, month?: number, year?: number): Promise<Collector | null> {
    const now = new Date();
    const targetMonth = month ?? now.getMonth() + 1;
    const targetYear = year ?? now.getFullYear();

    const paymentTableExists = await this.paymentTableExists();
    
    let query: string;
    let params: any[];

    if (paymentTableExists) {
      // Query with payment statistics
      query = `
        SELECT 
          u.id,
          u.email_or_phone as username,
          u.role,
          u.status,
          u.name,
          u.phone,
          u.documents,
          u.national_id,
          u.created_at,
          u.updated_at,
          COALESCE(
            SUM(CASE 
              WHEN pt.collector_id = u.id 
              AND EXTRACT(MONTH FROM pt.transaction_date) = $2 
              AND EXTRACT(YEAR FROM pt.transaction_date) = $3
              THEN pt.amount ELSE 0 END
            ), 0
          ) as total_collections_amount,
          COUNT(DISTINCT CASE 
            WHEN pt.collector_id = u.id 
            AND EXTRACT(MONTH FROM pt.transaction_date) = $2 
            AND EXTRACT(YEAR FROM pt.transaction_date) = $3
            THEN pt.id END
          ) as total_collections_count
        FROM users u
        LEFT JOIN payment_transactions pt ON pt.collector_id = u.id
        WHERE u.id = $1 AND u.role = 'collector'
        GROUP BY u.id, u.email_or_phone, u.role, u.status, u.name, u.phone, u.documents, u.national_id, u.created_at, u.updated_at
      `;
      params = [id, targetMonth, targetYear];
    } else {
      // Query without payment statistics (return 0 for stats)
      query = `
        SELECT 
          u.id,
          u.email_or_phone as username,
          u.role,
          u.status,
          u.name,
          u.phone,
          u.documents,
          u.national_id,
          u.created_at,
          u.updated_at,
          0 as total_collections_amount,
          0 as total_collections_count
        FROM users u
        WHERE u.id = $1 AND u.role = 'collector'
      `;
      params = [id];
    }

    const result = await DatabaseService.query<Collector & { username: string }>(query, params);
    
    if (result.rows.length === 0) {
      return null;
    }

    const collector = result.rows[0];
    const buildings = await this.getCollectorBuildings(id);
    const units = await this.getCollectorUnitsAndRenters(id, targetMonth, targetYear);
    const { owners, total_expected_collection } = await this.getCollectorOwnersAndExpectedCollection(id);

    return {
      ...collector,
      username: collector.username,
      buildings,
      units,
      owners,
      total_expected_collection,
    } as Collector;
  }

  /**
   * Get owners for collector's buildings and calculate expected collection
   */
  static async getCollectorOwnersAndExpectedCollection(collectorId: string, buildingId?: string): Promise<{
    owners: Array<{ id: string; name: string }>;
    total_expected_collection: number;
  }> {
    const buildingFilterOwners = buildingId ? ' AND bo.building_id = $2' : '';
    const buildingFilterExpected = buildingId ? ' AND u.building_id = $2' : '';
    const ownersParams = buildingId ? [collectorId, buildingId] : [collectorId];
    const expectedParams = buildingId ? [collectorId, buildingId] : [collectorId];

    // Get owners from collector's buildings
    const ownersQuery = `
      SELECT DISTINCT
        u.id,
        u.name
      FROM users u
      INNER JOIN building_owners bo ON bo.owner_id = u.id
      INNER JOIN collector_buildings cb ON cb.building_id = bo.building_id
      WHERE cb.collector_id = $1 AND u.role = 'owner'${buildingFilterOwners}
      ORDER BY u.name ASC
    `;

    // Calculate total expected collection (sum of all active lease rent amounts)
    const expectedCollectionQuery = `
      SELECT COALESCE(SUM(l.rent_amount), 0) as total_expected_collection
      FROM leases l
      INNER JOIN units u ON u.id = l.unit_id
      INNER JOIN collector_buildings cb ON cb.building_id = u.building_id
      WHERE cb.collector_id = $1 AND l.status = 'active'${buildingFilterExpected}
    `;

    const [ownersResult, expectedResult] = await Promise.all([
      DatabaseService.query<{ id: string; name: string }>(ownersQuery, ownersParams),
      DatabaseService.query<{ total_expected_collection: string }>(expectedCollectionQuery, expectedParams),
    ]);

    return {
      owners: ownersResult.rows,
      total_expected_collection: parseFloat(expectedResult.rows[0]?.total_expected_collection || '0'),
    };
  }

  /**
   * Get buildings assigned to a collector
   */
  static async getCollectorBuildings(collectorId: string): Promise<Building[]> {
    const query = `
      SELECT b.*
      FROM buildings b
      INNER JOIN collector_buildings cb ON cb.building_id = b.id
      WHERE cb.collector_id = $1
      ORDER BY b.name_ar ASC
    `;

    const result = await DatabaseService.query<Building>(query, [collectorId]);
    return result.rows;
  }

  /**
   * Assign buildings to a collector
   */
  static async assignBuildings(collectorId: string, buildingIds: string[]): Promise<void> {
    const client = await DatabaseService.getClient();
    try {
      await client.query('BEGIN');

      await this.assignBuildingsToCollector(collectorId, buildingIds, client);

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Internal method to assign buildings (used in transaction)
   */
  private static async assignBuildingsToCollector(
    collectorId: string,
    buildingIds: string[],
    client: any
  ): Promise<void> {
    // Remove assignments no longer in the list (preserves rows that remain)
    if (buildingIds.length > 0) {
      const placeholders = buildingIds.map((_, i) => `$${i + 2}`).join(', ');
      await client.query(
        `DELETE FROM collector_buildings WHERE collector_id = $1 AND building_id NOT IN (${placeholders})`,
        [collectorId, ...buildingIds]
      );

      // Upsert new assignments — DO NOTHING preserves existing monthly_salary
      const values = buildingIds.map((_, index) =>
        `($1, $${index + 2})`
      ).join(', ');
      await client.query(
        `INSERT INTO collector_buildings (collector_id, building_id)
         VALUES ${values}
         ON CONFLICT (collector_id, building_id) DO NOTHING`,
        [collectorId, ...buildingIds]
      );
    } else {
      await client.query('DELETE FROM collector_buildings WHERE collector_id = $1', [collectorId]);
    }
  }

  /**
   * Unassign a building from a collector
   */
  static async unassignBuilding(collectorId: string, buildingId: string): Promise<void> {
    const query = `
      DELETE FROM collector_buildings
      WHERE collector_id = $1 AND building_id = $2
    `;

    await DatabaseService.query(query, [collectorId, buildingId]);
  }

  /**
   * Set monthly salary for a collector's specific building assignment
   */
  static async setCollectorBuildingSalary(
    collectorId: string,
    buildingId: string,
    salary: number | null
  ): Promise<void> {
    await DatabaseService.query(
      `UPDATE collector_buildings SET monthly_salary = $1
       WHERE collector_id = $2 AND building_id = $3`,
      [salary, collectorId, buildingId]
    );
  }

  /**
   * Get collectors with salary assignments (optionally filtered by building)
   */
  static async getCollectorsWithSalary(buildingId?: string): Promise<any[]> {
    const conditions = buildingId
      ? `WHERE cb.building_id = $1 AND cb.monthly_salary IS NOT NULL`
      : `WHERE cb.monthly_salary IS NOT NULL`;
    const params = buildingId ? [buildingId] : [];

    const result = await DatabaseService.query<any>(
      `SELECT
        u.id AS id,
        u.name AS collector_name,
        cb.building_id,
        b.name_ar AS building_name_ar,
        cb.monthly_salary,
        COALESCE(
          json_agg(
            CASE WHEN csp.id IS NOT NULL THEN
              json_build_object(
                'id', csp.id,
                'payment_year', csp.payment_year,
                'payment_month', csp.payment_month,
                'amount', csp.amount,
                'paid_at', csp.paid_at,
                'notes', csp.notes
              )
            ELSE NULL END
          ) FILTER (WHERE csp.id IS NOT NULL),
          '[]'
        ) AS salary_payments
       FROM collector_buildings cb
       JOIN users u ON u.id = cb.collector_id
       JOIN buildings b ON b.id = cb.building_id
       LEFT JOIN collector_salary_payments csp
         ON csp.collector_id = cb.collector_id AND csp.building_id = cb.building_id
       ${conditions}
       GROUP BY u.id, u.name, cb.building_id, b.name_ar, cb.monthly_salary
       ORDER BY b.name_ar, u.name`,
      params
    );
    return result.rows;
  }

  /**
   * Pay a collector's salary for a specific building and month
   */
  static async payCollectorSalary(
    collectorId: string,
    buildingId: string,
    year: number,
    month: number,
    paidByAdminId: string,
    notes?: string,
    options?: { skipOwnerNotification?: boolean }
  ): Promise<any> {
    const cbResult = await DatabaseService.query<{ monthly_salary: string }>(
      `SELECT monthly_salary FROM collector_buildings
       WHERE collector_id = $1 AND building_id = $2 AND monthly_salary IS NOT NULL`,
      [collectorId, buildingId]
    );

    if (!cbResult.rows[0]) {
      throw new Error('No salary assigned for this collector in the specified building');
    }

    const amount = parseFloat(cbResult.rows[0].monthly_salary);

    const result = await DatabaseService.query(
      `INSERT INTO collector_salary_payments
         (collector_id, building_id, amount, payment_year, payment_month, paid_by, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [collectorId, buildingId, amount, year, month, paidByAdminId, notes || null]
    );
    const payment = result.rows[0];

    const infoResult = await DatabaseService.query<{ collector_name: string; building_name_ar: string }>(
      `SELECT u.name AS collector_name, b.name_ar AS building_name_ar
       FROM users u, buildings b
       WHERE u.id = $1 AND b.id = $2`,
      [collectorId, buildingId]
    );
    const info = infoResult.rows[0];
    const formattedAmount = amount.toLocaleString('en-IQ');
    if (!options?.skipOwnerNotification) {
    FCMService.sendNotificationToOwnersWithShare(buildingId, amount, (ownerShare, sharePct) => {
      const formattedShare = ownerShare.toLocaleString('en-IQ');
      return {
        type: 'salary_paid',
        title: 'Salary Paid',
        title_ar: 'تم صرف راتب',
        body: `Salary paid in building ${info?.building_name_ar || 'Building'} amount ${formattedAmount} IQD your share ${formattedShare} IQD`,
        body_ar: `تم صرف راتب في البناية ${info?.building_name_ar || 'المبنى'} بقيمة ${formattedAmount} دينار حصتك ${formattedShare} دينار`,
        data: {
          building_id: buildingId,
          building_name_ar: info?.building_name_ar || '',
          amount: amount.toString(),
          owner_share: ownerShare.toString(),
          share_percentage: sharePct.toString(),
          payment_year: year.toString(),
          payment_month: month.toString(),
          collector_name: info?.collector_name || '',
        },
      };
    }).catch((err) => console.error('[CollectorService] Failed to notify owners:', err));
    }

    return payment;
  }

  /**
   * Batch pay all collectors (uses same payCollectorSalary per building)
   */
  static async payBatchAllCollectors(
    year: number,
    month: number,
    excludeCollectorIds: string[],
    paidByAdminId: string,
    notes?: string
  ): Promise<{ paid: number; skipped: number; payments: (any & { collector_name: string; building_name_ar: string })[] }> {
    const excludeClause = excludeCollectorIds.length > 0 ? `AND cb.collector_id != ALL($1::uuid[])` : '';
    const params = excludeCollectorIds.length > 0 ? [excludeCollectorIds] : [];
    const cbResult = await DatabaseService.query<{
      collector_id: string;
      building_id: string;
      monthly_salary: string;
      collector_name: string;
      building_name_ar: string;
    }>(
      `SELECT cb.collector_id, cb.building_id, cb.monthly_salary,
              u.name AS collector_name, b.name_ar AS building_name_ar
       FROM collector_buildings cb
       JOIN users u ON u.id = cb.collector_id
       JOIN buildings b ON b.id = cb.building_id
       WHERE cb.monthly_salary IS NOT NULL ${excludeClause}`,
      params
    );

    const payments: (any & { collector_name: string; building_name_ar: string })[] = [];
    let paid = 0;
    let skipped = 0;

    for (const row of cbResult.rows) {
      try {
        const payment = await this.payCollectorSalary(
          row.collector_id,
          row.building_id,
          year,
          month,
          paidByAdminId,
          notes,
          { skipOwnerNotification: true }
        );
        payments.push({
          ...payment,
          collector_name: row.collector_name,
          building_name_ar: row.building_name_ar || '',
        });
        paid++;
      } catch (err: any) {
        if (err?.code === '23505' || err?.message?.includes('duplicate')) {
          skipped++;
        } else {
          throw err;
        }
      }
    }

    if (payments.length > 0) {
      const byBuilding = new Map<string, { total: number; building_name_ar: string }>();
      for (const p of payments) {
        const bid = p.building_id;
        const amount = Number(p.amount);
        const existing = byBuilding.get(bid);
        if (existing) {
          existing.total += amount;
        } else {
          byBuilding.set(bid, { total: amount, building_name_ar: p.building_name_ar || '' });
        }
      }
      for (const [buildingId, { total, building_name_ar }] of byBuilding) {
        const formattedTotal = total.toLocaleString('en-IQ');
        FCMService.sendNotificationToOwnersWithShare(buildingId, total, (ownerShare, sharePct) => {
          const formattedShare = ownerShare.toLocaleString('en-IQ');
          return {
            type: 'salary_batch_paid',
            title: 'Salaries Paid',
            title_ar: 'تم صرف رواتب',
            body: `Total salaries paid: ${formattedTotal} IQD. Your share: ${formattedShare} IQD. Check individual payments for details.`,
            body_ar: `تم صرف إجمالي رواتب: ${formattedTotal} دينار. حصتك: ${formattedShare} دينار. راجع المدفوعات الفردية للتفاصيل.`,
            data: {
              building_id: buildingId,
              building_name_ar,
              amount: total.toString(),
              owner_share: ownerShare.toString(),
              share_percentage: sharePct.toString(),
              payment_year: year.toString(),
              payment_month: month.toString(),
              batch_total: total.toString(),
            },
          };
        }).catch((err) => console.error('[CollectorService] Failed to notify owners:', err));
      }
    }

    return { paid, skipped, payments };
  }

  /**
   * Batch pay all collectors with a salary for a given building and month
   */
  static async payAllBuildingCollectorSalaries(
    buildingId: string,
    year: number,
    month: number,
    paidByAdminId: string,
    notes?: string
  ): Promise<{ paid: number; skipped: number }> {
    const cbResult = await DatabaseService.query<{ collector_id: string; monthly_salary: string }>(
      `SELECT collector_id, monthly_salary FROM collector_buildings
       WHERE building_id = $1 AND monthly_salary IS NOT NULL`,
      [buildingId]
    );

    let paid = 0;
    let skipped = 0;
    let totalAmount = 0;

    for (const row of cbResult.rows) {
      try {
        const amount = parseFloat(row.monthly_salary);
        const insert = await DatabaseService.query(
          `INSERT INTO collector_salary_payments
             (collector_id, building_id, amount, payment_year, payment_month, paid_by, notes)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (collector_id, building_id, payment_year, payment_month) DO NOTHING
           RETURNING id`,
          [row.collector_id, buildingId, amount, year, month, paidByAdminId, notes || null]
        );
        if (insert.rows[0]) {
          paid++;
          totalAmount += amount;
        } else {
          skipped++;
        }
      } catch { skipped++; }
    }

    if (paid > 0 && totalAmount > 0) {
      const buildingResult = await DatabaseService.query<{ name_ar: string }>(
        `SELECT name_ar FROM buildings WHERE id = $1`,
        [buildingId]
      );
      const buildingNameAr = buildingResult.rows[0]?.name_ar || '';
      const formattedTotal = totalAmount.toLocaleString('en-IQ');
      FCMService.sendNotificationToOwnersWithShare(buildingId, totalAmount, (ownerShare, sharePct) => {
        const formattedShare = ownerShare.toLocaleString('en-IQ');
        return {
          type: 'salary_batch_paid',
          title: 'Salaries Paid',
          title_ar: 'تم صرف رواتب',
          body: `Total salaries paid: ${formattedTotal} IQD. Your share: ${formattedShare} IQD. Check individual payments for details.`,
          body_ar: `تم صرف إجمالي رواتب: ${formattedTotal} دينار. حصتك: ${formattedShare} دينار. راجع المدفوعات الفردية للتفاصيل.`,
          data: {
            building_id: buildingId,
            building_name_ar: buildingNameAr,
            amount: totalAmount.toString(),
            owner_share: ownerShare.toString(),
            share_percentage: sharePct.toString(),
            payment_year: year.toString(),
            payment_month: month.toString(),
            batch_total: totalAmount.toString(),
          },
        };
      }).catch((err) => console.error('[CollectorService] Failed to notify owners:', err));
    }

    return { paid, skipped };
  }

  /**
   * Get salary payment history for a collector
   */
  static async getCollectorSalaryPayments(
    collectorId?: string,
    buildingId?: string
  ): Promise<any[]> {
    const conditions: string[] = [];
    const params: any[] = [];
    let idx = 1;

    if (collectorId) { conditions.push(`csp.collector_id = $${idx++}`); params.push(collectorId); }
    if (buildingId)  { conditions.push(`csp.building_id = $${idx++}`); params.push(buildingId); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await DatabaseService.query(
      `SELECT csp.*, u.name AS collector_name, b.name_ar AS building_name_ar
       FROM collector_salary_payments csp
       JOIN users u ON u.id = csp.collector_id
       JOIN buildings b ON b.id = csp.building_id
       ${where}
       ORDER BY csp.payment_year DESC, csp.payment_month DESC`,
      params
    );
    return result.rows;
  }

  /**
   * Update collector information
   */
  static async updateCollector(id: string, data: UpdateCollectorRequest): Promise<Collector> {
    const client = await DatabaseService.getClient();
    try {
      await client.query('BEGIN');

      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.name !== undefined) {
        updates.push(`name = $${paramIndex++}`);
        values.push(data.name);
      }

      if (data.phone !== undefined) {
        updates.push(`phone = $${paramIndex++}`);
        values.push(data.phone);
      }

      if (data.username !== undefined) {
        updates.push(`email_or_phone = $${paramIndex++}`);
        values.push(data.username);
      }

      if (data.password !== undefined) {
        const passwordHash = await bcrypt.hash(data.password, 10);
        updates.push(`password_hash = $${paramIndex++}`);
        values.push(passwordHash);
      }

      if (data.status !== undefined) {
        updates.push(`status = $${paramIndex++}`);
        values.push(data.status);
      }

      if (data.national_id !== undefined) {
        updates.push(`national_id = $${paramIndex++}`);
        values.push(data.national_id || null);
      }

      if (data.documents !== undefined) {
        updates.push(`documents = $${paramIndex++}`);
        values.push(JSON.stringify(data.documents));
      }

      if (updates.length === 0) {
        throw new Error('No fields to update');
      }

      values.push(id);
      const query = `
        UPDATE users
        SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = $${paramIndex} AND role = 'collector'
        RETURNING id, email_or_phone, role, status, name, phone, created_at, updated_at
      `;

      await client.query(query, values);
      await client.query('COMMIT');

      return (await this.getCollectorById(id)) as Collector;
    } catch (error: any) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get collector statistics for a specific month/year, optionally scoped to a building
   */
  static async getCollectorStats(collectorId: string, month?: number, year?: number, buildingId?: string): Promise<{
    total_collections_amount: number;
    total_collections_count: number;
  }> {
    const paymentTableExists = await this.paymentTableExists();

    if (!paymentTableExists) {
      return {
        total_collections_amount: 0,
        total_collections_count: 0,
      };
    }

    const now = new Date();
    const targetMonth = month ?? now.getMonth() + 1;
    const targetYear = year ?? now.getFullYear();

    if (buildingId) {
      const query = `
        SELECT
          COALESCE(SUM(pt.amount), 0) as total_collections_amount,
          COUNT(DISTINCT pt.id) as total_collections_count
        FROM payment_transactions pt
        INNER JOIN payments p ON p.id = pt.payment_id
        INNER JOIN leases l ON l.id = p.lease_id
        INNER JOIN units u ON u.id = l.unit_id
        WHERE pt.collector_id = $1
          AND EXTRACT(MONTH FROM pt.transaction_date) = $2
          AND EXTRACT(YEAR FROM pt.transaction_date) = $3
          AND u.building_id = $4
      `;
      const result = await DatabaseService.query<{
        total_collections_amount: string;
        total_collections_count: string;
      }>(query, [collectorId, targetMonth, targetYear, buildingId]);
      return {
        total_collections_amount: parseFloat(result.rows[0]?.total_collections_amount || '0'),
        total_collections_count: parseInt(result.rows[0]?.total_collections_count || '0', 10),
      };
    }

    const query = `
      SELECT 
        COALESCE(SUM(pt.amount), 0) as total_collections_amount,
        COUNT(DISTINCT pt.id) as total_collections_count
      FROM payment_transactions pt
      WHERE pt.collector_id = $1
        AND EXTRACT(MONTH FROM pt.transaction_date) = $2
        AND EXTRACT(YEAR FROM pt.transaction_date) = $3
    `;

    const result = await DatabaseService.query<{
      total_collections_amount: string;
      total_collections_count: string;
    }>(query, [collectorId, targetMonth, targetYear]);

    return {
      total_collections_amount: parseFloat(result.rows[0]?.total_collections_amount || '0'),
      total_collections_count: parseInt(result.rows[0]?.total_collections_count || '0', 10),
    };
  }

  /**
   * Delete collector permanently
   */
  static async deleteCollector(id: string): Promise<void> {
    const client = await DatabaseService.getClient();
    
    try {
      await client.query('BEGIN');

      // Check if collector exists
      const collectorCheck = await client.query(
        'SELECT id FROM users WHERE id = $1 AND role = $2',
        [id, 'collector']
      );
      
      if (collectorCheck.rows.length === 0) {
        throw new Error('Collector not found');
      }

      // Delete collector_buildings associations
      await client.query('DELETE FROM collector_buildings WHERE collector_id = $1', [id]);

      // Delete collector (user record)
      const deleteResult = await client.query(
        'DELETE FROM users WHERE id = $1 AND role = $2',
        [id, 'collector']
      );
      
      if (deleteResult.rowCount === 0) {
        throw new Error('Collector not found');
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get all receipts for a collector with building/unit/renter info
   */
  static async getCollectorReceipts(
    collectorId: string,
    month?: number,
    year?: number
  ): Promise<any[]> {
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

    const now = new Date();
    const targetMonth = month ?? now.getMonth() + 1;
    const targetYear = year ?? now.getFullYear();

    const query = `
      SELECT 
        r.id,
        r.receipt_number,
        r.amount,
        r.collector_name,
        r.collector_name_ar,
        r.issued_date,
        r.receipt_data,
        p.id as payment_id,
        p.collector_id,
        p.payment_method,
        p.payment_method_ar,
        l.id as lease_id,
        l.rent_amount,
        u.id as unit_id,
        u.unit_number,
        u.unit_type_ar,
        b.id as building_id,
        b.name_ar as building_name_ar,
        f.floor_number,
        ren.id as renter_id,
        ren.name as renter_name,
        ren.phone as renter_phone
      FROM receipts r
      INNER JOIN payments p ON p.id = r.payment_id
      INNER JOIN leases l ON l.id = p.lease_id
      INNER JOIN units u ON u.id = l.unit_id
      INNER JOIN buildings b ON b.id = u.building_id
      LEFT JOIN floors f ON f.id = u.floor_id
      LEFT JOIN renters ren ON ren.id = l.renter_id
      WHERE p.collector_id = $1
        AND EXTRACT(MONTH FROM p.period_start) = $2
        AND EXTRACT(YEAR FROM p.period_start) = $3
      ORDER BY p.period_start DESC, r.issued_date DESC
    `;

    const result = await DatabaseService.query(query, [collectorId, targetMonth, targetYear]);
    return result.rows;
  }

  /**
   * Get all receipts from all collectors with building/unit/renter info (admin only)
   */
  static async getAllCollectorReceipts(
    month?: number,
    year?: number,
    collectorId?: string
  ): Promise<any[]> {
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

    const now = new Date();
    const targetMonth = month ?? now.getMonth() + 1;
    const targetYear = year ?? now.getFullYear();

    let query = `
      SELECT 
        r.id,
        r.receipt_number,
        r.amount,
        r.collector_name,
        r.collector_name_ar,
        r.issued_date,
        r.receipt_data,
        p.id as payment_id,
        p.collector_id,
        p.payment_method,
        p.payment_method_ar,
        l.id as lease_id,
        l.rent_amount,
        u.id as unit_id,
        u.unit_number,
        u.unit_type_ar,
        b.id as building_id,
        b.name_ar as building_name_ar,
        f.floor_number,
        ren.id as renter_id,
        ren.name as renter_name,
        ren.phone as renter_phone,
        c.name as collector_full_name,
        c.username as collector_username
      FROM receipts r
      INNER JOIN payments p ON p.id = r.payment_id
      INNER JOIN leases l ON l.id = p.lease_id
      INNER JOIN units u ON u.id = l.unit_id
      INNER JOIN buildings b ON b.id = u.building_id
      LEFT JOIN floors f ON f.id = u.floor_id
      LEFT JOIN renters ren ON ren.id = l.renter_id
      LEFT JOIN users c ON c.id = p.collector_id
      WHERE EXTRACT(MONTH FROM p.period_start) = $1
        AND EXTRACT(YEAR FROM p.period_start) = $2
    `;

    const params: any[] = [targetMonth, targetYear];

    if (collectorId) {
      query += ` AND p.collector_id = $3`;
      params.push(collectorId);
    }

    query += ` ORDER BY p.period_start DESC, r.issued_date DESC`;

    const result = await DatabaseService.query(query, params);
    return result.rows;
  }

  /**
   * Get expenses for a collector grouped by building
   * Note: Expenses don't have direct building association, so we return all expenses
   * with collector's buildings list for frontend grouping
   */
  static async getCollectorExpensesByBuilding(collectorId: string): Promise<any[]> {
    // Get all expenses for the collector
    const expensesQuery = `
      SELECT 
        er.*
      FROM expense_receipts er
      WHERE er.collector_id = $1
      ORDER BY er.created_at DESC
    `;

    // Get collector's buildings
    const buildingsQuery = `
      SELECT 
        b.id as building_id,
        b.name_ar as building_name_ar
      FROM buildings b
      INNER JOIN collector_buildings cb ON cb.building_id = b.id
      WHERE cb.collector_id = $1
      ORDER BY b.name_ar ASC
    `;

    const [expensesResult, buildingsResult] = await Promise.all([
      DatabaseService.query(expensesQuery, [collectorId]),
      DatabaseService.query(buildingsQuery, [collectorId]),
    ]);

    const buildings = buildingsResult.rows;
    
    // Group expenses by building - since expenses don't have building_id,
    // we'll create a structure with all buildings and their total expenses
    // For now, expenses are not building-specific, so we'll return:
    // 1. All expenses (general/not building-specific)
    // 2. Per-building summary (for future building-specific expenses)
    
    const grouped: Record<string, any> = {};
    
    // Initialize building groups
    buildings.forEach((building: any) => {
      grouped[building.building_id] = {
        building_id: building.building_id,
        building_name_ar: building.building_name_ar,
        expenses: [],
        total_amount: 0,
        approved_amount: 0,
        pending_amount: 0,
        rejected_amount: 0,
      };
    });

    // Add a general expenses group
    grouped['general'] = {
      building_id: 'general',
      building_name_ar: 'مصروفات عامة',
      expenses: [],
      total_amount: 0,
      approved_amount: 0,
      pending_amount: 0,
      rejected_amount: 0,
    };

    // Add all expenses to general group (since they don't have building association)
    expensesResult.rows.forEach((expense: any) => {
      grouped['general'].expenses.push(expense);
      grouped['general'].total_amount += parseFloat(expense.amount || 0);
      
      if (expense.status === 'approved') {
        grouped['general'].approved_amount += parseFloat(expense.amount || 0);
      } else if (expense.status === 'pending') {
        grouped['general'].pending_amount += parseFloat(expense.amount || 0);
      } else if (expense.status === 'rejected') {
        grouped['general'].rejected_amount += parseFloat(expense.amount || 0);
      }
    });

    return Object.values(grouped);
  }

  /**
   * Get activity log for a collector
   */
  static async getCollectorActivities(
    collectorId: string,
    month?: number,
    year?: number
  ): Promise<any[]> {
    const activities: any[] = [];
    const now = new Date();
    const targetMonth = month ?? now.getMonth() + 1;
    const targetYear = year ?? now.getFullYear();

    const paymentTableExists = await this.paymentTableExists();
    
    // Get collection activities (from payment_transactions)
    if (paymentTableExists) {
      const collectionsQuery = `
        SELECT 
          pt.id,
          pt.transaction_date as timestamp,
          'collection' as type,
          'تم تسجيل تحصيل' as action_ar,
          'Collection recorded' as action,
          pt.amount,
          pt.payment_method_ar,
          pt.notes,
          r.receipt_number,
          u.unit_number,
          b.name_ar as building_name_ar,
          ren.name as renter_name
        FROM payment_transactions pt
        LEFT JOIN receipts r ON r.id = pt.receipt_id
        LEFT JOIN payments p ON p.id = pt.payment_id
        LEFT JOIN leases l ON l.id = p.lease_id
        LEFT JOIN units u ON u.id = l.unit_id
        LEFT JOIN buildings b ON b.id = u.building_id
        LEFT JOIN renters ren ON ren.id = l.renter_id
        WHERE pt.collector_id = $1
          AND EXTRACT(MONTH FROM pt.transaction_date) = $2
          AND EXTRACT(YEAR FROM pt.transaction_date) = $3
        ORDER BY pt.transaction_date DESC
      `;

      const collectionsResult = await DatabaseService.query(
        collectionsQuery,
        [collectorId, targetMonth, targetYear]
      );

      collectionsResult.rows.forEach((row: any) => {
        activities.push({
          id: `collection-${row.id}`,
          type: 'collection',
          action: row.action,
          action_ar: row.action_ar,
          timestamp: row.timestamp,
          details: {
            receipt_number: row.receipt_number,
            amount: row.amount,
            payment_method: row.payment_method_ar,
            unit_number: row.unit_number,
            building_name_ar: row.building_name_ar,
            renter_name: row.renter_name,
            notes: row.notes,
          },
        });
      });
    }

    // Get expense activities
    const expensesQuery = `
      SELECT 
        er.id,
        er.created_at as timestamp,
        CASE 
          WHEN er.status = 'approved' THEN 'تمت الموافقة على المصروف'
          WHEN er.status = 'rejected' THEN 'تم رفض المصروف'
          ELSE 'تم إضافة مصروف'
        END as action_ar,
        CASE 
          WHEN er.status = 'approved' THEN 'Expense approved'
          WHEN er.status = 'rejected' THEN 'Expense rejected'
          ELSE 'Expense submitted'
        END as action,
        er.amount,
        er.description_ar,
        er.status,
        er.reviewed_at
      FROM expense_receipts er
      WHERE er.collector_id = $1
        AND (
          EXTRACT(MONTH FROM er.created_at) = $2 AND EXTRACT(YEAR FROM er.created_at) = $3
          OR (er.reviewed_at IS NOT NULL AND EXTRACT(MONTH FROM er.reviewed_at) = $2 AND EXTRACT(YEAR FROM er.reviewed_at) = $3)
        )
      ORDER BY COALESCE(er.reviewed_at, er.created_at) DESC
    `;

    const expensesResult = await DatabaseService.query(
      expensesQuery,
      [collectorId, targetMonth, targetYear]
    );

    expensesResult.rows.forEach((row: any) => {
      activities.push({
        id: `expense-${row.id}`,
        type: 'expense',
        action: row.action,
        action_ar: row.action_ar,
        timestamp: row.reviewed_at || row.timestamp,
        details: {
          amount: row.amount,
          description: row.description_ar,
          status: row.status,
        },
      });
    });

    // Sort by timestamp descending
    activities.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return activities;
  }

  /**
   * Get building-level statistics for a collector
   */
  static async getBuildingStatsForCollector(
    collectorId: string,
    month?: number,
    year?: number
  ): Promise<any[]> {
    const now = new Date();
    const targetMonth = month ?? now.getMonth() + 1;
    const targetYear = year ?? now.getFullYear();

    const paymentTableExists = await this.paymentTableExists();

    // Get expected rent per building (sum of all active lease rents)
    const expectedRentQuery = `
      SELECT 
        b.id as building_id,
        b.name_ar as building_name_ar,
        COALESCE(SUM(l.rent_amount), 0) as expected_rent
      FROM buildings b
      INNER JOIN collector_buildings cb ON cb.building_id = b.id
      INNER JOIN units u ON u.building_id = b.id
      LEFT JOIN leases l ON l.unit_id = u.id AND l.status = 'active'
      WHERE cb.collector_id = $1
      GROUP BY b.id, b.name_ar
      ORDER BY b.name_ar ASC
    `;

    const expectedResult = await DatabaseService.query(expectedRentQuery, [collectorId]);

    // Get collected amounts per building
    let collectedQuery = '';
    if (paymentTableExists) {
      collectedQuery = `
        SELECT 
          b.id as building_id,
          COALESCE(SUM(pt.amount), 0) as collected_amount
        FROM buildings b
        INNER JOIN collector_buildings cb ON cb.building_id = b.id
        INNER JOIN units u ON u.building_id = b.id
        INNER JOIN leases l ON l.unit_id = u.id
        INNER JOIN payments p ON p.lease_id = l.id
        INNER JOIN payment_transactions pt ON pt.payment_id = p.id
        WHERE cb.collector_id = $1
          AND pt.collector_id = $1
          AND EXTRACT(MONTH FROM pt.transaction_date) = $2
          AND EXTRACT(YEAR FROM pt.transaction_date) = $3
        GROUP BY b.id
      `;
    }

    // Get expenses per building
    const expensesQuery = `
      SELECT 
        b.id as building_id,
        COALESCE(SUM(CASE WHEN er.status = 'approved' THEN er.amount ELSE 0 END), 0) as expenses
      FROM buildings b
      INNER JOIN collector_buildings cb ON cb.building_id = b.id
      INNER JOIN expense_receipts er ON er.collector_id = cb.collector_id
      WHERE cb.collector_id = $1
        AND EXTRACT(MONTH FROM er.created_at) = $2
        AND EXTRACT(YEAR FROM er.created_at) = $3
      GROUP BY b.id
    `;

    const [collectedResult, expensesResult] = await Promise.all([
      paymentTableExists 
        ? DatabaseService.query(collectedQuery, [collectorId, targetMonth, targetYear])
        : Promise.resolve({ rows: [] }),
      DatabaseService.query(expensesQuery, [collectorId, targetMonth, targetYear]),
    ]);

    // Create maps for quick lookup
    const collectedMap = new Map<string, number>(
      collectedResult.rows.map((r: any) => [r.building_id, parseFloat(r.collected_amount || 0)] as [string, number])
    );
    const expensesMap = new Map<string, number>(
      expensesResult.rows.map((r: any) => [r.building_id, parseFloat(r.expenses || 0)] as [string, number])
    );

    // Combine results
    return expectedResult.rows.map((row: any) => {
      const buildingId = row.building_id;
      const expectedRent = parseFloat(row.expected_rent || 0);
      const collectedAmount = collectedMap.get(buildingId) || 0;
      const expenses = expensesMap.get(buildingId) || 0;
      const netRevenue = collectedAmount - expenses;
      const collectionRate = expectedRent > 0 ? (collectedAmount / expectedRent) * 100 : 0;

      return {
        building_id: buildingId,
        building_name_ar: row.building_name_ar,
        expected_rent: expectedRent,
        collected_amount: collectedAmount,
        expenses: expenses,
        net_revenue: netRevenue,
        collection_rate: collectionRate,
      };
    });
  }
}

