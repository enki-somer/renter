import { DatabaseService } from './database.service';
import path from 'path';
import fs from 'fs/promises';
import { randomUUID } from 'crypto';
import { FCMService } from './fcm.service';

export interface UtilityBill {
  id: string;
  collector_id: string;
  bill_image_url: string;
  note: string | null;
  note_ar: string | null;
  amount: number | null;
  bill_type: 'electric' | 'water' | 'combined';
  created_at: Date;
  updated_at: Date;
}

export interface UtilityBillRecipient {
  id: string;
  bill_id: string;
  tenant_id: string;
  unit_id: string | null;
  renter_id: string | null;
  acknowledged: boolean;
  acknowledged_at: Date | null;
  tenant_response: string | null;
  tenant_response_ar: string | null;
  created_at: Date;
}

export interface UtilityBillWithRecipients extends UtilityBill {
  recipients: Array<UtilityBillRecipient & {
    tenant_name?: string;
    unit_number?: string;
    building_name_ar?: string;
  }>;
  collector_name?: string;
}

export class UtilityBillService {
  // Use environment variable for upload directory, fallback to default
  private static readonly UPLOAD_DIR = process.env.UPLOAD_DIR 
    ? path.join(process.env.UPLOAD_DIR, 'bills')
    : path.join(process.cwd(), 'uploads', 'bills');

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
  private static async saveBillImage(file: any): Promise<string> {
    await this.ensureUploadDir();
    
    const timestamp = Date.now();
    const uuid = randomUUID().substring(0, 8);
    const ext = path.extname(file.originalname || '.jpg');
    const filename = `bill_${timestamp}_${uuid}${ext}`;
    const filepath = path.join(this.UPLOAD_DIR, filename);
    
    await fs.writeFile(filepath, file.buffer);
    
    return `/uploads/bills/${filename}`;
  }

