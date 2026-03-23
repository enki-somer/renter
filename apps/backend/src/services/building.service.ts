import { DatabaseService } from './database.service';
import {
  Building,
  Floor,
  Unit,
  BuildingWithFloors,
  CreateBuildingRequest,
  UpdateBuildingRequest,
  CreateFloorRequest,
  UpdateFloorRequest,
  CreateUnitRequest,
  UpdateUnitRequest,
} from '../types';
import { OwnerService } from './owner.service';

export class BuildingService {
  // Building CRUD operations
  static async createBuilding(data: CreateBuildingRequest): Promise<Building> {
    const query = `
      INSERT INTO buildings (name, name_ar, address, address_ar, total_floors, total_area_sqm, description, description_ar, building_number, mahalla, zuqaq, street, qit3a)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `;
    
    const values = [
      data.name,
      data.name_ar,
      data.address || null,
      data.address_ar || null,
      data.total_floors,
      data.total_area_sqm || null,
      data.description || null,
      data.description_ar || null,
      data.building_number || null,
      data.mahalla || null,
      data.zuqaq || null,
      data.street || null,
      data.qit3a || null,
    ];

    const result = await DatabaseService.query<Building>(query, values);
    return result.rows[0];
  }

  static async getAllBuildings(): Promise<Building[]> {
    const query = `
      SELECT * FROM buildings 
      ORDER BY name ASC
    `;
    
    const result = await DatabaseService.query<Building>(query);
    return result.rows;
  }

  static async getBuildingById(id: string): Promise<Building | null> {
    const query = `
      SELECT * FROM buildings 
      WHERE id = $1
    `;
    
    const result = await DatabaseService.query<Building>(query, [id]);
    return result.rows[0] || null;
  }

