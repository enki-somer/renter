import { DatabaseService } from './database.service';
import path from 'path';
import fs from 'fs/promises';
import { randomUUID } from 'crypto';
import { FCMService } from './fcm.service';

export interface Complaint {
  id: string;
  tenant_id: string;
  building_id: string | null;
  unit_id: string | null;
  description: string | null;
  description_ar: string | null;
  image_url: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  response?: string | null;
  response_ar?: string | null;
  resolved_by_id?: string | null;
  tenant_approved_at?: Date | null;
  reopened_count?: number;
  created_at: Date;
  updated_at: Date;
}

export class ComplaintService {
  // Use environment variable for upload directory, fallback to default
  // This allows mounting persistent volumes in production
  private static readonly UPLOAD_DIR = process.env.UPLOAD_DIR 
    ? path.join(process.env.UPLOAD_DIR, 'complaints')
    : path.join(process.cwd(), 'uploads', 'complaints');

  /**
   * Ensure upload directory exists
   */
  private static async ensureUploadDir(): Promise<void> {
    try {
      await fs.mkdir(this.UPLOAD_DIR, { recursive: true });
    } catch (error) {
      console.error('Error creating upload directory:', error);
      throw error;
    }
  }

  /**
   * Save uploaded file and return file URL
   */
  private static async saveComplaintImage(file: any): Promise<string> {
    await this.ensureUploadDir();
    
    const timestamp = Date.now();
    const uuid = randomUUID().substring(0, 8);
    const ext = path.extname(file.originalname || '.jpg');
    const filename = `complaint_${timestamp}_${uuid}${ext}`;
    const filepath = path.join(this.UPLOAD_DIR, filename);
    
    await fs.writeFile(filepath, file.buffer);
    
    return `/uploads/complaints/${filename}`;
  }

  /**
   * Create a new complaint
   */
  static async createComplaint(
    tenantId: string,
    complaintImage: any,
    description?: string,
    descriptionAr?: string,
    buildingId?: string,
    unitId?: string
  ): Promise<Complaint> {
    const imageUrl = await this.saveComplaintImage(complaintImage);

    const query = `
      INSERT INTO complaints (
        tenant_id,
        building_id,
        unit_id,
        description,
        description_ar,
        image_url,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6, 'in_progress')
      RETURNING *
    `;

    const result = await DatabaseService.query<Complaint>(query, [
      tenantId,
      buildingId || null,
      unitId || null,
      description || null,
      descriptionAr || null,
      imageUrl,
    ]);

    const complaint = result.rows[0];

    // Send FCM notifications to admin and collector
    console.log('📤 Sending FCM notifications for complaint:', complaint.id);
    try {
      // Get tenant details
      const tenantQuery = `SELECT name FROM renters WHERE id = $1`;
      const tenantResult = await DatabaseService.query(tenantQuery, [tenantId]);
      const tenantName = tenantResult.rows[0]?.name || 'مستأجر';

      let buildingName = 'مبنى غير محدد';
      let unitNumber = 'وحدة غير محددة';

      // Try to get building and unit from provided IDs or active lease
      if (buildingId && unitId) {
        const detailsQuery = `
          SELECT 
            b.name_ar as building_name,
            u.unit_number,
            u.unit_display_name
          FROM buildings b
          INNER JOIN units u ON u.building_id = b.id
          WHERE b.id = $1 AND u.id = $2
          LIMIT 1
        `;
        const detailsResult = await DatabaseService.query(detailsQuery, [buildingId, unitId]);
        if (detailsResult.rows[0]) {
          buildingName = detailsResult.rows[0].building_name || buildingName;
          unitNumber = detailsResult.rows[0].unit_display_name || detailsResult.rows[0].unit_number || unitNumber;
        }
      } else {
        // Get from active lease
        const leaseQuery = `
          SELECT 
            b.name_ar as building_name,
            u.unit_number,
            u.unit_display_name
          FROM leases l
          INNER JOIN units u ON l.unit_id = u.id
          INNER JOIN buildings b ON u.building_id = b.id
          WHERE l.renter_id = $1 AND l.status = 'active'
          ORDER BY l.created_at DESC
          LIMIT 1
        `;
        const leaseResult = await DatabaseService.query(leaseQuery, [tenantId]);
        if (leaseResult.rows[0]) {
          buildingName = leaseResult.rows[0].building_name || buildingName;
          unitNumber = leaseResult.rows[0].unit_display_name || leaseResult.rows[0].unit_number || unitNumber;
        }
      }
      const descriptionPreview = descriptionAr 
        ? (descriptionAr.length > 50 ? descriptionAr.substring(0, 50) + '...' : descriptionAr)
        : '';

      const notificationPayload = {
        type: 'complaint_created',
        title: 'New Complaint',
        title_ar: 'شكوى جديدة',
        body: `Tenant: ${tenantName} - ${buildingName} - ${unitNumber}`,
        body_ar: `شكوى جديدة من ${tenantName} - ${buildingName} - ${unitNumber}`,
        data: {
          complaint_id: complaint.id,
          tenant_id: tenantId,
          tenant_name: tenantName,
          building_id: buildingId || '',
          building_name: buildingName,
          unit_id: unitId || '',
          unit_number: unitNumber,
          description_preview: descriptionPreview,
        },
      };

      // Notify collectors, admin, and building owners
      await FCMService.sendNotificationToRole('collector', notificationPayload);
      await FCMService.sendNotificationToRole('admin', notificationPayload);
      if (buildingId) {
        await FCMService.sendNotificationToOwners(buildingId, notificationPayload);
      }
      console.log('✅ FCM notification sent to collectors, admin, and owners');
    } catch (error) {
      console.error('❌ Error sending FCM notifications:', error);
      // Don't throw - complaint is already saved
    }

    return complaint;
  }