  /**
   * Create a new utility bill with recipients
   */
  static async createUtilityBill(
    collectorId: string,
    billImage: any,
    recipientIds: Array<{ tenant_id: string; unit_id?: string; renter_id?: string }>,
    note?: string,
    noteAr?: string,
    amount?: number,
    billType: 'electric' | 'water' | 'combined' = 'combined'
  ): Promise<UtilityBillWithRecipients> {
    const client = await DatabaseService.getClient();
    try {
      await client.query('BEGIN');

      // Save image
      const imageUrl = await this.saveBillImage(billImage);

      // Create bill
      const billQuery = `
        INSERT INTO utility_bills (
          collector_id,
          bill_image_url,
          note,
          note_ar,
          amount,
          bill_type
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `;

      const billResult = await client.query<UtilityBill>(billQuery, [
        collectorId,
        imageUrl,
        note || null,
        noteAr || null,
        amount || null,
        billType,
      ]);

      const bill = billResult.rows[0];

      // Create recipients
      const recipients: UtilityBillRecipient[] = [];
      for (const recipient of recipientIds) {
        let unitId = recipient.unit_id || null;
        if (unitId == null) {
          const leaseQuery = `
            SELECT l.unit_id FROM leases l
            INNER JOIN renters r ON r.id = l.renter_id
            WHERE r.user_id = $1 AND l.status = 'active'
            LIMIT 1
          `;
          const leaseResult = await client.query<{ unit_id: string }>(leaseQuery, [recipient.tenant_id]);
          if (leaseResult.rows.length > 0 && leaseResult.rows[0].unit_id) {
            unitId = leaseResult.rows[0].unit_id;
          }
        }

        const recipientQuery = `
          INSERT INTO utility_bill_recipients (
            bill_id,
            tenant_id,
            unit_id,
            renter_id
          )
          VALUES ($1, $2, $3, $4)
          RETURNING *
        `;

        const recipientResult = await client.query<UtilityBillRecipient>(recipientQuery, [
          bill.id,
          recipient.tenant_id,
          unitId,
          recipient.renter_id || null,
        ]);

        recipients.push(recipientResult.rows[0]);

        // Send notification to tenant
        try {
          // Get tenant and unit details for notification
          const tenantQuery = `
            SELECT u.name, u.phone, r.name as renter_name, 
                   un.unit_number, b.name_ar as building_name_ar
            FROM users u
            LEFT JOIN renters r ON r.user_id = u.id
            LEFT JOIN leases l ON l.renter_id = r.id AND l.status = 'active'
            LEFT JOIN units un ON l.unit_id = un.id
            LEFT JOIN buildings b ON un.building_id = b.id
            WHERE u.id = $1
            LIMIT 1
          `;
          const tenantResult = await client.query(tenantQuery, [recipient.tenant_id]);
          const tenantInfo = tenantResult.rows[0];

          // Get collector name
          const collectorQuery = `SELECT name FROM users WHERE id = $1`;
          const collectorResult = await client.query(collectorQuery, [collectorId]);
          const collectorName = collectorResult.rows[0]?.name || 'محصل';

          const unitInfo = tenantInfo?.unit_number 
            ? `${tenantInfo.building_name_ar || ''} - ${tenantInfo.unit_number}`
            : '';

          const notification = {
            type: 'utility_bill_uploaded',
            title: 'New Utility Bill',
            title_ar: 'فاتورة خدمات جديدة',
            body: `A new utility bill has been uploaded for your unit`,
            body_ar: `تم رفع فاتورة خدمات جديدة ${unitInfo ? `للوحدة ${unitInfo}` : ''}`,
            data: {
              bill_id: bill.id,
              collector_id: collectorId,
              collector_name: collectorName,
              unit_id: unitId || '',
              unit_number: tenantInfo?.unit_number || '',
              building_name_ar: tenantInfo?.building_name_ar || '',
              amount: amount?.toString() || '',
              bill_type: billType,
            },
          };

          await FCMService.sendNotificationToUser(recipient.tenant_id, notification);
          console.log(`✅ Sent utility bill notification to tenant ${recipient.tenant_id}`);
        } catch (error) {
          console.error(`❌ Failed to send notification to tenant ${recipient.tenant_id}:`, error);
          // Don't throw - continue with other recipients
        }
      }

      await client.query('COMMIT');

      // Fetch full bill with recipient details
      return await this.getBillById(bill.id);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get bill by ID with recipients
   */
  static async getBillById(billId: string): Promise<UtilityBillWithRecipients> {
    const query = `
      SELECT 
        ub.*,
        json_agg(
          json_build_object(
            'id', ubr.id,
            'bill_id', ubr.bill_id,
            'tenant_id', ubr.tenant_id,
            'unit_id', ubr.unit_id,
            'renter_id', ubr.renter_id,
            'acknowledged', ubr.acknowledged,
            'acknowledged_at', ubr.acknowledged_at,
            'tenant_response', ubr.tenant_response,
            'tenant_response_ar', ubr.tenant_response_ar,
            'created_at', ubr.created_at,
            'tenant_name', u.name,
            'unit_number', un.unit_number,
            'building_name_ar', b.name_ar
          )
        ) as recipients,
        c.name as collector_name
      FROM utility_bills ub
      LEFT JOIN utility_bill_recipients ubr ON ubr.bill_id = ub.id
      LEFT JOIN users u ON u.id = ubr.tenant_id
      LEFT JOIN units un ON un.id = ubr.unit_id
      LEFT JOIN buildings b ON b.id = un.building_id
      LEFT JOIN users c ON c.id = ub.collector_id
      WHERE ub.id = $1
      GROUP BY ub.id, c.name
    `;

    const result = await DatabaseService.query(query, [billId]);
    if (result.rows.length === 0) {
      throw new Error('Bill not found');
    }

    return result.rows[0];
  }

  /**
   * Get all bills for a collector
   */
  static async getCollectorBills(collectorId: string): Promise<UtilityBillWithRecipients[]> {
    const query = `
      SELECT 
        ub.*,
        COALESCE(
          json_agg(
            json_build_object(
              'id', ubr.id,
              'bill_id', ubr.bill_id,
              'tenant_id', ubr.tenant_id,
              'unit_id', ubr.unit_id,
              'building_id', un.building_id,
              'renter_id', ubr.renter_id,
              'acknowledged', ubr.acknowledged,
              'acknowledged_at', ubr.acknowledged_at,
              'tenant_response', ubr.tenant_response,
              'tenant_response_ar', ubr.tenant_response_ar,
              'created_at', ubr.created_at,
              'tenant_name', u.name,
              'unit_number', un.unit_number,
              'building_name_ar', b.name_ar
            )
          ) FILTER (WHERE ubr.id IS NOT NULL),
          '[]'::json
        ) as recipients,
        c.name as collector_name
      FROM utility_bills ub
      LEFT JOIN utility_bill_recipients ubr ON ubr.bill_id = ub.id
      LEFT JOIN users u ON u.id = ubr.tenant_id
      LEFT JOIN units un ON un.id = ubr.unit_id
      LEFT JOIN buildings b ON b.id = un.building_id
      LEFT JOIN users c ON c.id = ub.collector_id
      WHERE ub.collector_id = $1
      GROUP BY ub.id, c.name
      ORDER BY ub.created_at DESC
    `;

    const result = await DatabaseService.query(query, [collectorId]);
    return result.rows.map(row => ({
      ...row,
      recipients: row.recipients || [],
    }));
  }

  /**
   * Get all bills for a tenant
   */
  static async getTenantBills(tenantId: string): Promise<UtilityBillWithRecipients[]> {
    const query = `
      SELECT 
        ub.*,
        COALESCE(
          json_agg(
            json_build_object(
              'id', ubr.id,
              'bill_id', ubr.bill_id,
              'tenant_id', ubr.tenant_id,
              'unit_id', ubr.unit_id,
              'renter_id', ubr.renter_id,
              'acknowledged', ubr.acknowledged,
              'acknowledged_at', ubr.acknowledged_at,
              'tenant_response', ubr.tenant_response,
              'tenant_response_ar', ubr.tenant_response_ar,
              'created_at', ubr.created_at,
              'tenant_name', u.name,
              'unit_number', un.unit_number,
              'building_name_ar', b.name_ar
            )
          ) FILTER (WHERE ubr.id IS NOT NULL),
          '[]'::json
        ) as recipients,
        c.name as collector_name
      FROM utility_bills ub
      INNER JOIN utility_bill_recipients ubr ON ubr.bill_id = ub.id
      LEFT JOIN users u ON u.id = ubr.tenant_id
      LEFT JOIN units un ON un.id = ubr.unit_id
      LEFT JOIN buildings b ON b.id = un.building_id
      LEFT JOIN users c ON c.id = ub.collector_id
      WHERE ubr.tenant_id = $1
      GROUP BY ub.id, c.name
      ORDER BY ub.created_at DESC
    `;

    const result = await DatabaseService.query(query, [tenantId]);
    return result.rows.map(row => ({
      ...row,
      recipients: row.recipients || [],
    }));
  }

  /**
   * Acknowledge a bill by tenant
   */
  static async acknowledgeBill(
    billId: string,
    recipientId: string,
    tenantId: string,
    response?: string,
    responseAr?: string
  ): Promise<UtilityBillRecipient> {
    // Verify the recipient belongs to the tenant and get bill/tenant info
    const verifyQuery = `
      SELECT 
        ubr.id,
        ubr.bill_id,
        ubr.tenant_id,
        ubr.unit_id,
        ub.collector_id,
        u.name as tenant_name,
        un.unit_number,
        b.name_ar as building_name_ar
      FROM utility_bill_recipients ubr
      INNER JOIN utility_bills ub ON ub.id = ubr.bill_id
      LEFT JOIN users u ON u.id = ubr.tenant_id
      LEFT JOIN units un ON un.id = ubr.unit_id
      LEFT JOIN buildings b ON b.id = un.building_id
      WHERE ubr.id = $1 AND ubr.bill_id = $2 AND ubr.tenant_id = $3
    `;
    const verifyResult = await DatabaseService.query(verifyQuery, [recipientId, billId, tenantId]);
    
    if (verifyResult.rows.length === 0) {
      throw new Error('Recipient not found or access denied');
    }

    const billInfo = verifyResult.rows[0];

    const updateQuery = `
      UPDATE utility_bill_recipients
      SET 
        acknowledged = TRUE,
        acknowledged_at = CURRENT_TIMESTAMP,
        tenant_response = $4,
        tenant_response_ar = $5
      WHERE id = $1 AND bill_id = $2 AND tenant_id = $3
      RETURNING *
    `;

    const result = await DatabaseService.query<UtilityBillRecipient>(updateQuery, [
      recipientId,
      billId,
      tenantId,
      response || null,
      responseAr || null,
    ]);

    // Send notification to collector
    try {
      const unitInfo = billInfo.unit_number 
        ? `${billInfo.building_name_ar || ''} - ${billInfo.unit_number}`.trim()
        : (billInfo.building_name_ar || '');
      
      const notification = {
        type: 'bill_acknowledged',
        title: 'Bill Acknowledged',
        title_ar: 'تم تأكيد الفاتورة',
        body: `${billInfo.tenant_name || 'Tenant'} acknowledged the utility bill${unitInfo ? ` for ${unitInfo}` : ''}`,
        body_ar: `تم تأكيد فاتورة الخدمات من ${billInfo.tenant_name || 'المستأجر'}${unitInfo ? ` - ${unitInfo}` : ''}`,
        data: {
          bill_id: billId,
          recipient_id: recipientId,
          tenant_id: tenantId,
          tenant_name: billInfo.tenant_name || '',
          unit_id: billInfo.unit_id || '',
          unit_number: billInfo.unit_number || '',
          building_name_ar: billInfo.building_name_ar || '',
          tenant_response: response || '',
          tenant_response_ar: responseAr || '',
        },
      };

      await FCMService.sendNotificationToUser(billInfo.collector_id, notification);
      console.log(`✅ Sent bill acknowledgment notification to collector ${billInfo.collector_id}`);
    } catch (error) {
      console.error(`❌ Failed to send notification to collector:`, error);
      // Don't throw - acknowledgment is already saved
    }

    return result.rows[0];
  }

  /**
   * Update bill details (collector only)
   */
  static async updateBill(
    billId: string,
    collectorId: string,
    newImageFile?: Express.Multer.File,
    note?: string,
    noteAr?: string,
    amount?: number,
    billType?: 'electric' | 'water' | 'combined',
    newRecipients?: Array<{ tenant_id: string; unit_id?: string; renter_id?: string }>
  ): Promise<UtilityBill> {
    // Verify collector owns the bill and get current bill info
    const verifyQuery = `SELECT id, bill_image_url FROM utility_bills WHERE id = $1 AND collector_id = $2`;
    const verifyResult = await DatabaseService.query(verifyQuery, [billId, collectorId]);
    
    if (verifyResult.rows.length === 0) {
      throw new Error('Bill not found or access denied');
    }

    const currentBill = verifyResult.rows[0];
    let newImageUrl: string | undefined;

    // Handle image replacement if new file provided
    if (newImageFile) {
      try {
        // Delete old image file if it exists
        if (currentBill.bill_image_url) {
          // Extract filename from URL (e.g., /uploads/bills/filename.jpg -> filename.jpg)
          let oldImagePath = currentBill.bill_image_url.replace('/api/uploads/bills/', '').replace('/uploads/bills/', '');
          // Remove leading slash if present
          if (oldImagePath.startsWith('/')) {
            oldImagePath = oldImagePath.substring(1);
          }
          const fullOldPath = path.join(this.UPLOAD_DIR, oldImagePath);
          try {
            await fs.unlink(fullOldPath);
            console.log(`✅ Deleted old bill image: ${fullOldPath}`);
          } catch (error: any) {
            // File might not exist, that's okay
            if (error.code !== 'ENOENT') {
              console.warn(`⚠️  Could not delete old image: ${error.message}`);
            }
          }
        }

        // Save new image
        const fileExtension = path.extname(newImageFile.originalname);
        const fileName = `${randomUUID()}${fileExtension}`;
        const filePath = path.join(this.UPLOAD_DIR, fileName);

        await fs.writeFile(filePath, newImageFile.buffer);
        newImageUrl = `/uploads/bills/${fileName}`;
        console.log(`✅ Saved new bill image: ${filePath}`);
      } catch (error: any) {
        console.error('Error saving new bill image:', error);
        throw new Error('Failed to save new bill image');
      }
    }

    const updateFields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (newImageUrl !== undefined) {
      updateFields.push(`bill_image_url = $${paramIndex++}`);
      values.push(newImageUrl);
    }
    if (note !== undefined) {
      updateFields.push(`note = $${paramIndex++}`);
      values.push(note || null);
    }
    if (noteAr !== undefined) {
      updateFields.push(`note_ar = $${paramIndex++}`);
      values.push(noteAr || null);
    }
    if (amount !== undefined) {
      updateFields.push(`amount = $${paramIndex++}`);
      values.push(amount || null);
    }
    if (billType !== undefined) {
      updateFields.push(`bill_type = $${paramIndex++}`);
      values.push(billType);
    }

    if (updateFields.length === 0) {
      throw new Error('No fields to update');
    }

    updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(billId, collectorId);

    const query = `
      UPDATE utility_bills
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex++} AND collector_id = $${paramIndex++}
      RETURNING *
    `;

    const result = await DatabaseService.query<UtilityBill>(query, values);
    const updatedBill = result.rows[0];

    // Get all current recipients (before any updates) to notify them
    const getAllRecipientsQuery = `
      SELECT ubr.tenant_id, ubr.unit_id, ubr.renter_id, ubr.acknowledged,
             u.name as tenant_name, un.unit_number, b.name_ar as building_name_ar
      FROM utility_bill_recipients ubr
      LEFT JOIN users u ON u.id = ubr.tenant_id
      LEFT JOIN units un ON un.id = ubr.unit_id
      LEFT JOIN buildings b ON b.id = un.building_id
      WHERE ubr.bill_id = $1
    `;
    const allRecipientsResult = await DatabaseService.query(getAllRecipientsQuery, [billId]);
    const allRecipients = allRecipientsResult.rows;

    // Reset acknowledgment status for all existing recipients when bill is updated
    // This allows tenants to re-acknowledge after updates
    if (allRecipients.length > 0) {
      const resetAckQuery = `
        UPDATE utility_bill_recipients
        SET acknowledged = FALSE, acknowledged_at = NULL, tenant_response = NULL, tenant_response_ar = NULL
        WHERE bill_id = $1
      `;
      await DatabaseService.query(resetAckQuery, [billId]);
      console.log(`✅ Reset acknowledgment status for ${allRecipients.length} recipient(s) of bill ${billId}`);
    }

    // Handle recipient updates if provided
    if (newRecipients && Array.isArray(newRecipients)) {
      const dbClient = await DatabaseService.getClient();
      try {
        await dbClient.query('BEGIN');

        // Get current recipients
        const currentRecipientsQuery = `SELECT tenant_id FROM utility_bill_recipients WHERE bill_id = $1`;
        const currentRecipientsResult = await dbClient.query(currentRecipientsQuery, [billId]);
        const currentTenantIds = new Set(currentRecipientsResult.rows.map((r: any) => r.tenant_id));
        const newTenantIds = new Set(newRecipients.map(r => r.tenant_id));

        // Remove recipients that are no longer selected
        const toRemove = Array.from(currentTenantIds).filter(id => !newTenantIds.has(id));
        if (toRemove.length > 0) {
          const removeQuery = `DELETE FROM utility_bill_recipients WHERE bill_id = $1 AND tenant_id = ANY($2::uuid[])`;
          await dbClient.query(removeQuery, [billId, toRemove]);
          console.log(`✅ Removed ${toRemove.length} recipient(s) from bill ${billId}`);
        }

        // Add new recipients
        const toAdd = newRecipients.filter(r => !currentTenantIds.has(r.tenant_id));
        for (const recipient of toAdd) {
          const addQuery = `
            INSERT INTO utility_bill_recipients (bill_id, tenant_id, unit_id, renter_id)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT DO NOTHING
          `;
          await dbClient.query(addQuery, [
            billId,
            recipient.tenant_id,
            recipient.unit_id || null,
            recipient.renter_id || null,
          ]);

          // Send notification to newly added tenant
          try {
            const { FCMService } = await import('./fcm.service');
            const tenantQuery = `
              SELECT u.name, un.unit_number, b.name_ar as building_name_ar
              FROM users u
              LEFT JOIN renters r ON r.user_id = u.id
              LEFT JOIN leases l ON l.renter_id = r.id AND l.status = 'active'
              LEFT JOIN units un ON l.unit_id = un.id
              LEFT JOIN buildings b ON un.building_id = b.id
              WHERE u.id = $1
              LIMIT 1
            `;
            const tenantResult = await dbClient.query(tenantQuery, [recipient.tenant_id]);
            const tenantInfo = tenantResult.rows[0];

            const collectorQuery = `SELECT name FROM users WHERE id = $1`;
            const collectorResult = await dbClient.query(collectorQuery, [collectorId]);
            const collectorName = collectorResult.rows[0]?.name || 'محصل';

            const unitInfo = tenantInfo?.unit_number 
              ? `${tenantInfo.building_name_ar || ''} - ${tenantInfo.unit_number}`
              : '';

            const notification = {
              type: 'utility_bill_uploaded',
              title: 'Utility Bill Updated',
              title_ar: 'تم تحديث فاتورة الخدمات',
              body: `A utility bill has been updated${unitInfo ? ` for ${unitInfo}` : ''}`,
              body_ar: `تم تحديث فاتورة الخدمات ${unitInfo ? `للوحدة ${unitInfo}` : ''}`,
              data: {
                bill_id: billId,
                collector_id: collectorId,
                collector_name: collectorName,
                unit_id: recipient.unit_id || '',
                unit_number: tenantInfo?.unit_number || '',
                building_name_ar: tenantInfo?.building_name_ar || '',
                amount: amount?.toString() || '',
                bill_type: billType || 'combined',
              },
            };

            await FCMService.sendNotificationToUser(recipient.tenant_id, notification);
            console.log(`✅ Sent notification to newly added tenant ${recipient.tenant_id}`);
          } catch (error) {
            console.error(`❌ Failed to send notification to tenant ${recipient.tenant_id}:`, error);
          }
        }

        if (toAdd.length > 0) {
          console.log(`✅ Added ${toAdd.length} new recipient(s) to bill ${billId}`);
        }

        await dbClient.query('COMMIT');
      } catch (error) {
        await dbClient.query('ROLLBACK');
        console.error('Error updating recipients:', error);
        // Don't throw - bill update was successful, recipient update is secondary
      } finally {
        dbClient.release();
      }
    }

    // Send notifications to all recipients about the bill update
    // This allows them to re-acknowledge if they had already acknowledged
    try {
      const { FCMService } = await import('./fcm.service');
      const collectorQuery = `SELECT name FROM users WHERE id = $1`;
      const collectorResult = await DatabaseService.query(collectorQuery, [collectorId]);
      const collectorName = collectorResult.rows[0]?.name || 'محصل';

      // Get final list of recipients (after any updates)
      const finalRecipientsQuery = `
        SELECT ubr.tenant_id, ubr.unit_id, ubr.renter_id,
               u.name as tenant_name, un.unit_number, b.name_ar as building_name_ar
        FROM utility_bill_recipients ubr
        LEFT JOIN users u ON u.id = ubr.tenant_id
        LEFT JOIN units un ON un.id = ubr.unit_id
        LEFT JOIN buildings b ON b.id = un.building_id
        WHERE ubr.bill_id = $1
      `;
      const finalRecipientsResult = await DatabaseService.query(finalRecipientsQuery, [billId]);
      const finalRecipients = finalRecipientsResult.rows;

      // Send notification to each recipient
      for (const recipient of finalRecipients) {
        try {
          const unitInfo = recipient.unit_number 
            ? `${recipient.building_name_ar || ''} - ${recipient.unit_number}`
            : '';

          const notification = {
            type: 'utility_bill_updated',
            title: 'Utility Bill Updated',
            title_ar: 'تم تحديث فاتورة الخدمات',
            body: `Your utility bill has been updated${unitInfo ? ` for ${unitInfo}` : ''}. Please review and acknowledge.`,
            body_ar: `تم تحديث فاتورة الخدمات الخاصة بك${unitInfo ? ` للوحدة ${unitInfo}` : ''}. يرجى المراجعة والتأكيد.`,
            data: {
              bill_id: billId,
              collector_id: collectorId,
              collector_name: collectorName,
              tenant_id: recipient.tenant_id,
              unit_id: recipient.unit_id || '',
              unit_number: recipient.unit_number || '',
              building_name_ar: recipient.building_name_ar || '',
              amount: amount?.toString() || updatedBill.amount?.toString() || '',
              bill_type: billType || updatedBill.bill_type || 'combined',
              requires_re_acknowledgment: 'true',
            },
          };

          await FCMService.sendNotificationToUser(recipient.tenant_id, notification);
          console.log(`✅ Sent bill update notification to tenant ${recipient.tenant_id}`);
        } catch (error) {
          console.error(`❌ Failed to send notification to tenant ${recipient.tenant_id}:`, error);
          // Continue with other recipients
        }
      }
    } catch (error) {
      console.error('Error sending update notifications:', error);
      // Don't throw - bill update was successful, notifications are secondary
    }

    return updatedBill;
  }

  /**
   * Delete bill (collector only)
   */
  static async deleteBill(billId: string, collectorId: string): Promise<void> {
    // Verify collector owns the bill
    const verifyQuery = `SELECT id FROM utility_bills WHERE id = $1 AND collector_id = $2`;
    const verifyResult = await DatabaseService.query(verifyQuery, [billId, collectorId]);
    
    if (verifyResult.rows.length === 0) {
      throw new Error('Bill not found or access denied');
    }

    // Delete bill (recipients will be deleted via CASCADE)
    const deleteQuery = `DELETE FROM utility_bills WHERE id = $1 AND collector_id = $2`;
    await DatabaseService.query(deleteQuery, [billId, collectorId]);
  }

  /**
   * Get available tenants/units for a collector
   */
  static async getAvailableRecipients(collectorId: string, buildingId?: string): Promise<Array<{
    tenant_id: string;
    tenant_name: string;
    unit_id: string | null;
    unit_number: string | null;
    building_name_ar: string | null;
    renter_id: string | null;
  }>> {
    // Get all renters with active leases for this collector's buildings
    // We need user_id for notifications, so we filter for renters that have user accounts
    // Note: Only renters with user accounts will appear (required for FCM notifications)
    const buildingFilter = buildingId ? ' AND cb.building_id = $2' : '';
    const query = `
      SELECT DISTINCT ON (u.id, un.id)
        u.id as tenant_id,
        COALESCE(r.name, u.name, 'مستأجر') as tenant_name,
        un.id as unit_id,
        un.unit_number,
        b.name_ar as building_name_ar,
        r.id as renter_id
      FROM collector_buildings cb
      INNER JOIN buildings b ON b.id = cb.building_id
      INNER JOIN units un ON un.building_id = b.id
      INNER JOIN leases l ON l.unit_id = un.id AND l.status = 'active'
      INNER JOIN renters r ON r.id = l.renter_id
      INNER JOIN users u ON u.id = r.user_id
      WHERE cb.collector_id = $1
        AND r.user_id IS NOT NULL${buildingFilter}
      ORDER BY u.id, un.id, building_name_ar, unit_number, tenant_name
    `;

    const params = buildingId ? [collectorId, buildingId] : [collectorId];
    const result = await DatabaseService.query(query, params);
    return result.rows;
  }
}