  static async getBuildingWithFloors(id: string): Promise<BuildingWithFloors | null> {
    const buildingQuery = `
      SELECT * FROM buildings 
      WHERE id = $1
    `;
    
    const floorsQuery = `
      SELECT f.*, 
        COALESCE(
          json_agg(
            json_build_object(
              'id', u.id,
              'floor_id', u.floor_id,
              'building_id', u.building_id,
              'unit_number', u.unit_number,
              'unit_display_name', u.unit_display_name,
              'unit_type', u.unit_type,
              'unit_type_ar', u.unit_type_ar,
              'area_sqm', u.area_sqm,
              'bedrooms', u.bedrooms,
              'bathrooms', u.bathrooms,
              'description', u.description,
              'description_ar', u.description_ar,
              'position_x', u.position_x,
              'position_y', u.position_y,
              'width', u.width,
              'height', u.height,
              'created_at', u.created_at,
              'updated_at', u.updated_at,
              'lease', CASE WHEN l.id IS NOT NULL THEN
                json_build_object(
                  'id', l.id,
                  'rent_amount', l.rent_amount,
                  'rent_type', l.rent_type,
                  'rent_type_ar', l.rent_type_ar,
                  'status', l.status,
                  'status_ar', l.status_ar,
                  'lease_start_date', l.lease_start_date,
                  'lease_end_date', l.lease_end_date,
                  'payment_day', l.payment_day,
                  'payment_type', l.payment_type,
                  'promotional_rent_amount', l.promotional_rent_amount,
                  'promotional_period_months', l.promotional_period_months,
                  'regular_rent_amount', l.regular_rent_amount,
                  'renter', json_build_object(
                    'id', r.id,
                    'name', r.name,
                    'phone', r.phone,
                    'email', r.email,
                    'profile_picture', CASE WHEN r.profile_picture IS NOT NULL AND r.profile_picture_mime_type IS NOT NULL THEN encode(r.profile_picture, 'base64') ELSE NULL END,
                    'profile_picture_mime_type', r.profile_picture_mime_type
                  )
                ) ELSE NULL END
            )
          ) FILTER (WHERE u.id IS NOT NULL), '[]'
        ) as units
      FROM floors f
      LEFT JOIN units u ON f.id = u.floor_id
      LEFT JOIN leases l ON u.id = l.unit_id AND l.status = 'active'
      LEFT JOIN renters r ON l.renter_id = r.id
      WHERE f.building_id = $1
      GROUP BY f.id, f.building_id, f.floor_number, f.name, f.name_ar, f.total_units, f.floor_plan_image, f.created_at, f.updated_at
      ORDER BY f.floor_number ASC
    `;

    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const [buildingResult, floorsResult, paymentStatusResult] = await Promise.all([
      DatabaseService.query<Building>(buildingQuery, [id]),
      DatabaseService.query<Floor & { units: any[] }>(floorsQuery, [id]),
      DatabaseService.query<{ unit_id: string; payment_status: string; is_promotional: boolean }>(
        `SELECT u.id as unit_id,
          CASE
            WHEN l.payment_type = 'promotional' AND l.promotional_period_months IS NOT NULL
              AND (($2 - EXTRACT(YEAR FROM l.lease_start_date)) * 12 + ($1 - EXTRACT(MONTH FROM l.lease_start_date))) >= 0
              AND (($2 - EXTRACT(YEAR FROM l.lease_start_date)) * 12 + ($1 - EXTRACT(MONTH FROM l.lease_start_date))) < l.promotional_period_months
              AND EXISTS (SELECT 1 FROM payments p WHERE p.lease_id = l.id AND EXTRACT(MONTH FROM p.period_start) = $1 AND EXTRACT(YEAR FROM p.period_start) = $2 AND p.status = 'paid' AND p.payment_method = 'promotional')
            THEN 'paid'
            WHEN EXISTS (SELECT 1 FROM payments p WHERE p.lease_id = l.id AND EXTRACT(MONTH FROM p.period_start) = $1 AND EXTRACT(YEAR FROM p.period_start) = $2 AND (p.payment_type IS NULL OR p.payment_type = 'rent') AND p.status = 'paid') THEN 'paid'
            WHEN EXISTS (SELECT 1 FROM payments p WHERE p.lease_id = l.id AND EXTRACT(MONTH FROM p.period_start) = $1 AND EXTRACT(YEAR FROM p.period_start) = $2 AND (p.payment_type IS NULL OR p.payment_type = 'rent') AND p.status IN ('partial', 'partial_overdue')) THEN 'partial'
            ELSE 'unpaid'
          END as payment_status,
          (l.payment_type = 'promotional' AND l.promotional_period_months IS NOT NULL
            AND (($2 - EXTRACT(YEAR FROM l.lease_start_date)) * 12 + ($1 - EXTRACT(MONTH FROM l.lease_start_date))) >= 0
            AND (($2 - EXTRACT(YEAR FROM l.lease_start_date)) * 12 + ($1 - EXTRACT(MONTH FROM l.lease_start_date))) < l.promotional_period_months
            AND EXISTS (SELECT 1 FROM payments p WHERE p.lease_id = l.id AND EXTRACT(MONTH FROM p.period_start) = $1 AND EXTRACT(YEAR FROM p.period_start) = $2 AND p.status = 'paid' AND p.payment_method = 'promotional')) as is_promotional
        FROM units u
        INNER JOIN leases l ON u.id = l.unit_id AND l.status = 'active'
        WHERE u.building_id = $3`,
        [currentMonth, currentYear, id]
      ),
    ]);

    const building = buildingResult.rows[0];
    if (!building) return null;

    const paymentStatusMap = Object.fromEntries(
      paymentStatusResult.rows.map(r => [r.unit_id, { payment_status: r.payment_status, is_promotional: r.is_promotional }])
    );

    const floorsWithStatus = floorsResult.rows.map(floor => ({
      ...floor,
      units: (floor.units || []).map((unit: any) => {
        const ps = paymentStatusMap[unit.id];
        const lease = unit.lease;
        return {
          ...unit,
          lease: lease
            ? {
                ...lease,
                payment_status: ps?.payment_status ?? 'unpaid',
                is_promotional: ps?.is_promotional ?? false,
              }
            : lease,
        };
      }),
    }));

    return {
      ...building,
      floors: floorsWithStatus,
    };
  }

  static async updateBuilding(id: string, data: UpdateBuildingRequest): Promise<Building | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (data.name !== undefined) {
      fields.push(`name = $${paramCount++}`);
      values.push(data.name);
    }
    if (data.name_ar !== undefined) {
      fields.push(`name_ar = $${paramCount++}`);
      values.push(data.name_ar);
    }
    if (data.address !== undefined) {
      fields.push(`address = $${paramCount++}`);
      values.push(data.address);
    }
    if (data.address_ar !== undefined) {
      fields.push(`address_ar = $${paramCount++}`);
      values.push(data.address_ar);
    }
    if (data.total_floors !== undefined) {
      fields.push(`total_floors = $${paramCount++}`);
      values.push(data.total_floors);
    }
    if (data.description !== undefined) {
      fields.push(`description = $${paramCount++}`);
      values.push(data.description);
    }
    if (data.description_ar !== undefined) {
      fields.push(`description_ar = $${paramCount++}`);
      values.push(data.description_ar);
    }
    if (data.total_area_sqm !== undefined) {
      fields.push(`total_area_sqm = $${paramCount++}`);
      values.push(data.total_area_sqm);
    }
    if (data.building_number !== undefined) {
      fields.push(`building_number = $${paramCount++}`);
      values.push(data.building_number);
    }
    if (data.mahalla !== undefined) {
      fields.push(`mahalla = $${paramCount++}`);
      values.push(data.mahalla);
    }
    if (data.zuqaq !== undefined) {
      fields.push(`zuqaq = $${paramCount++}`);
      values.push(data.zuqaq);
    }
    if (data.street !== undefined) {
      fields.push(`street = $${paramCount++}`);
      values.push(data.street);
    }
    if (data.qit3a !== undefined) {
      fields.push(`qit3a = $${paramCount++}`);
      values.push(data.qit3a);
    }

