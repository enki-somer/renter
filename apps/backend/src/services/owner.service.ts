import bcrypt from 'bcryptjs';
import { DatabaseService } from './database.service';
import { ContractHTMLService } from './contract-html.service';
import {
  Owner,
  OwnerWithBuildings,
  OwnerBuilding,
  User,
  Building,
  CreateOwnerRequest,
  UpdateOwnerRequest,
  LinkOwnerToBuildingRequest,
  UpdateOwnerBuildingAreaRequest,
} from '../types';

export class OwnerService {
  /**
   * Create a new owner user
   */
  static async createOwner(data: CreateOwnerRequest, client?: any): Promise<Owner> {
    const dbClient = client || await DatabaseService.getClient();
    const shouldRelease = !client;

    try {
      if (!client) {
        await dbClient.query('BEGIN');
      }

      // Hash password
      const passwordHash = await bcrypt.hash(data.password, 10);

      // Create user with owner role
      const createUserQuery = `
        INSERT INTO users (email_or_phone, password_hash, role, status, name, phone, documents, national_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, email_or_phone, role, status, name, phone, documents, national_id, created_at, updated_at
      `;
      
      const userResult = await dbClient.query(createUserQuery, [
        data.username,
        passwordHash,
        'owner',
        'active',
        data.name,
        data.phone || null,
        data.documents ? JSON.stringify(data.documents) : '[]',
        data.national_id || null,
      ]);

      const user = userResult.rows[0] as User & { documents?: any; national_id?: string };

      if (!client) {
        await dbClient.query('COMMIT');
      }

      return {
        ...user,
        username: user.email_or_phone,
        buildings: [],
        documents: user.documents || [],
        national_id: user.national_id || undefined,
      } as Owner;
    } catch (error: any) {
      if (!client) {
        await dbClient.query('ROLLBACK');
      }
      throw error;
    } finally {
      if (shouldRelease) {
        dbClient.release();
      }
    }
  }

  /**
   * Get all owners (users with role='owner') with building relationships
   */
  static async getAllOwners(): Promise<OwnerWithBuildings[]> {
    const query = `
      SELECT 
        u.id,
        u.email_or_phone as username,
        u.role,
        u.status,
        u.name,
        u.phone,
        u.created_at,
        u.updated_at
      FROM users u
      WHERE u.role = 'owner'
      ORDER BY u.name ASC
    `;

    const result = await DatabaseService.query<User & { username: string }>(query);
    
    // Fetch buildings with area for each owner
    const owners = await Promise.all(
      result.rows.map(async (row) => {
        const ownerBuildings = await this.getOwnerBuildingsWithArea(row.id);
        const total_area_owned = ownerBuildings.reduce((sum, ob) => sum + Number(ob.owner_area_sqm), 0);
        
        // Get financial shares
        const financialShares = await this.getOwnerFinancialShares(row.id);
        
        return {
          ...row,
          username: row.username,
          owner_buildings: ownerBuildings,
          total_area_owned: parseFloat(total_area_owned.toFixed(2)),
          total_buildings_count: ownerBuildings.length,
          ...financialShares,
        } as OwnerWithBuildings;
      })
    );

    return owners;
  }