  /**
   * Get complaints for a tenant
   */
  static async getTenantComplaints(tenantId: string): Promise<Complaint[]> {
    const query = `
      SELECT *
      FROM complaints
      WHERE tenant_id = $1
      ORDER BY created_at DESC
    `;

    const result = await DatabaseService.query<Complaint>(query, [tenantId]);
    return result.rows;
  }

  /**
   * Get complaint by ID
   */
  static async getComplaintById(id: string): Promise<Complaint | null> {
    const query = `
      SELECT *
      FROM complaints
      WHERE id = $1
    `;

    const result = await DatabaseService.query<Complaint>(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Update complaint status (for admin/collector)
   */
  static async updateComplaintStatus(
    id: string,
    status: 'pending' | 'in_progress' | 'resolved' | 'closed'
  ): Promise<Complaint> {
    const query = `
      UPDATE complaints
      SET 
        status = $1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;

    const result = await DatabaseService.query<Complaint>(query, [status, id]);

    if (result.rows.length === 0) {
      throw new Error('Complaint not found');
    }

    return result.rows[0];
  }

  /**
   * Resolve complaint (admin/collector) - sets status=resolved, response, resolved_by_id
   */
  static async resolveComplaint(
    id: string,
    resolvedById: string,
    response?: string,
    responseAr?: string
  ): Promise<Complaint> {
    const query = `
      UPDATE complaints
      SET 
        status = 'resolved',
        response = $1,
        response_ar = $2,
        resolved_by_id = $3,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $4
      RETURNING *
    `;

    const result = await DatabaseService.query<Complaint>(query, [
      response || null,
      responseAr || null,
      resolvedById,
      id,
    ]);

    if (result.rows.length === 0) {
      throw new Error('Complaint not found');
    }

    const complaint = result.rows[0];

    // Notify tenant, admin, and building owners
    try {
      const tenantQuery = `SELECT user_id FROM renters WHERE id = $1`;
      const tenantResult = await DatabaseService.query(tenantQuery, [complaint.tenant_id]);
      const tenantUserId = tenantResult.rows[0]?.user_id;

      let buildingName = 'مبنى غير محدد';
      let unitNumber = 'وحدة غير محددة';

      if (complaint.building_id && complaint.unit_id) {
        const detailsResult = await DatabaseService.query(
          `SELECT b.name_ar as building_name, u.unit_number, u.unit_display_name
           FROM buildings b INNER JOIN units u ON u.building_id = b.id
           WHERE b.id = $1 AND u.id = $2 LIMIT 1`,
          [complaint.building_id, complaint.unit_id]
        );
        if (detailsResult.rows[0]) {
          buildingName = detailsResult.rows[0].building_name || buildingName;
          unitNumber = detailsResult.rows[0].unit_display_name || detailsResult.rows[0].unit_number || unitNumber;
        }
      }

      const payload = {
        type: 'complaint_resolved',
        title: 'Complaint Resolved',
        title_ar: 'تم حل الشكوى',
        body: `Your complaint has been resolved`,
        body_ar: `تم حل شكواك في ${buildingName} - ${unitNumber}. يرجى تأكيد الحل من تطبيق المستأجر.`,
        data: { complaint_id: complaint.id, building_name: buildingName, unit_number: unitNumber },
      };

      if (tenantUserId) {
        await FCMService.sendNotificationToUser(tenantUserId, payload);
      }
      await FCMService.sendNotificationToRole('admin', payload);
      if (complaint.building_id) {
        await FCMService.sendNotificationToOwners(complaint.building_id, payload);
      }
      console.log('✅ FCM complaint_resolved sent to tenant, admin, owners');
    } catch (error) {
      console.error('❌ Error sending FCM for resolved complaint:', error);
    }

    return complaint;
  }

  /**
   * Tenant approves complaint resolution -> status=closed
   */
  static async approveComplaint(id: string, tenantId: string): Promise<Complaint> {
    const query = `
      UPDATE complaints
      SET status = 'closed', tenant_approved_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND tenant_id = $2 AND status = 'resolved'
      RETURNING *
    `;
    const result = await DatabaseService.query<Complaint>(query, [id, tenantId]);
    if (result.rows.length === 0) {
      throw new Error('Complaint not found or not in resolved state');
    }
    const complaint = result.rows[0];
    await this.notifyComplaintClosedOrReopened(complaint, 'complaint_closed');
    return complaint;
  }

  /**
   * Tenant reopens complaint -> status=in_progress, reopened_count++
   */
  static async reopenComplaint(id: string, tenantId: string): Promise<Complaint> {
    const query = `
      UPDATE complaints
      SET status = 'in_progress', reopened_count = COALESCE(reopened_count, 0) + 1,
          resolved_by_id = NULL, response = NULL, response_ar = NULL, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND tenant_id = $2 AND status = 'resolved'
      RETURNING *
    `;
    const result = await DatabaseService.query<Complaint>(query, [id, tenantId]);
    if (result.rows.length === 0) {
      throw new Error('Complaint not found or not in resolved state');
    }
    const complaint = result.rows[0];
    await this.notifyComplaintClosedOrReopened(complaint, 'complaint_reopened');
    return complaint;
  }

  private static async notifyComplaintClosedOrReopened(complaint: Complaint, type: 'complaint_closed' | 'complaint_reopened'): Promise<void> {
    try {
      const labels = {
        complaint_closed: { title_ar: 'تم إغلاق الشكوى', body_ar: 'أكد المستأجر أن الشكوى تم حلها بنجاح.' },
        complaint_reopened: { title_ar: 'إعادة فتح الشكوى', body_ar: 'المستأجر لم يوافق على الحل. تم إعادة فتح الشكوى.' },
      };
      const { title_ar, body_ar } = labels[type];
      const payload = {
        type,
        title: type === 'complaint_closed' ? 'Complaint Closed' : 'Complaint Reopened',
        title_ar,
        body: body_ar,
        body_ar,
        data: { complaint_id: complaint.id },
      };
      await FCMService.sendNotificationToRole('collector', payload);
      await FCMService.sendNotificationToRole('admin', payload);
      if (complaint.building_id) {
        await FCMService.sendNotificationToOwners(complaint.building_id, payload);
      }
      console.log(`✅ FCM ${type} sent`);
    } catch (error) {
      console.error(`❌ Error sending FCM ${type}:`, error);
    }
  }

  /**
   * Get complaints for owner's buildings (read-only)
   */
  static async getOwnerComplaints(ownerId: string, buildingId?: string): Promise<any[]> {
    let query = `
      SELECT 
        c.*,
        r.name as tenant_name,
        b.name_ar as building_name,
        u.unit_number,
        u.unit_display_name
      FROM complaints c
      INNER JOIN renters r ON r.id = c.tenant_id
      LEFT JOIN buildings b ON b.id = c.building_id
      LEFT JOIN units u ON u.id = c.unit_id
      INNER JOIN building_owners bo ON bo.building_id = c.building_id AND bo.owner_id = $1
      WHERE c.building_id IS NOT NULL
    `;
    const params: any[] = [ownerId];
    if (buildingId) {
      query += ` AND c.building_id = $2`;
      params.push(buildingId);
    }
    query += ` ORDER BY c.created_at DESC`;

    const result = await DatabaseService.query(query, params);
    return result.rows;
  }

  /**
   * Get all complaints (for admin/collector)
   * For collectors, only show complaints from their assigned buildings
   */
  static async getAllComplaints(status?: string, collectorId?: string, tenantId?: string, buildingId?: string): Promise<any[]> {
    let query = `
      SELECT 
        c.*,
        r.name as tenant_name,
        r.phone as tenant_phone,
        b.name_ar as building_name,
        u.unit_number,
        u.unit_display_name
      FROM complaints c
      INNER JOIN renters r ON r.id = c.tenant_id
      LEFT JOIN buildings b ON b.id = c.building_id
      LEFT JOIN units u ON u.id = c.unit_id
    `;

    const params: any[] = [];
    const conditions: string[] = [];

    // Filter by collector's buildings if collectorId is provided
    if (collectorId) {
      // Get collector's building IDs first
      const collectorBuildingsQuery = `
        SELECT building_id FROM collector_buildings WHERE collector_id = $1
      `;
      const collectorBuildingsResult = await DatabaseService.query(collectorBuildingsQuery, [collectorId]);
      const buildingIds = collectorBuildingsResult.rows.map((row: any) => row.building_id);
      
      if (buildingIds.length > 0) {
        // Only show complaints from collector's buildings
        // Build IN clause with proper parameterization
        const placeholders = buildingIds.map((_, idx) => `$${params.length + idx + 1}`).join(', ');
        conditions.push(`c.building_id IN (${placeholders})`);
        params.push(...buildingIds);
      } else {
        // If collector has no buildings assigned, return empty array
        return [];
      }
    }

    // Filter by tenant ID
    if (tenantId) {
      conditions.push(`c.tenant_id = $${params.length + 1}`);
      params.push(tenantId);
    }

    // Filter by status
    if (status) {
      conditions.push(`c.status = $${params.length + 1}`);
      params.push(status);
    }

    // Filter by building
    if (buildingId) {
      conditions.push(`c.building_id = $${params.length + 1}`);
      params.push(buildingId);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` ORDER BY c.created_at DESC`;

    const result = await DatabaseService.query(query, params);
    return result.rows;
  }
}