    if (fields.length === 0) {
      return this.getBuildingById(id);
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE buildings 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await DatabaseService.query<Building>(query, values);
    return result.rows[0] || null;
  }

  static async deleteBuilding(id: string): Promise<boolean> {
    const query = `
      DELETE FROM buildings 
      WHERE id = $1
    `;
    
    const result = await DatabaseService.query(query, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  // Floor CRUD operations
  static async createFloor(data: CreateFloorRequest): Promise<Floor> {
    const query = `
      INSERT INTO floors (building_id, floor_number, name, name_ar, total_units, floor_plan_image)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const values = [
      data.building_id,
      data.floor_number,
      data.name || null,
      data.name_ar || null,
      data.total_units,
      data.floor_plan_image || null,
    ];

    const result = await DatabaseService.query<Floor>(query, values);
    return result.rows[0];
  }

  static async getFloorsByBuildingId(buildingId: string): Promise<Floor[]> {
    const query = `
      SELECT * FROM floors 
      WHERE building_id = $1
      ORDER BY floor_number ASC
    `;
    
    const result = await DatabaseService.query<Floor>(query, [buildingId]);
    return result.rows;
  }

  static async updateFloor(id: string, data: UpdateFloorRequest): Promise<Floor | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (data.floor_number !== undefined) {
      fields.push(`floor_number = $${paramCount++}`);
      values.push(data.floor_number);
    }
    if (data.name !== undefined) {
      fields.push(`name = $${paramCount++}`);
      values.push(data.name);
    }
    if (data.name_ar !== undefined) {
      fields.push(`name_ar = $${paramCount++}`);
      values.push(data.name_ar);
    }
    if (data.total_units !== undefined) {
      fields.push(`total_units = $${paramCount++}`);
      values.push(data.total_units);
    }
    if (data.floor_plan_image !== undefined) {
      fields.push(`floor_plan_image = $${paramCount++}`);
      values.push(data.floor_plan_image);
    }

    if (fields.length === 0) {
      const result = await DatabaseService.query<Floor>('SELECT * FROM floors WHERE id = $1', [id]);
      return result.rows[0] || null;
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE floors 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await DatabaseService.query<Floor>(query, values);
    return result.rows[0] || null;
  }

  static async deleteFloor(id: string): Promise<boolean> {
    const query = `
      DELETE FROM floors 
      WHERE id = $1
    `;
    
    const result = await DatabaseService.query(query, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  // Unit CRUD operations
  static async createUnit(data: CreateUnitRequest): Promise<Unit> {
    const query = `
      INSERT INTO units (
        floor_id, building_id, unit_number, unit_display_name, unit_type, unit_type_ar, 
        area_sqm, bedrooms, bathrooms, description, description_ar,
        position_x, position_y, width, height
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      RETURNING *
    `;
    
    const values = [
      data.floor_id,
      data.building_id,
      data.unit_number,
      data.unit_display_name || null,
      data.unit_type,
      data.unit_type_ar,
      data.area_sqm || null,
      data.bedrooms || null,
      data.bathrooms || null,
      data.description || null,
      data.description_ar || null,
      data.position_x ? Math.round(data.position_x) : null,
      data.position_y ? Math.round(data.position_y) : null,
      data.width ? Math.round(data.width) : 100,
      data.height ? Math.round(data.height) : 80,
    ];

    const result = await DatabaseService.query<Unit>(query, values);
    return result.rows[0];
  }

  static async getUnitsByFloorId(floorId: string, availableOnly: boolean = false): Promise<Unit[]> {
    let query: string;
    
    if (availableOnly) {
      // Only return units that don't have active leases
      query = `
        SELECT u.* 
        FROM units u
        LEFT JOIN leases l ON u.id = l.unit_id AND l.status = 'active'
        WHERE u.floor_id = $1 AND l.id IS NULL
        ORDER BY u.unit_number ASC
      `;
    } else {
      // Return all units
      query = `
        SELECT * FROM units 
        WHERE floor_id = $1
        ORDER BY unit_number ASC
      `;
    }
    
    const result = await DatabaseService.query<Unit>(query, [floorId]);
    return result.rows;
  }

  static async updateUnit(id: string, data: UpdateUnitRequest): Promise<Unit | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    // Build dynamic update query
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramCount++}`);
        // Round position and size values to integers
        if (key === 'position_x' || key === 'position_y' || key === 'width' || key === 'height') {
          values.push(typeof value === 'number' ? Math.round(value) : value);
        } else {
          values.push(value);
        }
      }
    });