  /**
   * Get owner by ID with building relationships and share calculations
   */
  static async getOwnerById(id: string): Promise<OwnerWithBuildings | null> {
    const query = `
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
        u.updated_at
      FROM users u
      WHERE u.id = $1 AND u.role = 'owner'
    `;

    const result = await DatabaseService.query<User & { username: string; documents?: any; national_id?: string }>(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    const ownerBuildings = await this.getOwnerBuildingsWithArea(id);
    const total_area_owned = ownerBuildings.reduce((sum, ob) => sum + Number(ob.owner_area_sqm), 0);
    
    // Get financial shares
    const financialShares = await this.getOwnerFinancialShares(id);

    return {
      ...row,
      username: row.username,
      owner_buildings: ownerBuildings,
      total_area_owned: parseFloat(total_area_owned.toFixed(2)),
      total_buildings_count: ownerBuildings.length,
      documents: row.documents || [],
      national_id: row.national_id || undefined,
      ...financialShares,
    } as OwnerWithBuildings;
  }

  /**
   * Get buildings assigned to an owner (legacy method, kept for compatibility)
   */
  static async getOwnerBuildings(ownerId: string): Promise<Building[]> {
    const query = `
      SELECT b.*
      FROM buildings b
      INNER JOIN building_owners bo ON b.id = bo.building_id
      WHERE bo.owner_id = $1
      ORDER BY b.name_ar ASC
    `;

    const result = await DatabaseService.query<Building>(query, [ownerId]);
    return result.rows;
  }

  /**
   * Get buildings assigned to an owner with area and share percentage
   */
  static async getOwnerBuildingsWithArea(ownerId: string): Promise<OwnerBuilding[]> {
    const query = `
      SELECT
        b.*,
        bo.owner_area_sqm,
        bo.is_visible,
        CASE
          WHEN b.total_area_sqm > 0 THEN (bo.owner_area_sqm / b.total_area_sqm * 100)
          ELSE 0
        END as share_percentage
      FROM buildings b
      INNER JOIN building_owners bo ON b.id = bo.building_id
      WHERE bo.owner_id = $1 AND bo.owner_area_sqm IS NOT NULL
      ORDER BY b.name_ar ASC
    `;

    const result = await DatabaseService.query<Building & { owner_area_sqm: number; share_percentage: number; is_visible: boolean }>(query, [ownerId]);

    return result.rows.map(row => ({
      building: {
        id: row.id,
        name: row.name,
        name_ar: row.name_ar,
        address: row.address,
        address_ar: row.address_ar,
        total_floors: row.total_floors,
        total_area_sqm: row.total_area_sqm,
        description: row.description,
        description_ar: row.description_ar,
        building_number: row.building_number,
        mahalla: row.mahalla,
        zuqaq: row.zuqaq,
        street: row.street,
        qit3a: row.qit3a,
        created_at: row.created_at,
        updated_at: row.updated_at,
      },
      owner_area_sqm: row.owner_area_sqm,
      share_percentage: parseFloat((Number(row.share_percentage) || 0).toFixed(2)),
      is_visible: row.is_visible !== false,
    }));
  }

  /**
   * Update owner details
   */
  static async updateOwner(id: string, data: UpdateOwnerRequest): Promise<Owner> {
    const dbClient = await DatabaseService.getClient();
    
    try {
      await dbClient.query('BEGIN');

      // Build update query dynamically
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.name !== undefined) {
        updates.push(`name = $${paramIndex++}`);
        values.push(data.name);
      }
      if (data.phone !== undefined) {
        updates.push(`phone = $${paramIndex++}`);
        values.push(data.phone || null);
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
      if (data.documents !== undefined) {
        updates.push(`documents = $${paramIndex++}`);
        values.push(JSON.stringify(data.documents));
      }
      if (data.national_id !== undefined) {
        updates.push(`national_id = $${paramIndex++}`);
        values.push(data.national_id || null);
      }

      if (updates.length === 0) {
        throw new Error('No fields to update');
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const query = `
        UPDATE users
        SET ${updates.join(', ')}
        WHERE id = $${paramIndex} AND role = 'owner'
        RETURNING id, email_or_phone, role, status, name, phone, documents, national_id, created_at, updated_at
      `;

      const result = await dbClient.query<User & { documents?: any; national_id?: string }>(query, values);
      
      if (result.rows.length === 0) {
        throw new Error('Owner not found');
      }

      await dbClient.query('COMMIT');

      const user = result.rows[0];
      if (data.status !== undefined) {
        const buildingsResult = await DatabaseService.query<{ building_id: string }>(
          'SELECT building_id FROM building_owners WHERE owner_id = $1',
          [id]
        );
        for (const row of buildingsResult.rows) {
          ContractHTMLService.regenerateContractsForBuilding(row.building_id).catch((err) =>
            console.error('[OwnerService] Failed to regenerate contracts for building:', err)
          );
        }
      }
      return {
        ...user,
        username: user.email_or_phone,
        buildings: [],
        documents: user.documents || [],
        national_id: user.national_id || undefined,
      } as Owner;
    } catch (error) {
      await dbClient.query('ROLLBACK');
      throw error;
    } finally {
      dbClient.release();
    }
  }

  /**
   * Delete owner (only if not linked to any buildings)
   */
  static async deleteOwner(id: string): Promise<void> {
    const dbClient = await DatabaseService.getClient();
    
    try {
      await dbClient.query('BEGIN');

      // Check if owner is linked to any buildings
      const checkQuery = `
        SELECT COUNT(*) as count
        FROM building_owners
        WHERE owner_id = $1
      `;
      const checkResult = await dbClient.query(checkQuery, [id]);
      
      if (parseInt(checkResult.rows[0].count) > 0) {
        throw new Error('Cannot delete owner: owner is linked to one or more buildings. Please unlink all buildings first.');
      }

      // Delete owner (user record)
      const deleteQuery = `
        DELETE FROM users
        WHERE id = $1 AND role = 'owner'
      `;
      const deleteResult = await dbClient.query(deleteQuery, [id]);
      
      if (deleteResult.rowCount === 0) {
        throw new Error('Owner not found');
      }

      await dbClient.query('COMMIT');
    } catch (error) {
      await dbClient.query('ROLLBACK');
      throw error;
    } finally {
      dbClient.release();
    }
  }

  /**
   * Link owner to building with area
   */
  static async linkOwnerToBuilding(ownerId: string, data: LinkOwnerToBuildingRequest): Promise<void> {
    const dbClient = await DatabaseService.getClient();
    
    try {
      await dbClient.query('BEGIN');

      // Validate owner exists and has owner role
      const ownerCheck = await dbClient.query(
        'SELECT id FROM users WHERE id = $1 AND role = $2',
        [ownerId, 'owner']
      );
      
      if (ownerCheck.rows.length === 0) {
        throw new Error('Owner not found or invalid role');
      }

      // Get building total area
      const buildingQuery = await dbClient.query(
        'SELECT total_area_sqm FROM buildings WHERE id = $1',
        [data.building_id]
      );
      
      if (buildingQuery.rows.length === 0) {
        throw new Error('Building not found');
      }

      const buildingTotalArea = buildingQuery.rows[0].total_area_sqm;
      
      if (!buildingTotalArea || buildingTotalArea <= 0) {
        throw new Error('Building must have a valid total_area_sqm set');
      }

      // Validate area > 0
      if (data.owner_area_sqm <= 0) {
        throw new Error('Owner area must be greater than 0');
      }

      // Get current total allocated area for this building
      const allocatedQuery = await dbClient.query(
        `SELECT COALESCE(SUM(owner_area_sqm), 0) as total_allocated
         FROM building_owners
         WHERE building_id = $1 AND owner_id != $2`,
        [data.building_id, ownerId]
      );
      
      const totalAllocated = parseFloat(allocatedQuery.rows[0].total_allocated || '0');
      const newTotal = totalAllocated + data.owner_area_sqm;

      // Validate sum doesn't exceed building total area
      if (newTotal > buildingTotalArea) {
        const remaining = buildingTotalArea - totalAllocated;
        throw new Error(
          `Total allocated area (${newTotal.toFixed(2)} m²) exceeds building total area (${buildingTotalArea.toFixed(2)} m²). ` +
          `Remaining available area: ${remaining.toFixed(2)} m²`
        );
      }

      // Insert or update building_owners relationship
      const isVisible = data.is_visible !== undefined ? data.is_visible : true;
      await dbClient.query(
        `INSERT INTO building_owners (owner_id, building_id, owner_area_sqm, is_visible)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (owner_id, building_id)
         DO UPDATE SET owner_area_sqm = $3, is_visible = $4, created_at = CURRENT_TIMESTAMP`,
        [ownerId, data.building_id, data.owner_area_sqm, isVisible]
      );

      await dbClient.query('COMMIT');

      ContractHTMLService.regenerateContractsForBuilding(data.building_id).catch((err) =>
        console.error('[OwnerService] Failed to regenerate contracts after link:', err)
      );
    } catch (error) {
      await dbClient.query('ROLLBACK');
      throw error;
    } finally {
      dbClient.release();
    }
  }

  /**
   * Unlink owner from building
   */
  static async unlinkOwnerFromBuilding(ownerId: string, buildingId: string): Promise<void> {
    const dbClient = await DatabaseService.getClient();
    
    try {
      await dbClient.query('BEGIN');

      const result = await dbClient.query(
        'DELETE FROM building_owners WHERE owner_id = $1 AND building_id = $2',
        [ownerId, buildingId]
      );

      if (result.rowCount === 0) {
        throw new Error('Owner-building relationship not found');
      }

      await dbClient.query('COMMIT');
    } catch (error) {
      await dbClient.query('ROLLBACK');
      throw error;
    } finally {
      dbClient.release();
    }
  }

  /**
   * Update owner's area in a building
   */
  static async updateOwnerBuildingArea(
    ownerId: string,
    buildingId: string,
    data: UpdateOwnerBuildingAreaRequest
  ): Promise<void> {
    const dbClient = await DatabaseService.getClient();
    
    try {
      await dbClient.query('BEGIN');

      // Validate relationship exists
      const relationshipCheck = await dbClient.query(
        'SELECT owner_area_sqm FROM building_owners WHERE owner_id = $1 AND building_id = $2',
        [ownerId, buildingId]
      );
      
      if (relationshipCheck.rows.length === 0) {
        throw new Error('Owner-building relationship not found');
      }

      // Get building total area
      const buildingQuery = await dbClient.query(
        'SELECT total_area_sqm FROM buildings WHERE id = $1',
        [buildingId]
      );
      
      if (buildingQuery.rows.length === 0) {
        throw new Error('Building not found');
      }

      const buildingTotalArea = buildingQuery.rows[0].total_area_sqm;
      
      if (!buildingTotalArea || buildingTotalArea <= 0) {
        throw new Error('Building must have a valid total_area_sqm set');
      }

      // Validate area > 0
      if (data.owner_area_sqm <= 0) {
        throw new Error('Owner area must be greater than 0');
      }

      // Get current total allocated area excluding this owner's current area
      const allocatedQuery = await dbClient.query(
        `SELECT COALESCE(SUM(owner_area_sqm), 0) as total_allocated
         FROM building_owners
         WHERE building_id = $1 AND owner_id != $2`,
        [buildingId, ownerId]
      );
      
      const totalAllocated = parseFloat(allocatedQuery.rows[0].total_allocated || '0');
      const newTotal = totalAllocated + data.owner_area_sqm;

      // Validate sum doesn't exceed building total area
      if (newTotal > buildingTotalArea) {
        const remaining = buildingTotalArea - totalAllocated;
        throw new Error(
          `Total allocated area (${newTotal.toFixed(2)} m²) exceeds building total area (${buildingTotalArea.toFixed(2)} m²). ` +
          `Remaining available area: ${remaining.toFixed(2)} m²`
        );
      }

      // Update owner_area_sqm and optionally is_visible
      const updates: string[] = ['owner_area_sqm = $1'];
      const values: any[] = [data.owner_area_sqm];
      let paramIdx = 2;
      if (data.is_visible !== undefined) {
        updates.push(`is_visible = $${paramIdx++}`);
        values.push(data.is_visible);
      }
      values.push(ownerId, buildingId);
      await dbClient.query(
        `UPDATE building_owners
         SET ${updates.join(', ')}
         WHERE owner_id = $${paramIdx} AND building_id = $${paramIdx + 1}`,
        values
      );

      await dbClient.query('COMMIT');

      if (data.is_visible !== undefined) {
        ContractHTMLService.regenerateContractsForBuilding(buildingId).catch((err) =>
          console.error('[OwnerService] Failed to regenerate contracts:', err)
        );
      }
    } catch (error) {
      await dbClient.query('ROLLBACK');
      throw error;
    } finally {
      dbClient.release();
    }
  }

  /**
   * Calculate owner's share percentage
   */
  static getOwnerShare(ownerArea: number, buildingTotalArea: number): number {
    if (!buildingTotalArea || buildingTotalArea <= 0) {
      return 0;
    }
    return parseFloat(((ownerArea / buildingTotalArea) * 100).toFixed(2));
  }

  /**
   * Calculate owner's share from collection amount
   */
  static calculateOwnerShareFromCollection(
    totalCollection: number,
    ownerArea: number,
    buildingTotalArea: number
  ): number {
    const sharePercentage = this.getOwnerShare(ownerArea, buildingTotalArea);
    return parseFloat(((totalCollection * sharePercentage) / 100).toFixed(2));
  }

  /**
   * Calculate owner's share from expense amount
   */
  static calculateOwnerShareFromExpense(
    totalExpense: number,
    ownerArea: number,
    buildingTotalArea: number
  ): number {
    const sharePercentage = this.getOwnerShare(ownerArea, buildingTotalArea);
    return parseFloat(((totalExpense * sharePercentage) / 100).toFixed(2));
  }

  /**
   * Get owner's financial shares from collections and expenses
   */
  static async getOwnerFinancialShares(ownerId: string): Promise<{
    total_collections_share: number;
    total_expenses_share: number;
    net_amount: number;
    pending_advances_balance?: number;
    cancellation_refunds_share?: number;
    cancellation_refunds_rent_services_share?: number;
    cancellation_refunds_insurance_share?: number;
  }> {
    // Get owner's buildings with their area shares
    const ownerBuildings = await this.getOwnerBuildingsWithArea(ownerId);
    
    if (ownerBuildings.length === 0) {
      return {
        total_collections_share: 0,
        total_expenses_share: 0,
        net_amount: 0,
        cancellation_refunds_share: 0,
        cancellation_refunds_rent_services_share: 0,
        cancellation_refunds_insurance_share: 0,
      };
    }

    const buildingIds = ownerBuildings.map(ob => ob.building.id);
    const buildingShares = new Map<string, number>();
    ownerBuildings.forEach(ob => {
      buildingShares.set(ob.building.id, ob.share_percentage);
    });

    // Calculate collections share
    // Sum of paid_amount from payments for units in owner's buildings
    const collectionsQuery = `
      SELECT 
        COALESCE(SUM(pt.amount), 0) as total_collections
      FROM payment_transactions pt
      INNER JOIN payments p ON p.id = pt.payment_id
      INNER JOIN leases l ON l.id = p.lease_id
      INNER JOIN units u ON u.id = l.unit_id
      WHERE u.building_id = ANY($1::uuid[])
        AND p.status IN ('paid', 'partial')
    `;

    const collectionsResult = await DatabaseService.query<{ total_collections: string }>(
      collectionsQuery,
      [buildingIds]
    );

    const totalCollections = parseFloat(collectionsResult.rows[0]?.total_collections || '0');

    // Calculate collections share per building and sum
    let totalCollectionsShare = 0;
    for (const ob of ownerBuildings) {
      const buildingTotalArea = Number(ob.building.total_area_sqm) || 0;
      if (buildingTotalArea > 0) {
        // Get collections for this specific building
        const buildingCollectionsQuery = `
          SELECT 
            COALESCE(SUM(pt.amount), 0) as building_collections
          FROM payment_transactions pt
          INNER JOIN payments p ON p.id = pt.payment_id
          INNER JOIN leases l ON l.id = p.lease_id
          INNER JOIN units u ON u.id = l.unit_id
          WHERE u.building_id = $1
            AND p.status IN ('paid', 'partial')
        `;
        const buildingCollectionsResult = await DatabaseService.query<{ building_collections: string }>(
          buildingCollectionsQuery,
          [ob.building.id]
        );
        const buildingCollections = parseFloat(buildingCollectionsResult.rows[0]?.building_collections || '0');
        const ownerShare = this.calculateOwnerShareFromCollection(
          buildingCollections,
          ob.owner_area_sqm,
          buildingTotalArea
        );
        totalCollectionsShare += ownerShare;
      }
    }

    // Calculate expenses share
    // Expenses are now directly linked to buildings via building_id
    // Get approved expenses for owner's buildings
    const expensesQuery = `
      SELECT 
        er.building_id,
        COALESCE(SUM(er.amount), 0) as building_expenses
      FROM expense_receipts er
      WHERE er.building_id = ANY($1::uuid[])
        AND er.status = 'approved'
      GROUP BY er.building_id
    `;

    const expensesResult = await DatabaseService.query<{ building_id: string; building_expenses: string }>(
      expensesQuery,
      [buildingIds]
    );

    let totalExpensesShare = 0;
    for (const expenseRow of expensesResult.rows) {
      const ob = ownerBuildings.find(o => o.building.id === expenseRow.building_id);
      if (ob) {
        const buildingTotalArea = Number(ob.building.total_area_sqm) || 0;
        if (buildingTotalArea > 0) {
          const buildingExpenses = parseFloat(expenseRow.building_expenses || '0');
          const ownerShare = this.calculateOwnerShareFromExpense(
            buildingExpenses,
            ob.owner_area_sqm,
            buildingTotalArea
          );
          totalExpensesShare += ownerShare;
        }
      }
    }

    // Handle expenses without building_id (legacy expenses)
    // These should be distributed across collector's buildings proportionally
    const expensesWithoutBuildingQuery = `
      SELECT 
        er.collector_id,
        COALESCE(SUM(er.amount), 0) as collector_expenses
      FROM expense_receipts er
      INNER JOIN collector_buildings cb ON cb.collector_id = er.collector_id
      WHERE cb.building_id = ANY($1::uuid[])
        AND er.status = 'approved'
        AND er.building_id IS NULL
      GROUP BY er.collector_id
    `;

    const expensesWithoutBuildingResult = await DatabaseService.query<{ collector_id: string; collector_expenses: string }>(
      expensesWithoutBuildingQuery,
      [buildingIds]
    );

    // For each collector, distribute expenses across their buildings proportionally
    for (const expenseRow of expensesWithoutBuildingResult.rows) {
      // Get buildings for this collector that are owned by this owner
      const collectorBuildingsQuery = `
        SELECT 
          cb.building_id,
          b.total_area_sqm
        FROM collector_buildings cb
        INNER JOIN buildings b ON b.id = cb.building_id
        WHERE cb.collector_id = $1
          AND cb.building_id = ANY($2::uuid[])
      `;
      const collectorBuildingsResult = await DatabaseService.query<{ building_id: string; total_area_sqm: number }>(
        collectorBuildingsQuery,
        [expenseRow.collector_id, buildingIds]
      );

      const totalArea = collectorBuildingsResult.rows.reduce((sum, b) => sum + Number(b.total_area_sqm || 0), 0);
      const collectorExpenses = parseFloat(expenseRow.collector_expenses || '0');

      if (totalArea > 0) {
        for (const buildingRow of collectorBuildingsResult.rows) {
          const ob = ownerBuildings.find(o => o.building.id === buildingRow.building_id);
          if (ob) {
            const buildingArea = Number(buildingRow.total_area_sqm) || 0;
            const buildingExpenseShare = (collectorExpenses * buildingArea) / totalArea;
            const ownerShare = this.calculateOwnerShareFromExpense(
              buildingExpenseShare,
              ob.owner_area_sqm,
              Number(ob.building.total_area_sqm) || 0
            );
            totalExpensesShare += ownerShare;
          }
        }
      }
    }

    // Add employee salary payments per building to expenses share
    const salaryQuery = `
      SELECT building_id, COALESCE(SUM(amount), 0) AS salary_total
      FROM employee_salary_payments
      WHERE building_id = ANY($1::uuid[])
      GROUP BY building_id
    `;
    const salaryResult = await DatabaseService.query<{ building_id: string; salary_total: string }>(
      salaryQuery,
      [buildingIds]
    );
    for (const salaryRow of salaryResult.rows) {
      const ob = ownerBuildings.find(o => o.building.id === salaryRow.building_id);
      if (ob) {
        const buildingTotalArea = Number(ob.building.total_area_sqm) || 0;
        if (buildingTotalArea > 0) {
          const salaryTotal = parseFloat(salaryRow.salary_total || '0');
          const ownerShare = this.calculateOwnerShareFromExpense(salaryTotal, ob.owner_area_sqm, buildingTotalArea);
          totalExpensesShare += ownerShare;
        }
      }
    }

    // Add collector salary payments per building to expenses share
    const collectorSalaryResult = await DatabaseService.query<{ building_id: string; salary_total: string }>(
      `SELECT building_id, COALESCE(SUM(amount), 0) AS salary_total
       FROM collector_salary_payments
       WHERE building_id = ANY($1::uuid[])
       GROUP BY building_id`,
      [buildingIds]
    );
    for (const row of collectorSalaryResult.rows) {
      const ob = ownerBuildings.find(o => o.building.id === row.building_id);
      if (ob) {
        const buildingTotalArea = Number(ob.building.total_area_sqm) || 0;
        if (buildingTotalArea > 0) {
          const ownerShare = this.calculateOwnerShareFromExpense(
            parseFloat(row.salary_total || '0'), ob.owner_area_sqm, buildingTotalArea
          );
          totalExpensesShare += ownerShare;
        }
      }
    }

    // Lease cancellation refunds: rent+services reduce rent collection share; insurance refunds reduce
    // insurance income only (not net when insurance isn't part of this summary — all-time has no insurance line).
    let rentServicesRefundOwnerShare = 0;
    let insuranceRefundOwnerShare = 0;
    try {
      const refundsQuery = `
        SELECT building_id,
          COALESCE(SUM(rent_refund_amount + services_refund_amount), 0) AS rs_total,
          COALESCE(SUM(insurance_refund_amount), 0) AS ins_total
        FROM lease_cancellation_refunds
        WHERE building_id = ANY($1::uuid[])
        GROUP BY building_id
      `;
      const refundsResult = await DatabaseService.query<{
        building_id: string;
        rs_total: string;
        ins_total: string;
      }>(refundsQuery, [buildingIds]);
      for (const row of refundsResult.rows) {
        const ob = ownerBuildings.find(o => o.building.id === row.building_id);
        if (ob) {
          const buildingTotalArea = Number(ob.building.total_area_sqm) || 0;
          if (buildingTotalArea > 0) {
            rentServicesRefundOwnerShare += this.calculateOwnerShareFromCollection(
              parseFloat(row.rs_total || '0'), ob.owner_area_sqm, buildingTotalArea
            );
            insuranceRefundOwnerShare += this.calculateOwnerShareFromCollection(
              parseFloat(row.ins_total || '0'), ob.owner_area_sqm, buildingTotalArea
            );
          }
        }
      }
    } catch (_) {
      // Table may not exist yet — ignore
    }

    const totalCancellationRefundsShare = rentServicesRefundOwnerShare + insuranceRefundOwnerShare;

    // Get pending advances balance (only loans supported)
    // Loans: money given to owner (they owe us back) - reduces their net profit
    const advancesQuery = `
      SELECT 
        COALESCE(SUM(remaining_balance), 0) as total_pending_loans
      FROM owner_advances
      WHERE owner_id = $1
        AND status IN ('pending', 'partially_settled')
        AND transaction_type = 'loan'
    `;

    const advancesResult = await DatabaseService.query<{ 
      total_pending_loans: string;
    }>(advancesQuery, [ownerId]);

    const totalPendingLoans = parseFloat(advancesResult.rows[0]?.total_pending_loans || '0');
    
    // Loans reduce owner's net amount (money they owe us back)
    const pendingAdvancesBalance = totalPendingLoans;

    // Net = (rent/service collection share after rent+services refunds) - expenses - loans.
    // Insurance refunds are not subtracted here (all-time summary has no insurance income line).
    const netCollectionsAfterRentRefunds = totalCollectionsShare - rentServicesRefundOwnerShare;
    const netAmount = netCollectionsAfterRentRefunds - totalExpensesShare - pendingAdvancesBalance;

    return {
      total_collections_share: parseFloat(netCollectionsAfterRentRefunds.toFixed(2)),
      total_expenses_share: parseFloat(totalExpensesShare.toFixed(2)),
      net_amount: parseFloat(netAmount.toFixed(2)),
      pending_advances_balance: parseFloat(pendingAdvancesBalance.toFixed(2)),
      cancellation_refunds_share: parseFloat(totalCancellationRefundsShare.toFixed(2)),
      cancellation_refunds_rent_services_share: parseFloat(rentServicesRefundOwnerShare.toFixed(2)),
      cancellation_refunds_insurance_share: parseFloat(insuranceRefundOwnerShare.toFixed(2)),
    };
  }

  /**
   * Link owners to a building (legacy method, kept for backward compatibility)
   * Note: This method doesn't set owner_area_sqm. Use linkOwnerToBuilding for new implementations.
   */
  static async linkOwnersToBuilding(buildingId: string, ownerIds: string[], client?: any): Promise<void> {
    const dbClient = client || await DatabaseService.getClient();
    const shouldRelease = !client;

    try {
      if (!client) {
        await dbClient.query('BEGIN');
      }

      // Validate that all owner_ids exist and have role='owner'
      if (ownerIds.length > 0) {
        const validateQuery = `
          SELECT id FROM users 
          WHERE id = ANY($1::uuid[]) AND role = 'owner'
        `;
        const validateResult = await dbClient.query(validateQuery, [ownerIds]);
        
        if (validateResult.rows.length !== ownerIds.length) {
          throw new Error('One or more owner IDs are invalid or do not have owner role');
        }

        // Delete existing relationships
        await dbClient.query(
          'DELETE FROM building_owners WHERE building_id = $1',
          [buildingId]
        );

        // Insert new relationships (without area - legacy behavior)
        for (const ownerId of ownerIds) {
          await dbClient.query(
            'INSERT INTO building_owners (owner_id, building_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
            [ownerId, buildingId]
          );
        }
      }

      if (!client) {
        await dbClient.query('COMMIT');
      }
    } catch (error) {
      if (!client) {
        await dbClient.query('ROLLBACK');
      }
      throw error;
    } finally {
      if (shouldRelease) {
        dbClient.release();
      }
    }
  }

  /**
   * Get collectors assigned to a building
   */
  static async getBuildingCollectors(buildingId: string): Promise<Array<{ id: string; name: string; phone?: string }>> {
    const query = `
      SELECT 
        u.id,
        u.name,
        u.phone
      FROM users u
      INNER JOIN collector_buildings cb ON cb.collector_id = u.id
      WHERE cb.building_id = $1 AND u.role = 'collector' AND u.status = 'active'
      ORDER BY u.name ASC
    `;

    const result = await DatabaseService.query<{ id: string; name: string; phone?: string }>(query, [buildingId]);
    return result.rows;
  }

  /**
   * Get owner dashboard data
   */
  static async getOwnerDashboardData(ownerId: string, month?: number, year?: number, buildingId?: string): Promise<{
    buildings: Array<OwnerBuilding & {
      collectors: Array<{ id: string; name: string; phone?: string }>;
      total_units: number;
      occupied_units: number;
    }>;
    financial_summary: {
      total_collections_share: number;
      total_expenses_share: number;
      net_amount: number;
      total_area_owned: number;
      settlements_this_period: number;
      insurance_collections_share: number;
      cancellation_refunds_share: number;
      cancellation_refunds_rent_services_share: number;
      cancellation_refunds_insurance_share: number;
    };
  }> {
    // Get owner's buildings with area
    let ownerBuildings = await this.getOwnerBuildingsWithArea(ownerId);
    
    // Filter by buildingId if provided
    if (buildingId) {
      ownerBuildings = ownerBuildings.filter(ob => ob.building.id === buildingId);
      if (ownerBuildings.length === 0) {
        return {
          buildings: [],
          financial_summary: {
            total_collections_share: 0,
            total_expenses_share: 0,
            net_amount: 0,
            total_area_owned: 0,
            settlements_this_period: 0,
            insurance_collections_share: 0,
            cancellation_refunds_share: 0,
            cancellation_refunds_rent_services_share: 0,
            cancellation_refunds_insurance_share: 0,
          },
        };
      }
    }
    
    if (ownerBuildings.length === 0) {
      return {
        buildings: [],
        financial_summary: {
          total_collections_share: 0,
          total_expenses_share: 0,
          net_amount: 0,
          total_area_owned: 0,
          settlements_this_period: 0,
          insurance_collections_share: 0,
          cancellation_refunds_share: 0,
          cancellation_refunds_rent_services_share: 0,
          cancellation_refunds_insurance_share: 0,
        },
      };
    }

    // Period-based summary for all buildings or a single building (same source as financial report)
    const financialShares = await this.getOwnerFinancialSummary(ownerId, month, year, buildingId);
    const total_area_owned = ownerBuildings.reduce((sum, ob) => sum + Number(ob.owner_area_sqm), 0);

    // Get buildings with collectors and unit counts
    const buildingsWithDetails = await Promise.all(
      ownerBuildings.map(async (ob) => {
        const collectors = await this.getBuildingCollectors(ob.building.id);
        
        // Get unit counts
        const unitsQuery = `
          SELECT 
            COUNT(*) as total_units,
            COUNT(CASE WHEN l.id IS NOT NULL THEN 1 END) as occupied_units
          FROM units u
          LEFT JOIN leases l ON u.id = l.unit_id AND l.status = 'active'
          WHERE u.building_id = $1
        `;
        const unitsResult = await DatabaseService.query<{ total_units: string; occupied_units: string }>(
          unitsQuery,
          [ob.building.id]
        );

        // Get total building income (cash-in during month — legacy charts)
        const totalIncome = await this.getBuildingTotalIncome(ob.building.id, month, year);
        const periodRent = await this.getBuildingPeriodRentCollectionStats(ob.building.id, month, year);

        return {
          ...ob,
          collectors,
          total_units: parseInt(unitsResult.rows[0]?.total_units || '0'),
          occupied_units: parseInt(unitsResult.rows[0]?.occupied_units || '0'),
          total_income: totalIncome,
          period_rent_expected: periodRent.period_rent_expected,
          period_rent_collected: periodRent.period_rent_collected,
          period_rent_outstanding: periodRent.period_rent_outstanding,
        };
      })
    );

    return {
      buildings: buildingsWithDetails,
      financial_summary: {
        total_collections_share: financialShares.total_collections_share,
        total_expenses_share: financialShares.total_expenses_share,
        net_amount: financialShares.net_amount,
        total_area_owned: parseFloat(total_area_owned.toFixed(2)),
        settlements_this_period: financialShares.settlements_this_period ?? 0,
        insurance_collections_share: financialShares.insurance_collections_share ?? 0,
        cancellation_refunds_share: financialShares.cancellation_refunds_share ?? 0,
        cancellation_refunds_rent_services_share:
          financialShares.cancellation_refunds_rent_services_share ?? 0,
        cancellation_refunds_insurance_share:
          financialShares.cancellation_refunds_insurance_share ?? 0,
      },
    };
  }

  /**
   * Get owner building details with units, renters, collectors
   */
  static async getOwnerBuildingDetails(ownerId: string, buildingId: string): Promise<{
    building: Building;
    owner_area_sqm: number;
    share_percentage: number;
    collectors: Array<{ id: string; name: string; phone?: string }>;
    units: Array<{
      id: string;
      unit_number: string;
      unit_display_name?: string;
      unit_type: string;
      unit_type_ar: string;
      area_sqm?: number;
      bedrooms?: number;
      bathrooms?: number;
      floor_number: number;
      renter?: {
        id: string;
        name: string;
        phone?: string;
        email?: string;
      };
      lease?: {
        id: string;
        rent_amount: number;
        rent_type: string;
        rent_type_ar: string;
        status: string;
        lease_start_date: string;
        lease_end_date?: string;
        payment_day: number;
        contract_file?: string;
      };
    }>;
  } | null> {
    // Verify owner owns this building
    const ownerBuilding = await this.getOwnerBuildingsWithArea(ownerId);
    const ob = ownerBuilding.find(b => b.building.id === buildingId);
    
    if (!ob) {
      return null;
    }

    // Get collectors
    const collectors = await this.getBuildingCollectors(buildingId);

    // Get units with renters and leases
    const unitsQuery = `
      SELECT 
        u.id,
        u.unit_number,
        u.unit_display_name,
        u.unit_type,
        u.unit_type_ar,
        u.area_sqm,
        u.bedrooms,
        u.bathrooms,
        f.floor_number,
        CASE WHEN r.id IS NOT NULL THEN
          json_build_object(
            'id', r.id::text,
            'name', r.name,
            'phone', r.phone,
            'email', r.email,
            'profile_picture', CASE WHEN r.profile_picture IS NOT NULL AND r.profile_picture_mime_type IS NOT NULL
              THEN encode(r.profile_picture, 'base64')
              ELSE NULL END,
            'profile_picture_mime_type', r.profile_picture_mime_type
          )::jsonb
        ELSE NULL END as renter,
        CASE WHEN l.id IS NOT NULL THEN
          json_build_object(
            'id', l.id::text,
            'rent_amount', l.rent_amount,
            'rent_type', l.rent_type,
            'rent_type_ar', l.rent_type_ar,
            'status', l.status,
            'lease_start_date', l.lease_start_date::text,
            'lease_end_date', CASE WHEN l.lease_end_date IS NOT NULL THEN l.lease_end_date::text ELSE NULL END,
            'payment_day', l.payment_day,
            'contract_file', l.contract_file
          )::jsonb
        ELSE NULL END as lease
      FROM units u
      INNER JOIN floors f ON f.id = u.floor_id
      LEFT JOIN leases l ON u.id = l.unit_id AND l.status = 'active'
      LEFT JOIN renters r ON l.renter_id = r.id
      WHERE u.building_id = $1
      ORDER BY f.floor_number ASC, u.unit_number ASC
    `;

    const unitsResult = await DatabaseService.query(unitsQuery, [buildingId]);

    return {
      building: ob.building,
      owner_area_sqm: ob.owner_area_sqm,
      share_percentage: ob.share_percentage,
      collectors,
      units: unitsResult.rows.map(row => {
        const renter = row.renter ? (typeof row.renter === 'string' ? JSON.parse(row.renter) : row.renter) : undefined;
        const lease = row.lease ? (typeof row.lease === 'string' ? JSON.parse(row.lease) : row.lease) : undefined;
        
        // Convert base64 profile picture to data URL if present
        let renterWithPicture = renter;
        if (renter && renter.profile_picture && renter.profile_picture_mime_type) {
          renterWithPicture = {
            ...renter,
            profile_picture: `data:${renter.profile_picture_mime_type};base64,${renter.profile_picture}`,
          };
        }
        
        return {
          id: row.id,
          unit_number: row.unit_number,
          unit_display_name: row.unit_display_name,
          unit_type: row.unit_type,
          unit_type_ar: row.unit_type_ar,
          area_sqm: row.area_sqm ? parseFloat(row.area_sqm) : undefined,
          bedrooms: row.bedrooms ? parseInt(row.bedrooms) : undefined,
          bathrooms: row.bathrooms ? parseInt(row.bathrooms) : undefined,
          floor_number: parseInt(row.floor_number),
          renter: renterWithPicture,
          lease,
        };
      }),
    };
  }

  /**
   * Get owner audit trail (collections, expenses, admin collections)
   */
  static async getOwnerAuditTrail(ownerId: string, month?: number, year?: number, buildingId?: string): Promise<Array<{
    id: string;
    type: 'collection' | 'admin_collection' | 'expense_approved' | 'expense_rejected' | 'advance_loan' | 'advance_debt' | 'advance_settled' | 'lease_cancellation_refund';
    amount: number;
    description?: string;
    description_ar?: string;
    collector_name?: string;
    collector_name_ar?: string;
    building_name?: string;
    building_name_ar?: string;
    unit_number?: string;
    renter_name?: string;
    created_at: string;
    metadata?: any;
  }>> {
    // Get owner's buildings
    let ownerBuildings = await this.getOwnerBuildingsWithArea(ownerId);
    
    // Filter by buildingId if provided
    if (buildingId) {
      ownerBuildings = ownerBuildings.filter(ob => ob.building.id === buildingId);
      if (ownerBuildings.length === 0) {
        return [];
      }
    }
    
    const buildingIds = ownerBuildings.map(ob => ob.building.id);

    if (buildingIds.length === 0) {
      return [];
    }

    const now = new Date();
    const targetMonth = month || now.getMonth() + 1;
    const targetYear = year || now.getFullYear();

    const auditTrail: Array<{
      id: string;
      type: 'collection' | 'admin_collection' | 'expense_approved' | 'expense_rejected' | 'advance_loan' | 'advance_debt' | 'advance_settled' | 'lease_cancellation_refund';
      amount: number;
      description?: string;
      description_ar?: string;
      collector_name?: string;
      collector_name_ar?: string;
      building_name?: string;
      building_name_ar?: string;
      unit_number?: string;
      renter_name?: string;
      created_at: string;
      metadata?: any;
    }> = [];

    // Get collector collections (payment_transactions)
    const collectionsQuery = `
      SELECT 
        pt.id,
        pt.amount,
        pt.transaction_date as created_at,
        pt.notes,
        pt.notes_ar,
        pt.collector_name,
        pt.payment_method,
        u.unit_number,
        r.name as renter_name,
        b.name_ar as building_name_ar,
        b.name as building_name,
        u.id as unit_id,
        p.id as payment_id
      FROM payment_transactions pt
      INNER JOIN payments p ON p.id = pt.payment_id
      INNER JOIN leases l ON l.id = p.lease_id
      INNER JOIN units u ON u.id = l.unit_id
      INNER JOIN buildings b ON b.id = u.building_id
      LEFT JOIN renters r ON r.id = l.renter_id
      WHERE u.building_id = ANY($1::uuid[])
        AND EXTRACT(MONTH FROM p.period_start) = $2
        AND EXTRACT(YEAR FROM p.period_start) = $3
        AND p.status IN ('paid', 'partial', 'partial_overdue')
        AND p.paid_amount > 0
        AND (p.payment_type IS NULL OR p.payment_type != 'insurance')
      ORDER BY pt.transaction_date DESC
    `;

    const collectionsResult = await DatabaseService.query(collectionsQuery, [
      buildingIds,
      targetMonth,
      targetYear,
    ]);

    collectionsResult.rows.forEach(row => {
      auditTrail.push({
        id: row.id,
        type: 'collection',
        amount: parseFloat(row.amount),
        description: row.notes,
        description_ar: row.notes_ar,
        collector_name: row.collector_name,
        building_name: row.building_name,
        building_name_ar: row.building_name_ar,
        unit_number: row.unit_number,
        renter_name: row.renter_name,
        created_at: row.created_at,
        metadata: {
          payment_id: row.payment_id,
          unit_id: row.unit_id,
          payment_method: row.payment_method,
        },
      });
    });

    // Get admin collections (payments with admin collector or no collector)
    const adminCollectionsQuery = `
      SELECT 
        p.id,
        p.paid_amount as amount,
        p.payment_date as created_at,
        p.notes,
        p.notes_ar,
        u.unit_number,
        r.name as renter_name,
        b.name_ar as building_name_ar,
        b.name as building_name,
        u.id as unit_id
      FROM payments p
      INNER JOIN leases l ON l.id = p.lease_id
      INNER JOIN units u ON u.id = l.unit_id
      INNER JOIN buildings b ON b.id = u.building_id
      LEFT JOIN renters r ON r.id = l.renter_id
      WHERE u.building_id = ANY($1::uuid[])
        AND EXTRACT(MONTH FROM p.period_start) = $2
        AND EXTRACT(YEAR FROM p.period_start) = $3
        AND p.status IN ('paid', 'partial', 'partial_overdue')
        AND p.paid_amount > 0
        AND (p.collector_id IS NULL OR NOT EXISTS (
          SELECT 1 FROM users u2 WHERE u2.id = p.collector_id AND u2.role = 'collector'
        ))
        AND (p.payment_type IS NULL OR p.payment_type != 'insurance')
      ORDER BY p.payment_date DESC
    `;

    const adminCollectionsResult = await DatabaseService.query(adminCollectionsQuery, [
      buildingIds,
      targetMonth,
      targetYear,
    ]);

    adminCollectionsResult.rows.forEach(row => {
      auditTrail.push({
        id: row.id,
        type: 'admin_collection',
        amount: parseFloat(row.amount || '0'),
        description: row.notes,
        description_ar: row.notes_ar,
        building_name: row.building_name,
        building_name_ar: row.building_name_ar,
        unit_number: row.unit_number,
        renter_name: row.renter_name,
        created_at: row.created_at,
        metadata: {
          payment_id: row.id,
          unit_id: row.unit_id,
        },
      });
    });

    // Get expenses (approved and rejected)
    const expensesQuery = `
      SELECT 
        er.id,
        er.amount,
        er.description,
        er.description_ar,
        er.status,
        er.created_at,
        er.reviewed_at,
        b.name_ar as building_name_ar,
        b.name as building_name,
        u.name as collector_name
      FROM expense_receipts er
      LEFT JOIN buildings b ON b.id = er.building_id
      LEFT JOIN users u ON u.id = er.collector_id
      WHERE (er.building_id = ANY($1::uuid[]) OR er.building_id IS NULL)
        AND er.status IN ('approved', 'rejected')
        AND EXTRACT(MONTH FROM er.created_at) = $2
        AND EXTRACT(YEAR FROM er.created_at) = $3
      ORDER BY er.created_at DESC
    `;

    const expensesResult = await DatabaseService.query(expensesQuery, [
      buildingIds,
      targetMonth,
      targetYear,
    ]);

    expensesResult.rows.forEach(row => {
      // Only include expenses for owner's buildings
      // Note: expensesQuery already filters by buildingIds, but we double-check here
      if (!row.building_id || buildingIds.includes(row.building_id)) {
        auditTrail.push({
          id: row.id,
          type: row.status === 'approved' ? 'expense_approved' : 'expense_rejected',
          amount: parseFloat(row.amount),
          description: row.description,
          description_ar: row.description_ar,
          collector_name: row.collector_name,
          building_name: row.building_name,
          building_name_ar: row.building_name_ar,
          created_at: row.reviewed_at || row.created_at,
          metadata: {
            expense_id: row.id,
            status: row.status,
          },
        });
      }
    });

    // Get advances (loans and debts)
    const advancesQuery = `
      SELECT 
        oa.id,
        oa.transaction_type,
        oa.amount,
        oa.remaining_balance,
        oa.notes_ar,
        oa.notes,
        oa.transaction_date as created_at,
        oa.auto_deduct,
        oa.status,
        b.name_ar as building_name_ar,
        b.name as building_name
      FROM owner_advances oa
      LEFT JOIN buildings b ON b.id = oa.building_id
      WHERE oa.owner_id = $1
        AND EXTRACT(MONTH FROM oa.transaction_date) = $2
        AND EXTRACT(YEAR FROM oa.transaction_date) = $3
      ORDER BY oa.transaction_date DESC
    `;

    const advancesResult = await DatabaseService.query(advancesQuery, [
      ownerId,
      targetMonth,
      targetYear,
    ]);

    advancesResult.rows.forEach(row => {
      auditTrail.push({
        id: row.id,
        type: row.transaction_type === 'loan' ? 'advance_loan' : 'advance_debt',
        amount: parseFloat(row.amount),
        description: row.notes,
        description_ar: row.notes_ar,
        building_name: row.building_name,
        building_name_ar: row.building_name_ar,
        created_at: row.created_at,
        metadata: {
          advance_id: row.id,
          remaining_balance: parseFloat(row.remaining_balance),
          transaction_type: row.transaction_type,
          auto_deduct: row.auto_deduct,
          status: row.status,
        },
      });
    });

    // Get advance settlements
    const settlementsQuery = `
      SELECT 
        oas.id,
        oas.advance_id,
        oas.settled_amount,
        oas.settlement_type,
        oas.notes_ar,
        oas.notes,
        oas.settled_date as created_at,
        b.name_ar as building_name_ar,
        b.name as building_name
      FROM owner_advance_settlements oas
      INNER JOIN owner_advances oa ON oa.id = oas.advance_id
      LEFT JOIN buildings b ON b.id = oa.building_id
      WHERE oa.owner_id = $1
        AND EXTRACT(MONTH FROM oas.settled_date) = $2
        AND EXTRACT(YEAR FROM oas.settled_date) = $3
      ORDER BY oas.settled_date DESC
    `;

    const settlementsResult = await DatabaseService.query(settlementsQuery, [
      ownerId,
      targetMonth,
      targetYear,
    ]);

    settlementsResult.rows.forEach(row => {
      auditTrail.push({
        id: row.id,
        type: 'advance_settled',
        amount: parseFloat(row.settled_amount),
        description: row.notes,
        description_ar: row.notes_ar,
        building_name: row.building_name,
        building_name_ar: row.building_name_ar,
        created_at: row.created_at,
        metadata: {
          advance_id: row.advance_id,
          settlement_id: row.id,
          settlement_type: row.settlement_type,
          settled_amount: parseFloat(row.settled_amount),
        },
      });
    });

    // Lease cancellation refunds
    try {
      const refundsQuery = `
        SELECT lcr.id, lcr.building_id, lcr.total_refund_amount, lcr.rent_refund_amount,
               lcr.services_refund_amount, lcr.insurance_refund_amount,
               lcr.renter_name, lcr.unit_number, lcr.building_name_ar,
               lcr.notes, lcr.created_at, lcr.cancellation_date
        FROM lease_cancellation_refunds lcr
        WHERE lcr.building_id = ANY($1::uuid[])
          AND EXTRACT(MONTH FROM lcr.created_at) = $2
          AND EXTRACT(YEAR FROM lcr.created_at) = $3
        ORDER BY lcr.created_at DESC
      `;
      const refundsResult = await DatabaseService.query<any>(refundsQuery, [buildingIds, targetMonth, targetYear]);
      refundsResult.rows.forEach(row => {
        const ob = ownerBuildings.find(o => o.building.id === row.building_id);
        const buildingTotalArea = ob ? Number(ob.building.total_area_sqm) || 0 : 0;
        const ownerArea = ob ? ob.owner_area_sqm : 0;
        const ownerShare = buildingTotalArea > 0
          ? parseFloat(((parseFloat(row.total_refund_amount) * (ownerArea / buildingTotalArea)).toFixed(2)))
          : 0;

        auditTrail.push({
          id: row.id,
          type: 'lease_cancellation_refund' as any,
          amount: ownerShare,
          description: row.notes,
          description_ar: `فسخ عقد — ${row.renter_name} — وحدة ${row.unit_number}`,
          building_name_ar: row.building_name_ar,
          unit_number: row.unit_number,
          renter_name: row.renter_name,
          created_at: row.created_at,
          metadata: {
            total_refund: parseFloat(row.total_refund_amount),
            rent_refund: parseFloat(row.rent_refund_amount || '0'),
            services_refund: parseFloat(row.services_refund_amount || '0'),
            insurance_refund: parseFloat(row.insurance_refund_amount || '0'),
            cancellation_date: row.cancellation_date,
            owner_share: ownerShare,
          },
        });
      });
    } catch (_) {
      // Table may not exist yet
    }

    // Sort by created_at descending
    auditTrail.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return auditTrail;
  }

  /**
   * Get owner financial summary for a specific month/year
   */
  /**
   * Get total financial summary across all buildings (no buildingId filter)
   */
  static async getOwnerTotalFinancialSummary(ownerId: string, month?: number, year?: number): Promise<{
    total_collections_share: number;
    total_expenses_share: number;
    net_amount: number;
    total_area_owned: number;
  }> {
    return this.getOwnerFinancialSummary(ownerId, month, year);
  }

  static async getOwnerFinancialSummary(ownerId: string, month?: number, year?: number, buildingId?: string): Promise<{
    total_collections_share: number;
    total_expenses_share: number;
    net_amount: number;
    total_area_owned: number;
    settlements_this_period?: number;
    insurance_collections_share?: number;
    cancellation_refunds_share?: number;
    cancellation_refunds_rent_services_share?: number;
    cancellation_refunds_insurance_share?: number;
  }> {
    // Get owner's buildings
    let ownerBuildings = await this.getOwnerBuildingsWithArea(ownerId);
    
    // Filter by buildingId if provided
    if (buildingId) {
      ownerBuildings = ownerBuildings.filter(ob => ob.building.id === buildingId);
      if (ownerBuildings.length === 0) {
        return {
          total_collections_share: 0,
          total_expenses_share: 0,
          net_amount: 0,
          total_area_owned: 0,
          settlements_this_period: 0,
          insurance_collections_share: 0,
          cancellation_refunds_share: 0,
          cancellation_refunds_rent_services_share: 0,
          cancellation_refunds_insurance_share: 0,
        };
      }
    }
    
    if (ownerBuildings.length === 0) {
      return {
        total_collections_share: 0,
        total_expenses_share: 0,
        net_amount: 0,
        total_area_owned: 0,
        settlements_this_period: 0,
        insurance_collections_share: 0,
        cancellation_refunds_share: 0,
        cancellation_refunds_rent_services_share: 0,
        cancellation_refunds_insurance_share: 0,
      };
    }

    const buildingIds = ownerBuildings.map(ob => ob.building.id);
    const now = new Date();
    const targetMonth = month || now.getMonth() + 1;
    const targetYear = year || now.getFullYear();

    // Calculate collections share for the month
    let totalCollectionsShare = 0;
    for (const ob of ownerBuildings) {
      const buildingTotalArea = Number(ob.building.total_area_sqm) || 0;
      if (buildingTotalArea > 0) {
        const buildingCollectionsQuery = `
          SELECT 
            COALESCE(SUM(p.paid_amount), 0) as building_collections
          FROM payments p
          INNER JOIN leases l ON l.id = p.lease_id
          INNER JOIN units u ON u.id = l.unit_id
          WHERE u.building_id = $1
            AND p.status IN ('paid', 'partial', 'partial_overdue')
            AND p.paid_amount > 0
            AND EXTRACT(MONTH FROM p.period_start) = $2
            AND EXTRACT(YEAR FROM p.period_start) = $3
            AND p.collector_id IS NOT NULL
            AND EXISTS (
              SELECT 1 FROM users u2 WHERE u2.id = p.collector_id AND u2.role = 'collector'
            )
            AND (p.payment_type IS NULL OR p.payment_type != 'insurance')
        `;
        const buildingCollectionsResult = await DatabaseService.query<{ building_collections: string }>(
          buildingCollectionsQuery,
          [ob.building.id, targetMonth, targetYear]
        );
        const buildingCollections = parseFloat(buildingCollectionsResult.rows[0]?.building_collections || '0');
        
        // Add admin collections
        const adminCollectionsQuery = `
          SELECT 
            COALESCE(SUM(p.paid_amount), 0) as admin_collections
          FROM payments p
          INNER JOIN leases l ON l.id = p.lease_id
          INNER JOIN units u ON u.id = l.unit_id
          WHERE u.building_id = $1
            AND p.status IN ('paid', 'partial', 'partial_overdue')
            AND p.paid_amount > 0
            AND EXTRACT(MONTH FROM p.period_start) = $2
            AND EXTRACT(YEAR FROM p.period_start) = $3
            AND (p.collector_id IS NULL OR NOT EXISTS (
              SELECT 1 FROM users u2 WHERE u2.id = p.collector_id AND u2.role = 'collector'
            ))
            AND (p.payment_type IS NULL OR p.payment_type != 'insurance')
        `;
        const adminCollectionsResult = await DatabaseService.query<{ admin_collections: string }>(
          adminCollectionsQuery,
          [ob.building.id, targetMonth, targetYear]
        );
        const adminCollections = parseFloat(adminCollectionsResult.rows[0]?.admin_collections || '0');
        
        const totalBuildingCollections = buildingCollections + adminCollections;
        const ownerShare = this.calculateOwnerShareFromCollection(
          totalBuildingCollections,
          ob.owner_area_sqm,
          buildingTotalArea
        );
        totalCollectionsShare += ownerShare;
      }
    }

    // Insurance: full amounts admin deposited to this owner (unit_insurances), not building-area share.
    let insuranceDepositQuery = `
      SELECT COALESCE(SUM(ui.insurance_amount), 0) AS total_insurance
      FROM unit_insurances ui
      WHERE ui.deposited_to_owner_id = $1
        AND ui.insurance_status = 'deposited_to_owner'
        AND ui.deposit_date IS NOT NULL
        AND EXTRACT(MONTH FROM ui.deposit_date) = $2
        AND EXTRACT(YEAR FROM ui.deposit_date) = $3
    `;
    const insuranceDepositParams: (string | number)[] = [ownerId, targetMonth, targetYear];
    if (buildingId) {
      insuranceDepositQuery += ` AND ui.building_id = $4`;
      insuranceDepositParams.push(buildingId);
    }
    let insuranceCollectionsShare = 0;
    try {
      const insuranceDepositResult = await DatabaseService.query<{ total_insurance: string }>(
        insuranceDepositQuery,
        insuranceDepositParams
      );
      insuranceCollectionsShare = parseFloat(insuranceDepositResult.rows[0]?.total_insurance || '0');
    } catch (_) {
      // unit_insurances may be missing in older DBs
      insuranceCollectionsShare = 0;
    }

    // Calculate expenses share for the month
    let totalExpensesShare = 0;
    const expensesQuery = `
      SELECT 
        er.building_id,
        COALESCE(SUM(er.amount), 0) as building_expenses
      FROM expense_receipts er
      WHERE er.building_id = ANY($1::uuid[])
        AND er.status = 'approved'
        AND EXTRACT(MONTH FROM er.created_at) = $2
        AND EXTRACT(YEAR FROM er.created_at) = $3
      GROUP BY er.building_id
    `;

    const expensesResult = await DatabaseService.query<{ building_id: string; building_expenses: string }>(
      expensesQuery,
      [buildingIds, targetMonth, targetYear]
    );

    for (const expenseRow of expensesResult.rows) {
      const ob = ownerBuildings.find(o => o.building.id === expenseRow.building_id);
      if (ob) {
        const buildingTotalArea = Number(ob.building.total_area_sqm) || 0;
        if (buildingTotalArea > 0) {
          const buildingExpenses = parseFloat(expenseRow.building_expenses || '0');
          const ownerShare = this.calculateOwnerShareFromExpense(
            buildingExpenses,
            ob.owner_area_sqm,
            buildingTotalArea
          );
          totalExpensesShare += ownerShare;
        }
      }
    }

    // Handle expenses without building_id (legacy expenses)
    // These should be distributed across collector's buildings proportionally
    const expensesWithoutBuildingQuery = `
      SELECT 
        er.collector_id,
        COALESCE(SUM(er.amount), 0) as collector_expenses
      FROM expense_receipts er
      INNER JOIN collector_buildings cb ON cb.collector_id = er.collector_id
      WHERE cb.building_id = ANY($1::uuid[])
        AND er.status = 'approved'
        AND er.building_id IS NULL
        AND EXTRACT(MONTH FROM er.created_at) = $2
        AND EXTRACT(YEAR FROM er.created_at) = $3
      GROUP BY er.collector_id
    `;

    const expensesWithoutBuildingResult = await DatabaseService.query<{ collector_id: string; collector_expenses: string }>(
      expensesWithoutBuildingQuery,
      [buildingIds, targetMonth, targetYear]
    );

    // For each collector, distribute expenses across their buildings proportionally
    for (const expenseRow of expensesWithoutBuildingResult.rows) {
      // Get buildings for this collector that are owned by this owner
      const collectorBuildingsQuery = `
        SELECT 
          cb.building_id,
          b.total_area_sqm
        FROM collector_buildings cb
        INNER JOIN buildings b ON b.id = cb.building_id
        WHERE cb.collector_id = $1
          AND cb.building_id = ANY($2::uuid[])
      `;
      const collectorBuildingsResult = await DatabaseService.query<{ building_id: string; total_area_sqm: number }>(
        collectorBuildingsQuery,
        [expenseRow.collector_id, buildingIds]
      );

      const totalArea = collectorBuildingsResult.rows.reduce((sum, b) => sum + Number(b.total_area_sqm || 0), 0);
      const collectorExpenses = parseFloat(expenseRow.collector_expenses || '0');

      if (totalArea > 0) {
        for (const buildingRow of collectorBuildingsResult.rows) {
          const ob = ownerBuildings.find(o => o.building.id === buildingRow.building_id);
          if (ob) {
            const buildingArea = Number(buildingRow.total_area_sqm) || 0;
            const buildingExpenseShare = (collectorExpenses * buildingArea) / totalArea;
            const ownerShare = this.calculateOwnerShareFromExpense(
              buildingExpenseShare,
              ob.owner_area_sqm,
              Number(ob.building.total_area_sqm) || 0
            );
            totalExpensesShare += ownerShare;
          }
        }
      }
    }

    // Add employee salary payments for this month/year to expenses share
    const salaryResultPeriod = await DatabaseService.query<{ building_id: string; salary_total: string }>(
      `SELECT building_id, COALESCE(SUM(amount), 0) AS salary_total
       FROM employee_salary_payments
       WHERE building_id = ANY($1::uuid[])
         AND payment_year = $2 AND payment_month = $3
       GROUP BY building_id`,
      [buildingIds, targetYear, targetMonth]
    );
    for (const salaryRow of salaryResultPeriod.rows) {
      const ob = ownerBuildings.find(o => o.building.id === salaryRow.building_id);
      if (ob) {
        const buildingTotalArea = Number(ob.building.total_area_sqm) || 0;
        if (buildingTotalArea > 0) {
          const ownerShare = this.calculateOwnerShareFromExpense(
            parseFloat(salaryRow.salary_total || '0'), ob.owner_area_sqm, buildingTotalArea
          );
          totalExpensesShare += ownerShare;
        }
      }
    }

    // Add collector salary payments for this month/year to expenses share
    const collectorSalaryPeriod = await DatabaseService.query<{ building_id: string; salary_total: string }>(
      `SELECT building_id, COALESCE(SUM(amount), 0) AS salary_total
       FROM collector_salary_payments
       WHERE building_id = ANY($1::uuid[])
         AND payment_year = $2 AND payment_month = $3
       GROUP BY building_id`,
      [buildingIds, targetYear, targetMonth]
    );
    for (const row of collectorSalaryPeriod.rows) {
      const ob = ownerBuildings.find(o => o.building.id === row.building_id);
      if (ob) {
        const buildingTotalArea = Number(ob.building.total_area_sqm) || 0;
        if (buildingTotalArea > 0) {
          const ownerShare = this.calculateOwnerShareFromExpense(
            parseFloat(row.salary_total || '0'), ob.owner_area_sqm, buildingTotalArea
          );
          totalExpensesShare += ownerShare;
        }
      }
    }

    // Lease cancellation refunds: rent+services come off rent collection share; insurance off insurance line only.
    let rentServicesRefundOwnerShare = 0;
    let insuranceRefundOwnerShare = 0;
    try {
      const refundsPeriodQuery = `
        SELECT lcr.id, lcr.building_id,
          lcr.rent_refund_amount, lcr.services_refund_amount, lcr.insurance_refund_amount
        FROM lease_cancellation_refunds lcr
        WHERE lcr.building_id = ANY($1::uuid[])
          AND EXTRACT(MONTH FROM lcr.created_at) = $2
          AND EXTRACT(YEAR FROM lcr.created_at) = $3
      `;
      const refundsPeriodResult = await DatabaseService.query<{
        id: string;
        building_id: string;
        rent_refund_amount: string;
        services_refund_amount: string;
        insurance_refund_amount: string;
      }>(refundsPeriodQuery, [buildingIds, targetMonth, targetYear]);
      for (const row of refundsPeriodResult.rows) {
        const ob = ownerBuildings.find(o => o.building.id === row.building_id);
        const buildingTotalArea = ob ? Number(ob.building.total_area_sqm) || 0 : 0;
        const ownerArea = ob ? ob.owner_area_sqm : 0;
        if (buildingTotalArea <= 0) continue;
        const rs =
          parseFloat(row.rent_refund_amount || '0') + parseFloat(row.services_refund_amount || '0');
        const ins = parseFloat(row.insurance_refund_amount || '0');
        const rsShare = parseFloat(((rs * (ownerArea / buildingTotalArea)).toFixed(2)));
        const insShare = parseFloat(((ins * (ownerArea / buildingTotalArea)).toFixed(2)));
        rentServicesRefundOwnerShare += rsShare;
        insuranceRefundOwnerShare += insShare;
      }
    } catch (_) {
      // Table may not exist yet
    }

    const cancellationRefundsShare = rentServicesRefundOwnerShare + insuranceRefundOwnerShare;

    // Get loan settlements that happened during THIS period (month/year)
    // These are amounts already deducted from owner's share during collection
    const settlementsThisPeriodQuery = `
      SELECT 
        COALESCE(SUM(oas.settled_amount), 0) as settlements_this_period
      FROM owner_advance_settlements oas
      INNER JOIN owner_advances oa ON oa.id = oas.advance_id
      WHERE oa.owner_id = $1
        AND oa.transaction_type = 'loan'
        AND EXTRACT(MONTH FROM oas.settled_date) = $2
        AND EXTRACT(YEAR FROM oas.settled_date) = $3
    `;

    const settlementsResult = await DatabaseService.query<{ 
      settlements_this_period: string;
    }>(settlementsThisPeriodQuery, [ownerId, targetMonth, targetYear]);

    const settlementsThisPeriod = parseFloat(settlementsResult.rows[0]?.settlements_this_period || '0');
    
    // Debug logging
    console.log('🔍 [getOwnerFinancialSummary] Owner:', ownerId, 'Month:', targetMonth, 'Year:', targetYear);
    console.log('  Rent collection share (gross, before refunds):', totalCollectionsShare);
    console.log('  Insurance deposits (gross, before refunds):', insuranceCollectionsShare);
    console.log('  Expenses Share (operating only):', totalExpensesShare);
    console.log('  Refund (rent+services) share — off collection income:', rentServicesRefundOwnerShare);
    console.log('  Refund (insurance) share — off insurance line only:', insuranceRefundOwnerShare);
    console.log('  Loan Settlements This Period:', settlementsThisPeriod);
    
    // Collection income after rent/service refunds; insurance refunds reduce insurance_collections only (not net formula).
    const netRentCollectionShare = totalCollectionsShare - rentServicesRefundOwnerShare;
    const netInsuranceShare = Math.max(
      0,
      insuranceCollectionsShare - insuranceRefundOwnerShare
    );

    const netAmount =
      netRentCollectionShare - totalExpensesShare - settlementsThisPeriod;
    
    console.log('  Net Amount (after deductions):', netAmount);
    console.log(
      '  Formula: (collections - rent/svc refunds) - expenses - settlements =',
      netRentCollectionShare,
      '-',
      totalExpensesShare,
      '-',
      settlementsThisPeriod,
      '=',
      netAmount
    );
    
    const total_area_owned = ownerBuildings.reduce((sum, ob) => sum + Number(ob.owner_area_sqm), 0);

    return {
      total_collections_share: parseFloat(netRentCollectionShare.toFixed(2)),
      total_expenses_share: parseFloat(totalExpensesShare.toFixed(2)),
      net_amount: parseFloat(netAmount.toFixed(2)),
      total_area_owned: parseFloat(total_area_owned.toFixed(2)),
      settlements_this_period: parseFloat(settlementsThisPeriod.toFixed(2)), // Include for reference
      insurance_collections_share: parseFloat(netInsuranceShare.toFixed(2)),
      cancellation_refunds_share: parseFloat(cancellationRefundsShare.toFixed(2)),
      cancellation_refunds_rent_services_share: parseFloat(rentServicesRefundOwnerShare.toFixed(2)),
      cancellation_refunds_insurance_share: parseFloat(insuranceRefundOwnerShare.toFixed(2)),
    };
  }

  /**
   * Get payment receipts for owner's buildings
   */
  static async getOwnerReceipts(ownerId: string, month?: number, year?: number, buildingId?: string): Promise<any[]> {
    let ownerBuildings = await this.getOwnerBuildingsWithArea(ownerId);
    
    // Filter by buildingId if provided
    if (buildingId) {
      ownerBuildings = ownerBuildings.filter(ob => ob.building.id === buildingId);
      if (ownerBuildings.length === 0) {
        return [];
      }
    }
    
    const buildingIds = ownerBuildings.map(ob => ob.building.id);

    if (buildingIds.length === 0) {
      return [];
    }

    const now = new Date();
    const targetMonth = month || now.getMonth() + 1;
    const targetYear = year || now.getFullYear();

    // Check if receipts table exists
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
      SELECT 
        r.id,
        r.receipt_number,
        r.amount,
        r.collector_name,
        r.collector_name_ar,
        r.issued_date,
        r.receipt_data,
        p.id as payment_id,
        p.payment_method,
        p.payment_method_ar,
        p.payment_type,
        p.payment_type_ar,
        COALESCE(p.paid_amount, 0) as paid_amount,
        u.unit_number,
        u.unit_display_name,
        b.id as building_id,
        b.name_ar as building_name_ar,
        b.name as building_name,
        f.floor_number,
        ren.name as renter_name,
        ren.phone as renter_phone
      FROM receipts r
      INNER JOIN payments p ON p.id = r.payment_id
      INNER JOIN leases l ON l.id = p.lease_id
      INNER JOIN units u ON u.id = l.unit_id
      INNER JOIN buildings b ON b.id = u.building_id
      LEFT JOIN floors f ON f.id = u.floor_id
      LEFT JOIN renters ren ON ren.id = l.renter_id
      WHERE u.building_id = ANY($1::uuid[])
        AND (
          -- Regular payments for this month
          (EXTRACT(MONTH FROM p.period_start) = $2
           AND EXTRACT(YEAR FROM p.period_start) = $3
           AND (p.payment_type IS NULL OR p.payment_type IN ('rent', 'prorata', 'insurance', 'prorata_waiver')))
          OR
          -- Promotional payments: check if receipt_data contains promotional info and if this month is in the promotional period
          (r.receipt_data->>'is_promotional' = 'true'
           AND EXISTS (
             SELECT 1 FROM jsonb_array_elements(r.receipt_data->'payment_details') AS detail
             WHERE (detail->>'month')::int = $2
               AND (detail->>'year')::int = $3
           ))
        )
      ORDER BY p.period_start DESC, r.issued_date DESC
    `;

    const result = await DatabaseService.query(query, [buildingIds, targetMonth, targetYear]);
    
    // Create a map of building_id to share_percentage
    const buildingShareMap = new Map<string, number>();
    ownerBuildings.forEach(ob => {
      buildingShareMap.set(ob.building.id, ob.share_percentage);
    });

    // Calculate owner share from economic collection (paid_amount), not receipt face amount
    return result.rows.map((row: any) => {
      const amount = parseFloat(row.amount || '0');
      const paidAmount = parseFloat(row.paid_amount ?? '0');
      const sharePercentage = buildingShareMap.get(row.building_id) || 0;
      const isInsurance = row.payment_type === 'insurance';
      const isWaiver = row.payment_type === 'prorata_waiver';
      const economicBase = isWaiver || paidAmount <= 0 ? 0 : paidAmount;
      const ownerShare = parseFloat(((economicBase * sharePercentage) / 100).toFixed(2));
      const isDocumentationOnly = isWaiver || paidAmount <= 0;
      return {
        ...row,
        amount: amount,
        paid_amount: paidAmount,
        owner_share: ownerShare,
        share_percentage: sharePercentage,
        is_insurance: isInsurance,
        is_waiver: isWaiver,
        is_documentation_only: isDocumentationOnly,
      };
    });
  }

  /**
   * Get expense receipts for owner's buildings
   */
  static async getOwnerExpenseReceipts(ownerId: string, month?: number, year?: number, buildingId?: string): Promise<any[]> {
    let ownerBuildings = await this.getOwnerBuildingsWithArea(ownerId);
    
    // Filter by buildingId if provided
    if (buildingId) {
      ownerBuildings = ownerBuildings.filter(ob => ob.building.id === buildingId);
      if (ownerBuildings.length === 0) {
        return [];
      }
    }
    
    const buildingIds = ownerBuildings.map(ob => ob.building.id);

    if (buildingIds.length === 0) {
      return [];
    }

    const now = new Date();
    const targetMonth = month || now.getMonth() + 1;
    const targetYear = year || now.getFullYear();

    // Query for expenses with building_id
    const queryWithBuilding = `
      SELECT 
        er.id,
        er.amount,
        er.description,
        er.description_ar,
        er.receipt_file_url,
        er.status,
        er.created_at,
        er.reviewed_at,
        er.review_notes,
        er.building_id,
        er.collector_id,
        b.name_ar as building_name_ar,
        b.name as building_name,
        u.name as collector_name,
        u.phone as collector_phone
      FROM expense_receipts er
      LEFT JOIN buildings b ON b.id = er.building_id
      LEFT JOIN users u ON u.id = er.collector_id
      WHERE er.building_id = ANY($1::uuid[])
        AND er.status IN ('approved', 'rejected', 'pending')
        AND EXTRACT(MONTH FROM er.created_at) = $2
        AND EXTRACT(YEAR FROM er.created_at) = $3
    `;

    // Query for expenses without building_id from collectors working on owner's buildings
    const queryWithoutBuilding = `
      SELECT DISTINCT
        er.id,
        er.amount,
        er.description,
        er.description_ar,
        er.receipt_file_url,
        er.status,
        er.created_at,
        er.reviewed_at,
        er.review_notes,
        cb.building_id,
        er.collector_id,
        b.name_ar as building_name_ar,
        b.name as building_name,
        u.name as collector_name,
        u.phone as collector_phone
      FROM expense_receipts er
      INNER JOIN collector_buildings cb ON cb.collector_id = er.collector_id
      LEFT JOIN buildings b ON b.id = cb.building_id
      LEFT JOIN users u ON u.id = er.collector_id
      WHERE cb.building_id = ANY($1::uuid[])
        AND er.building_id IS NULL
        AND er.status IN ('approved', 'rejected', 'pending')
        AND EXTRACT(MONTH FROM er.created_at) = $2
        AND EXTRACT(YEAR FROM er.created_at) = $3
    `;

    // Execute both queries
    const [resultWithBuilding, resultWithoutBuilding] = await Promise.all([
      DatabaseService.query(queryWithBuilding, [buildingIds, targetMonth, targetYear]),
      DatabaseService.query(queryWithoutBuilding, [buildingIds, targetMonth, targetYear])
    ]);

    // Create a map of building_id to share_percentage
    const buildingShareMap = new Map<string, number>();
    ownerBuildings.forEach(ob => {
      buildingShareMap.set(ob.building.id, ob.share_percentage);
    });

    // Process expenses with building_id
    const expensesWithBuilding = resultWithBuilding.rows.map((row: any) => {
      const amount = parseFloat(row.amount || '0');
      const sharePercentage = buildingShareMap.get(row.building_id) || 0;
      const ownerShare = parseFloat(((amount * sharePercentage) / 100).toFixed(2));
      return {
        ...row,
        amount: amount,
        owner_share: ownerShare,
        share_percentage: sharePercentage,
      };
    });

    // Process expenses without building_id - need to distribute proportionally
    const expensesWithoutBuilding: any[] = [];
    
    // Group expenses without building_id by expense id and collector
    const expenseMap = new Map<string, any>();
    resultWithoutBuilding.rows.forEach((row: any) => {
      const key = `${row.id}_${row.collector_id}`;
      if (!expenseMap.has(key)) {
        expenseMap.set(key, {
          expense: row,
          buildings: []
        });
      }
      expenseMap.get(key)!.buildings.push({
        building_id: row.building_id,
        building_name_ar: row.building_name_ar,
        building_name: row.building_name,
      });
    });

    // For each expense without building_id, distribute across buildings proportionally
    for (const [key, data] of expenseMap.entries()) {
      const expense = data.expense;
      const buildings = data.buildings;
      
      // Get total area of all buildings this collector works on (that are owned by this owner)
      const totalArea = buildings.reduce((sum: number, b: any) => {
        const ob = ownerBuildings.find(o => o.building.id === b.building_id);
        return sum + (ob ? Number(ob.building.total_area_sqm || 0) : 0);
      }, 0);

      if (totalArea > 0) {
        // Create an entry for each building, with proportional amount
        for (const building of buildings) {
          const ob = ownerBuildings.find(o => o.building.id === building.building_id);
          if (ob) {
            const buildingArea = Number(ob.building.total_area_sqm || 0);
            const expenseAmount = parseFloat(expense.amount || '0');
            const buildingExpenseShare = (expenseAmount * buildingArea) / totalArea;
            const sharePercentage = buildingShareMap.get(building.building_id) || 0;
            const ownerShare = parseFloat(((buildingExpenseShare * sharePercentage) / 100).toFixed(2));
            
            expensesWithoutBuilding.push({
              id: expense.id,
              amount: parseFloat(buildingExpenseShare.toFixed(2)),
              description: expense.description,
              description_ar: expense.description_ar,
              receipt_file_url: expense.receipt_file_url,
              status: expense.status,
              created_at: expense.created_at,
              reviewed_at: expense.reviewed_at,
              review_notes: expense.review_notes,
              building_id: building.building_id,
              collector_id: expense.collector_id,
              building_name_ar: building.building_name_ar,
              building_name: building.building_name,
              collector_name: expense.collector_name,
              collector_phone: expense.collector_phone,
              owner_share: ownerShare,
              share_percentage: sharePercentage,
            });
          }
        }
      }
    }

    // Combine and sort by created_at DESC
    const allExpenses = [...expensesWithBuilding, ...expensesWithoutBuilding];
    allExpenses.sort((a, b) => {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      return dateB - dateA;
    });

    return allExpenses;
  }

  /**
   * Get total building income (before owner share calculation)
   */
  static async getBuildingTotalIncome(buildingId: string, month?: number, year?: number): Promise<number> {
    const now = new Date();
    const targetMonth = month || now.getMonth() + 1;
    const targetYear = year || now.getFullYear();

    // Get collector collections
    const collectionsQuery = `
      SELECT COALESCE(SUM(pt.amount), 0) as total_collections
      FROM payment_transactions pt
      INNER JOIN payments p ON p.id = pt.payment_id
      INNER JOIN leases l ON l.id = p.lease_id
      INNER JOIN units u ON u.id = l.unit_id
      WHERE u.building_id = $1
        AND p.status IN ('paid', 'partial', 'partial_overdue')
        AND p.paid_amount > 0
        AND EXTRACT(MONTH FROM pt.transaction_date) = $2
        AND EXTRACT(YEAR FROM pt.transaction_date) = $3
        AND (p.payment_type IS NULL OR p.payment_type != 'insurance')
    `;

    const collectionsResult = await DatabaseService.query<{ total_collections: string }>(
      collectionsQuery,
      [buildingId, targetMonth, targetYear]
    );

    // Get admin collections
    const adminCollectionsQuery = `
      SELECT COALESCE(SUM(p.paid_amount), 0) as admin_collections
      FROM payments p
      INNER JOIN leases l ON l.id = p.lease_id
      INNER JOIN units u ON u.id = l.unit_id
      WHERE u.building_id = $1
        AND p.status IN ('paid', 'partial', 'partial_overdue')
        AND p.paid_amount > 0
        AND EXTRACT(MONTH FROM p.payment_date) = $2
        AND EXTRACT(YEAR FROM p.payment_date) = $3
        AND (p.collector_id IS NULL OR NOT EXISTS (
          SELECT 1 FROM users u2 WHERE u2.id = p.collector_id AND u2.role = 'collector'
        ))
        AND (p.payment_type IS NULL OR p.payment_type != 'insurance')
    `;

    const adminCollectionsResult = await DatabaseService.query<{ admin_collections: string }>(
      adminCollectionsQuery,
      [buildingId, targetMonth, targetYear]
    );

    const totalCollections = parseFloat(collectionsResult.rows[0]?.total_collections || '0');
    const adminCollections = parseFloat(adminCollectionsResult.rows[0]?.admin_collections || '0');

    return totalCollections + adminCollections;
  }

  /**
   * Expected vs collected rent (and services) for a calendar month — all active leases in the building.
   * Used for owner dashboard "مساهمة العقارات" collection progress (not portfolio share of one payment).
   */
  static async getBuildingPeriodRentCollectionStats(
    buildingId: string,
    month?: number,
    year?: number
  ): Promise<{ period_rent_expected: number; period_rent_collected: number; period_rent_outstanding: number }> {
    const now = new Date();
    const targetMonth = month || now.getMonth() + 1;
    const targetYear = year || now.getFullYear();

    const query = `
      SELECT COALESCE(SUM(per_lease.expected), 0) AS expected_total,
             COALESCE(SUM(per_lease.collected), 0) AS collected_total
      FROM (
        SELECT
          COALESCE(
            (
              SELECT (p.amount + COALESCE(p.carryover_amount, 0) + COALESCE(p.penalty_amount, 0))
              FROM payments p
              WHERE p.lease_id = l.id
                AND EXTRACT(MONTH FROM p.period_start) = $2
                AND EXTRACT(YEAR FROM p.period_start) = $3
                AND (p.payment_type IS NULL OR p.payment_type IN ('rent', 'prorata'))
              ORDER BY p.updated_at DESC NULLS LAST, p.created_at DESC
              LIMIT 1
            ),
            (l.rent_amount + COALESCE(l.services_fee, 0))
          ) AS expected,
          COALESCE(
            (
              SELECT SUM(p.paid_amount)
              FROM payments p
              WHERE p.lease_id = l.id
                AND EXTRACT(MONTH FROM p.period_start) = $2
                AND EXTRACT(YEAR FROM p.period_start) = $3
                AND (p.payment_type IS NULL OR p.payment_type IN ('rent', 'prorata'))
            ),
            0
          ) AS collected
        FROM leases l
        INNER JOIN units u ON u.id = l.unit_id
        WHERE u.building_id = $1::uuid AND l.status = 'active'
      ) per_lease
    `;

    const result = await DatabaseService.query<{ expected_total: string; collected_total: string }>(query, [
      buildingId,
      targetMonth,
      targetYear,
    ]);

    const expected = parseFloat(result.rows[0]?.expected_total || '0');
    const collected = parseFloat(result.rows[0]?.collected_total || '0');
    const outstanding = Math.max(0, expected - collected);

    return {
      period_rent_expected: parseFloat(expected.toFixed(2)),
      period_rent_collected: parseFloat(collected.toFixed(2)),
      period_rent_outstanding: parseFloat(outstanding.toFixed(2)),
    };
  }

  /**
   * Get all renters for owner's buildings
   */
  static async getOwnerRenters(ownerId: string, buildingId?: string): Promise<Array<{
    id: string;
    name: string;
    phone?: string;
    email?: string;
    national_id?: string;
    address?: string;
    address_ar?: string;
    emergency_contact_name?: string;
    emergency_contact_phone?: string;
    notes?: string;
    notes_ar?: string;
    profile_picture?: string;
    profile_picture_mime_type?: string;
    created_at: string;
    updated_at: string;
    active_lease?: {
      id: string;
      rent_amount: number;
      rent_type: 'monthly' | 'annual';
      rent_type_ar: string;
      lease_start_date: string;
      lease_end_date?: string;
      status: 'active' | 'expired' | 'terminated';
      status_ar: string;
      payment_day: number;
      unit: {
        id: string;
        unit_number: string;
        unit_display_name?: string;
        unit_type: 'apartment' | 'shop' | 'office';
        unit_type_ar: string;
        floor_number: number;
        building_id: string;
        building_name: string;
        building_name_ar: string;
      };
    } | null;
  }>> {
    // Get owner's buildings
    let ownerBuildings = await this.getOwnerBuildingsWithArea(ownerId);
    
    // Filter by buildingId if provided
    if (buildingId) {
      ownerBuildings = ownerBuildings.filter(ob => ob.building.id === buildingId);
      if (ownerBuildings.length === 0) {
        return [];
      }
    }
    
    const buildingIds = ownerBuildings.map(ob => ob.building.id);

    if (buildingIds.length === 0) {
      return [];
    }

    // Query to get all renters with active leases in owner's buildings
    const query = `
      SELECT DISTINCT
        r.id,
        r.name,
        r.phone,
        r.email,
        r.national_id,
        r.address,
        r.address_ar,
        r.emergency_contact_name,
        r.emergency_contact_phone,
        r.notes,
        r.notes_ar,
        CASE WHEN r.profile_picture IS NOT NULL AND r.profile_picture_mime_type IS NOT NULL
          THEN encode(r.profile_picture, 'base64')
          ELSE NULL END as profile_picture,
        r.profile_picture_mime_type,
        r.created_at::text,
        r.updated_at::text,
        json_build_object(
          'id', l.id::text,
          'rent_amount', l.rent_amount,
          'rent_type', l.rent_type,
          'rent_type_ar', l.rent_type_ar,
          'lease_start_date', l.lease_start_date::text,
          'lease_end_date', CASE WHEN l.lease_end_date IS NOT NULL THEN l.lease_end_date::text ELSE NULL END,
          'status', l.status,
          'status_ar', l.status_ar,
          'payment_day', l.payment_day,
          'unit', json_build_object(
            'id', u.id::text,
            'unit_number', u.unit_number,
            'unit_display_name', u.unit_display_name,
            'unit_type', u.unit_type,
            'unit_type_ar', u.unit_type_ar,
            'floor_number', f.floor_number,
            'building_id', b.id::text,
            'building_name', b.name,
            'building_name_ar', b.name_ar
          )
        )::jsonb as active_lease
      FROM renters r
      INNER JOIN leases l ON l.renter_id = r.id AND l.status = 'active'
      INNER JOIN units u ON u.id = l.unit_id
      INNER JOIN floors f ON f.id = u.floor_id
      INNER JOIN buildings b ON b.id = u.building_id
      WHERE u.building_id = ANY($1::uuid[])
      ORDER BY r.name ASC
    `;

    const result = await DatabaseService.query(query, [buildingIds]);

    return result.rows.map(row => {
      const renter = {
        id: row.id,
        name: row.name,
        phone: row.phone || undefined,
        email: row.email || undefined,
        national_id: row.national_id || undefined,
        address: row.address || undefined,
        address_ar: row.address_ar || undefined,
        emergency_contact_name: row.emergency_contact_name || undefined,
        emergency_contact_phone: row.emergency_contact_phone || undefined,
        notes: row.notes || undefined,
        notes_ar: row.notes_ar || undefined,
        created_at: row.created_at,
        updated_at: row.updated_at,
      };

      // Convert base64 profile picture to data URL if present
      let profilePicture: string | undefined;
      if (row.profile_picture && row.profile_picture_mime_type) {
        profilePicture = `data:${row.profile_picture_mime_type};base64,${row.profile_picture}`;
      }

      // Parse active lease JSON
      const activeLease = row.active_lease ? (typeof row.active_lease === 'string' ? JSON.parse(row.active_lease) : row.active_lease) : null;

      return {
        ...renter,
        profile_picture: profilePicture,
        profile_picture_mime_type: row.profile_picture_mime_type || undefined,
        active_lease: activeLease,
      };
    });
  }

  /**
   * All-time lease cancellation refunds for owner's buildings (with receipt join).
   */
  static async getLeaseCancellationRefundsForOwner(
    ownerId: string,
    buildingId?: string
  ): Promise<
    Array<{
      id: string;
      lease_id: string;
      building_id: string;
      unit_id: string | null;
      renter_id: string | null;
      cancellation_date: string;
      days_used: number | null;
      days_remaining: number | null;
      total_period_days: number | null;
      period_rent_amount: number;
      period_services_fee: number;
      period_insurance_amount: number;
      rent_refund_amount: number;
      services_refund_amount: number;
      insurance_refund_amount: number;
      total_refund_amount: number;
      advance_settlements_reversed: boolean;
      reversed_settlement_total: number;
      renter_name: string | null;
      unit_number: string | null;
      building_name_ar: string | null;
      notes: string | null;
      notes_ar: string | null;
      created_at: string;
      receipt_id: string | null;
      receipt_number: string | null;
      receipt_issued_at: string | null;
      receipt_data: any;
      owner_share_deducted: number;
      share_percentage: number;
    }>
  > {
    let ownerBuildings = await this.getOwnerBuildingsWithArea(ownerId);

    if (buildingId) {
      ownerBuildings = ownerBuildings.filter((ob) => ob.building.id === buildingId);
      if (ownerBuildings.length === 0) {
        return [];
      }
    }

    const buildingIds = ownerBuildings.map((ob) => ob.building.id);
    if (buildingIds.length === 0) {
      return [];
    }

    const tableCheck = await DatabaseService.query<{ exists: boolean }>(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_name = 'lease_cancellation_refunds'
      ) as exists
    `);
    if (!tableCheck.rows[0]?.exists) {
      return [];
    }

    const query = `
      SELECT
        lcr.id,
        lcr.lease_id,
        lcr.building_id,
        lcr.unit_id,
        lcr.renter_id,
        lcr.cancellation_date,
        lcr.days_used,
        lcr.days_remaining,
        lcr.total_period_days,
        lcr.period_rent_amount,
        lcr.period_services_fee,
        lcr.period_insurance_amount,
        lcr.rent_refund_amount,
        lcr.services_refund_amount,
        lcr.insurance_refund_amount,
        lcr.total_refund_amount,
        lcr.advance_settlements_reversed,
        lcr.reversed_settlement_total,
        lcr.renter_name,
        lcr.unit_number,
        lcr.building_name_ar,
        lcr.notes,
        lcr.notes_ar,
        lcr.created_at,
        r.id AS receipt_id,
        r.receipt_number,
        r.issued_date AS receipt_issued_at,
        r.receipt_data
      FROM lease_cancellation_refunds lcr
      LEFT JOIN receipts r ON r.id = lcr.receipt_id
      WHERE lcr.building_id = ANY($1::uuid[])
      ORDER BY lcr.cancellation_date DESC, lcr.created_at DESC
    `;

    const result = await DatabaseService.query<any>(query, [buildingIds]);

    return result.rows.map((row) => {
      const ob = ownerBuildings.find((o) => o.building.id === row.building_id);
      const buildingTotalArea = ob ? Number(ob.building.total_area_sqm) || 0 : 0;
      const ownerArea = ob ? ob.owner_area_sqm : 0;
      const totalRefund = parseFloat(row.total_refund_amount || '0');
      let ownerShare = 0;
      let sharePct = ob ? Number(ob.share_percentage) || 0 : 0;
      if (ob && buildingTotalArea > 0) {
        ownerShare = parseFloat(((totalRefund * (ownerArea / buildingTotalArea)).toFixed(2)));
      }

      let receiptData = row.receipt_data;
      if (receiptData && typeof receiptData === 'string') {
        try {
          receiptData = JSON.parse(receiptData);
        } catch {
          receiptData = null;
        }
      }

      return {
        id: row.id,
        lease_id: row.lease_id,
        building_id: row.building_id,
        unit_id: row.unit_id,
        renter_id: row.renter_id,
        cancellation_date: row.cancellation_date,
        days_used: row.days_used != null ? parseInt(row.days_used, 10) : null,
        days_remaining: row.days_remaining != null ? parseInt(row.days_remaining, 10) : null,
        total_period_days: row.total_period_days != null ? parseInt(row.total_period_days, 10) : null,
        period_rent_amount: parseFloat(row.period_rent_amount || '0'),
        period_services_fee: parseFloat(row.period_services_fee || '0'),
        period_insurance_amount: parseFloat(row.period_insurance_amount || '0'),
        rent_refund_amount: parseFloat(row.rent_refund_amount || '0'),
        services_refund_amount: parseFloat(row.services_refund_amount || '0'),
        insurance_refund_amount: parseFloat(row.insurance_refund_amount || '0'),
        total_refund_amount: totalRefund,
        advance_settlements_reversed: !!row.advance_settlements_reversed,
        reversed_settlement_total: parseFloat(row.reversed_settlement_total || '0'),
        renter_name: row.renter_name,
        unit_number: row.unit_number,
        building_name_ar: row.building_name_ar,
        notes: row.notes,
        notes_ar: row.notes_ar,
        created_at: row.created_at,
        receipt_id: row.receipt_id,
        receipt_number: row.receipt_number,
        receipt_issued_at: row.receipt_issued_at,
        receipt_data: receiptData,
        owner_share_deducted: ownerShare,
        share_percentage: parseFloat(sharePct.toFixed(4)),
      };
    });
  }
}

