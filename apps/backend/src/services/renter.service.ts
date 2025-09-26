import { DatabaseService } from './database.service';
import {
  Renter,
  Lease,
  CreateRenterRequest,
  UpdateRenterRequest,
  CreateLeaseRequest,
  UpdateLeaseRequest,
} from '../types';

export class RenterService {
  // Renter CRUD operations
  static async createRenter(data: CreateRenterRequest): Promise<Renter> {
    const query = `
      INSERT INTO renters (
        name, name_ar, phone, email, national_id, 
        address, address_ar, emergency_contact_name, 
        emergency_contact_phone, notes, notes_ar
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;
    
    const values = [
      data.name,
      data.name_ar || null,
      data.phone || null,
      data.email || null,
      data.national_id || null,
      data.address || null,
      data.address_ar || null,
      data.emergency_contact_name || null,
      data.emergency_contact_phone || null,
      data.notes || null,
      data.notes_ar || null,
    ];

    const result = await DatabaseService.query<Renter>(query, values);
    return result.rows[0];
  }

  static async getAllRenters(): Promise<Renter[]> {
    const query = `
      SELECT * FROM renters 
      ORDER BY created_at DESC
    `;
    
    const result = await DatabaseService.query<Renter>(query);
    return result.rows;
  }

  static async getRenterById(id: string): Promise<Renter | null> {
    const query = `SELECT * FROM renters WHERE id = $1`;
    const result = await DatabaseService.query<Renter>(query, [id]);
    return result.rows[0] || null;
  }

  static async updateRenter(id: string, data: UpdateRenterRequest): Promise<Renter | null> {
    const fields = [];
    const values = [];
    let paramCount = 1;

    // Build dynamic update query
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramCount++}`);
        values.push(value);
      }
    });

    if (fields.length === 0) {
      const result = await DatabaseService.query<Renter>('SELECT * FROM renters WHERE id = $1', [id]);
      return result.rows[0] || null;
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE renters 
      SET ${fields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await DatabaseService.query<Renter>(query, values);
    return result.rows[0] || null;
  }

  static async deleteRenter(id: string): Promise<boolean> {
    const query = `DELETE FROM renters WHERE id = $1`;
    const result = await DatabaseService.query(query, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  // Lease CRUD operations
  static async createLease(data: CreateLeaseRequest): Promise<Lease> {
    const query = `
      INSERT INTO leases (
        unit_id, renter_id, rent_amount, rent_type, rent_type_ar,
        security_deposit, lease_start_date, lease_end_date, 
        payment_day, status, status_ar, contract_file, notes, notes_ar
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *
    `;
    
    const values = [
      data.unit_id,
      data.renter_id,
      data.rent_amount,
      data.rent_type || 'monthly',
      data.rent_type_ar || 'شهري',
      data.security_deposit || 0,
      data.lease_start_date,
      data.lease_end_date || null,
      data.payment_day || 1,
      data.status || 'active',
      data.status_ar || 'نشط',
      data.contract_file || null,
      data.notes || null,
      data.notes_ar || null,
    ];

    const result = await DatabaseService.query<Lease>(query, values);
    return result.rows[0];
  }

  static async getAllLeases(): Promise<Lease[]> {
    const query = `
      SELECT l.*, 
             r.name as renter_name, r.name_ar as renter_name_ar, r.phone as renter_phone,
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
             r.name as renter_name, r.name_ar as renter_name_ar, r.phone as renter_phone,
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
    const query = `
      SELECT l.*, 
             r.name as renter_name, r.name_ar as renter_name_ar, r.phone as renter_phone
      FROM leases l
      JOIN renters r ON l.renter_id = r.id
      WHERE l.unit_id = $1
      ORDER BY l.created_at DESC
    `;
    
    const result = await DatabaseService.query(query, [unitId]);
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
    const fields = [];
    const values = [];
    let paramCount = 1;

    // Build dynamic update query
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${key} = $${paramCount++}`);
        values.push(value);
      }
    });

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
    return result.rows[0] || null;
  }

  static async deleteLease(id: string): Promise<boolean> {
    const query = `DELETE FROM leases WHERE id = $1`;
    const result = await DatabaseService.query(query, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  // Utility methods
  static async getAvailableUnits(): Promise<any[]> {
    const query = `
      SELECT u.*, f.floor_number, b.name as building_name, b.name_ar as building_name_ar
      FROM units u
      JOIN floors f ON u.floor_id = f.id
      JOIN buildings b ON u.building_id = b.id
      WHERE u.id NOT IN (
        SELECT unit_id FROM leases WHERE status = 'active'
      )
      ORDER BY b.name, f.floor_number, u.unit_number
    `;
    
    const result = await DatabaseService.query(query);
    return result.rows;
  }

  static async getOccupiedUnits(): Promise<any[]> {
    const query = `
      SELECT u.*, f.floor_number, b.name as building_name, b.name_ar as building_name_ar,
             l.rent_amount, l.rent_type, l.rent_type_ar,
             r.name as renter_name, r.name_ar as renter_name_ar, r.phone as renter_phone
      FROM units u
      JOIN floors f ON u.floor_id = f.id
      JOIN buildings b ON u.building_id = b.id
      JOIN leases l ON u.id = l.unit_id AND l.status = 'active'
      JOIN renters r ON l.renter_id = r.id
      ORDER BY b.name, f.floor_number, u.unit_number
    `;
    
    const result = await DatabaseService.query(query);
    return result.rows;
  }
}