    if (fields.length === 0) {
      const result = await DatabaseService.query<Unit>('SELECT * FROM units WHERE id = $1', [id]);
      return result.rows[0] || null;
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE units 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await DatabaseService.query<Unit>(query, values);
    return result.rows[0] || null;
  }

  static async deleteUnit(id: string): Promise<boolean> {
    const client = await DatabaseService.getClient();
    try {
      await client.query('BEGIN');

      // If unit has active leases, handle tenant as "عقد مفسوخ" (same as renter removal)
      const leasesResult = await client.query<{ renter_id: string }>(
        `SELECT DISTINCT renter_id FROM leases
         WHERE unit_id = $1 AND status IN ('active', 'renewed')`,
        [id]
      );

      if (leasesResult.rows.length > 0) {
        // Mark leases on this unit as cancelled
        await client.query(
          `UPDATE leases SET status = 'cancelled', status_ar = 'عقد مفسوخ', updated_at = NOW()
           WHERE unit_id = $1`,
          [id]
        );
        // Soft-delete each renter (unique renter_ids from active leases)
        const renterIds = [...new Set(leasesResult.rows.map((r) => r.renter_id))];
        for (const renterId of renterIds) {
          await client.query(
            `UPDATE renters SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1`,
            [renterId]
          );
        }
      }

      const deleteResult = await client.query('DELETE FROM units WHERE id = $1', [id]);
      await client.query('COMMIT');
      return (deleteResult.rowCount ?? 0) > 0;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Bulk creation method for wizard (owners are now created separately)
  static async createCompleteBuilding(buildingData: CreateBuildingRequest, floorsData: any[]): Promise<BuildingWithFloors> {
    const client = await DatabaseService.getClient();
    
    try {
      await client.query('BEGIN');
      
      // 1. Create building
      const buildingQuery = `
        INSERT INTO buildings (name, name_ar, address, address_ar, total_floors, total_area_sqm, description, description_ar, building_number, mahalla, zuqaq, street, qit3a)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING *
      `;
      
      const buildingValues = [
        buildingData.name,
        buildingData.name_ar,
        buildingData.address || null,
        buildingData.address_ar || null,
        buildingData.total_floors,
        buildingData.total_area_sqm || null,
        buildingData.description || null,
        buildingData.description_ar || null,
        buildingData.building_number || null,
        buildingData.mahalla || null,
        buildingData.zuqaq || null,
        buildingData.street || null,
        buildingData.qit3a || null,
      ];
      
      const buildingResult = await client.query(buildingQuery, buildingValues);
      const building = buildingResult.rows[0];
      
      // 2. Create floors and units
      const floors: any[] = [];
      
      for (const floorData of floorsData) {
        // Create floor
        const floorQuery = `
          INSERT INTO floors (building_id, floor_number, name, name_ar, total_units, floor_plan_image)
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING *
        `;
        
        const floorValues = [
          building.id,
          floorData.floor_number,
          floorData.name || null,
          floorData.name_ar || null,
          floorData.total_units,
          floorData.floor_plan_image || null,
        ];
        
        const floorResult = await client.query(floorQuery, floorValues);
        const floor = floorResult.rows[0];
        
        // Create units for this floor
        const units: any[] = [];
        if (floorData.units && Array.isArray(floorData.units)) {
          for (const unitData of floorData.units) {
            const unitQuery = `
              INSERT INTO units (
                floor_id, building_id, unit_number, unit_display_name, unit_type, unit_type_ar, 
                area_sqm, bedrooms, bathrooms, description, description_ar,
                position_x, position_y, width, height
              )
              VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
              RETURNING *
            `;
            
            const unitValues = [
              floor.id,
              building.id,
              unitData.unit_number,
              unitData.unit_display_name || null,
              unitData.unit_type,
              unitData.unit_type_ar,
              unitData.area_sqm || null,
              unitData.bedrooms || null,
              unitData.bathrooms || null,
              unitData.description || null,
              unitData.description_ar || null,
              unitData.position_x ? Math.round(unitData.position_x) : null,
              unitData.position_y ? Math.round(unitData.position_y) : null,
              unitData.width ? Math.round(unitData.width) : 100,
              unitData.height ? Math.round(unitData.height) : 80,
            ];
            
            const unitResult = await client.query(unitQuery, unitValues);
            units.push(unitResult.rows[0]);
          }
        }
        
        floors.push({
          ...floor,
          units,
        });
      }
      
      await client.query('COMMIT');
      
      return {
        ...building,
        floors,
      };
      
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
