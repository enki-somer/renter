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
   * Create a new complaint (supports multiple images)
   */
  static async createComplaint(
    tenantId: string,
    complaintImages: any[],
    description?: string,
    descriptionAr?: string,
    buildingId?: string,
    unitId?: string
  ): Promise<Complaint> {
    const imageUrls: string[] = [];
    for (const img of complaintImages) {
      if (img && img.buffer) {
        const url = await this.saveComplaintImage(img);
        imageUrls.push(url);
      }
    }
    if (imageUrls.length === 0) {
      throw new Error('At least one image is required');
    }
    const primaryImageUrl = imageUrls[0];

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
      primaryImageUrl,
    ]);

    const complaint = result.rows[0];

    // Insert additional images into complaint_images
    for (let i = 0; i < imageUrls.length; i++) {
      await DatabaseService.query(
        `INSERT INTO complaint_images (complaint_id, image_url, sort_order)
         VALUES ($1, $2, $3)`,
        [complaint.id, imageUrls[i], i]
      );
    }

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
   * Attach gallery images and follow-up threads to complaint rows (same shape as list endpoints expect).
   */
  private static async enrichComplaintsWithImagesAndFollowUps<
    T extends { id: string; image_url: string },
  >(
    complaints: T[],
  ): Promise<
    (T & {
      image_urls?: string[];
      follow_ups?: {
        notes: string | null;
        notes_ar: string | null;
        admin_notes: string | null;
        admin_notes_ar: string | null;
        previous_response_ar?: string | null;
        created_at: Date;
        image_urls: string[];
      }[];
    })[]
  > {
    if (complaints.length === 0) return complaints as any;

    const ids = complaints.map((c) => c.id);

    let imagesResult: { rows: { complaint_id: string; image_url: string; sort_order: number }[] } = { rows: [] };
    try {
      imagesResult = await DatabaseService.query<{ complaint_id: string; image_url: string; sort_order: number }>(
        `SELECT complaint_id, image_url, sort_order FROM complaint_images
         WHERE complaint_id = ANY($1::uuid[])
         ORDER BY complaint_id, sort_order`,
        [ids],
      );
    } catch {
      // complaint_images may not exist if migration 033 not run
    }

    type FollowUpRow = {
      id: string;
      complaint_id: string;
      notes: string | null;
      notes_ar: string | null;
      admin_notes: string | null;
      admin_notes_ar: string | null;
      previous_response_ar?: string | null;
      created_at: Date;
    };
    let followUpsResult: { rows: FollowUpRow[] } = { rows: [] };
    try {
      followUpsResult = await DatabaseService.query<FollowUpRow>(
        `SELECT id, complaint_id, notes, notes_ar, admin_notes, admin_notes_ar, previous_response_ar, created_at FROM complaint_follow_ups
         WHERE complaint_id = ANY($1::uuid[])
         ORDER BY complaint_id, created_at`,
        [ids],
      );
    } catch {
      try {
        followUpsResult = await DatabaseService.query<FollowUpRow>(
          `SELECT id, complaint_id, notes, notes_ar, admin_notes, admin_notes_ar, created_at FROM complaint_follow_ups
           WHERE complaint_id = ANY($1::uuid[])
           ORDER BY complaint_id, created_at`,
          [ids],
        );
      } catch {
        // complaint_follow_ups may not exist if migration not run
      }
    }

    const followUpIds = followUpsResult.rows.map((r) => r.id);
    let followUpImagesResult: { rows: { follow_up_id: string; image_url: string; sort_order: number }[] } = { rows: [] };
    if (followUpIds.length > 0) {
      try {
        followUpImagesResult = await DatabaseService.query<{ follow_up_id: string; image_url: string; sort_order: number }>(
          `SELECT follow_up_id, image_url, sort_order FROM complaint_follow_up_images
           WHERE follow_up_id = ANY($1::uuid[])
           ORDER BY follow_up_id, sort_order`,
          [followUpIds],
        );
      } catch {
        // complaint_follow_up_images may not exist
      }
    }

    const imagesByFollowUp = new Map<string, string[]>();
    for (const row of followUpImagesResult.rows) {
      const arr = imagesByFollowUp.get(row.follow_up_id) ?? [];
      arr.push(row.image_url);
      imagesByFollowUp.set(row.follow_up_id, arr);
    }

    const imagesByComplaint = new Map<string, string[]>();
    for (const row of imagesResult.rows) {
      const arr = imagesByComplaint.get(row.complaint_id) ?? [];
      arr.push(row.image_url);
      imagesByComplaint.set(row.complaint_id, arr);
    }

    const followUpsByComplaint = new Map<
      string,
      {
        notes: string | null;
        notes_ar: string | null;
        admin_notes: string | null;
        admin_notes_ar: string | null;
        previous_response_ar?: string | null;
        created_at: Date;
        image_urls: string[];
      }[]
    >();
    for (const row of followUpsResult.rows) {
      const arr = followUpsByComplaint.get(row.complaint_id) ?? [];
      const fuImages = imagesByFollowUp.get(row.id) ?? [];
      arr.push({
        notes: row.notes,
        notes_ar: row.notes_ar,
        admin_notes: row.admin_notes ?? null,
        admin_notes_ar: row.admin_notes_ar ?? null,
        previous_response_ar: row.previous_response_ar ?? null,
        created_at: row.created_at,
        image_urls: fuImages,
      });
      followUpsByComplaint.set(row.complaint_id, arr);
    }

    return complaints.map((c) => {
      const urls = imagesByComplaint.get(c.id);
      const followUps = followUpsByComplaint.get(c.id);
      return {
        ...c,
        image_urls: urls && urls.length > 0 ? urls : [c.image_url].filter(Boolean),
        follow_ups: followUps && followUps.length > 0 ? followUps : undefined,
      };
    });
  }

  /**
   * Get complaints for a tenant (with image_urls and follow_ups including follow_up images)
   */
  static async getTenantComplaints(tenantId: string): Promise<(Complaint & {
    image_urls?: string[];
    follow_ups?: { notes: string | null; notes_ar: string | null; admin_notes: string | null; admin_notes_ar: string | null; created_at: Date; image_urls: string[] }[];
  })[]> {
    const query = `
      SELECT *
      FROM complaints
      WHERE tenant_id = $1
      ORDER BY created_at DESC
    `;

    const result = await DatabaseService.query<Complaint>(query, [tenantId]);
    const complaints = result.rows;

    return this.enrichComplaintsWithImagesAndFollowUps(complaints);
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
        body_ar: `تم حل المشكلة من قبل الادراة , يرجى التأكيد من خلال صفحة الخدمات`,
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
   * Always creates follow_up to persist previous_response_ar (the rejected resolve).
   * Optionally stores tenant notes and images.
   */
  static async reopenComplaint(
    id: string,
    tenantId: string,
    notes?: string,
    notesAr?: string,
    imageFiles: any[] = []
  ): Promise<Complaint> {
    const fetchQuery = `SELECT response_ar FROM complaints WHERE id = $1 AND tenant_id = $2 AND status = 'resolved'`;
    const fetchResult = await DatabaseService.query<{ response_ar: string | null }>(fetchQuery, [id, tenantId]);
    if (fetchResult.rows.length === 0) {
      throw new Error('Complaint not found or not in resolved state');
    }
    const previousResponseAr = fetchResult.rows[0]?.response_ar ?? null;

    const query = `
      UPDATE complaints
      SET status = 'in_progress', reopened_count = COALESCE(reopened_count, 0) + 1,
          resolved_by_id = NULL, response = NULL, response_ar = NULL, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND tenant_id = $2 AND status = 'resolved'
      RETURNING *
    `;
    const result = await DatabaseService.query<Complaint>(query, [id, tenantId]);
    const complaint = result.rows[0];

    try {
      const followUpResult = await DatabaseService.query<{ id: string }>(
        `INSERT INTO complaint_follow_ups (complaint_id, notes, notes_ar, previous_response_ar)
         VALUES ($1, $2, $3, $4)
         RETURNING id`,
        [
          id,
          (notes || '').trim() || null,
          (notesAr || '').trim() || null,
          previousResponseAr,
        ]
      );
      const followUpId = followUpResult.rows[0]?.id;
      if (followUpId && imageFiles.length > 0) {
        for (let i = 0; i < imageFiles.length; i++) {
          const file = imageFiles[i];
          const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
          if (!file || !allowedTypes.includes(file.mimetype)) continue;
          const imageUrl = await this.saveComplaintImage(file);
          await DatabaseService.query(
            `INSERT INTO complaint_follow_up_images (follow_up_id, image_url, sort_order)
             VALUES ($1, $2, $3)`,
            [followUpId, imageUrl, i]
          );
        }
      }
    } catch (e) {
      if (!String(e).includes('previous_response_ar') && !String(e).includes('column')) throw e;
      await DatabaseService.query(
        `INSERT INTO complaint_follow_ups (complaint_id, notes, notes_ar)
         VALUES ($1, $2, $3)
         RETURNING id`,
        [id, (notes || '').trim() || null, (notesAr || '').trim() || null]
      );
    }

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
    const rows = result.rows as (Complaint & {
      tenant_name?: string;
      building_name?: string;
      unit_number?: string;
      unit_display_name?: string;
    })[];
    return this.enrichComplaintsWithImagesAndFollowUps(rows);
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
    const complaints = result.rows;

    if (complaints.length === 0) return complaints;

    const ids = complaints.map((c: any) => c.id);

    let imagesResult: { rows: { complaint_id: string; image_url: string; sort_order: number }[] } = { rows: [] };
    try {
      imagesResult = await DatabaseService.query<{ complaint_id: string; image_url: string; sort_order: number }>(
        `SELECT complaint_id, image_url, sort_order FROM complaint_images
         WHERE complaint_id = ANY($1::uuid[])
         ORDER BY complaint_id, sort_order`,
        [ids]
      );
    } catch {
      // complaint_images may not exist if migration not run
    }

    const imagesByComplaint = new Map<string, string[]>();
    for (const row of imagesResult.rows) {
      const arr = imagesByComplaint.get(row.complaint_id) ?? [];
      arr.push(row.image_url);
      imagesByComplaint.set(row.complaint_id, arr);
    }

    type FollowUpRow = { id: string; complaint_id: string; notes: string | null; notes_ar: string | null; admin_notes: string | null; admin_notes_ar: string | null; previous_response_ar?: string | null; created_at: Date };
    let followUpsResult: { rows: FollowUpRow[] } = { rows: [] };
    try {
      followUpsResult = await DatabaseService.query<FollowUpRow>(
        `SELECT id, complaint_id, notes, notes_ar, admin_notes, admin_notes_ar, previous_response_ar, created_at FROM complaint_follow_ups
         WHERE complaint_id = ANY($1::uuid[])
         ORDER BY complaint_id, created_at`,
        [ids]
      );
    } catch {
      try {
        followUpsResult = await DatabaseService.query<FollowUpRow>(
          `SELECT id, complaint_id, notes, notes_ar, admin_notes, admin_notes_ar, created_at FROM complaint_follow_ups
           WHERE complaint_id = ANY($1::uuid[])
           ORDER BY complaint_id, created_at`,
          [ids]
        );
      } catch {
        // complaint_follow_ups may not exist if migration not run
      }
    }

    const followUpIds = followUpsResult.rows.map((r: FollowUpRow) => r.id);
    let followUpImagesResult: { rows: { follow_up_id: string; image_url: string; sort_order: number }[] } = { rows: [] };
    if (followUpIds.length > 0) {
      try {
        followUpImagesResult = await DatabaseService.query<{ follow_up_id: string; image_url: string; sort_order: number }>(
          `SELECT follow_up_id, image_url, sort_order FROM complaint_follow_up_images
           WHERE follow_up_id = ANY($1::uuid[])
           ORDER BY follow_up_id, sort_order`,
          [followUpIds]
        );
      } catch {
        // complaint_follow_up_images may not exist
      }
    }

    const imagesByFollowUp = new Map<string, string[]>();
    for (const row of followUpImagesResult.rows) {
      const arr = imagesByFollowUp.get(row.follow_up_id) ?? [];
      arr.push(row.image_url);
      imagesByFollowUp.set(row.follow_up_id, arr);
    }

    const followUpsByComplaint = new Map<string, { notes: string | null; notes_ar: string | null; admin_notes: string | null; admin_notes_ar: string | null; previous_response_ar?: string | null; created_at: Date; image_urls: string[] }[]>();
    for (const row of followUpsResult.rows) {
      const arr = followUpsByComplaint.get(row.complaint_id) ?? [];
      const fuImages = imagesByFollowUp.get(row.id) ?? [];
      arr.push({
        notes: row.notes,
        notes_ar: row.notes_ar,
        admin_notes: row.admin_notes ?? null,
        admin_notes_ar: row.admin_notes_ar ?? null,
        previous_response_ar: row.previous_response_ar ?? null,
        created_at: row.created_at,
        image_urls: fuImages,
      });
      followUpsByComplaint.set(row.complaint_id, arr);
    }

    return complaints.map((c: any) => {
      const urls = imagesByComplaint.get(c.id);
      const followUps = followUpsByComplaint.get(c.id);
      return {
        ...c,
        image_urls: urls && urls.length > 0 ? urls : [c.image_url].filter(Boolean),
        follow_ups: followUps && followUps.length > 0 ? followUps : undefined,
      };
    });
  }
}

