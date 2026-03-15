import { DatabaseService } from './database.service';
import { ExpenseReceipt, ExpenseReceiptWithCollector } from '../types';
import path from 'path';
import fs from 'fs/promises';
import { emitSocketEvent } from '../utils/socket';
import { FCMService } from './fcm.service';

export class ExpenseService {
  // Use environment variable for upload directory, fallback to default
  // This allows mounting persistent volumes in production
  private static readonly UPLOAD_DIR = process.env.UPLOAD_DIR 
    ? path.join(process.env.UPLOAD_DIR, 'expenses')
    : path.join(process.cwd(), 'uploads', 'expenses');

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
  private static async saveReceiptFile(file: any): Promise<string> {
    await this.ensureUploadDir();
    
    const timestamp = Date.now();
    const ext = path.extname(file.originalname || '.jpg');
    const filename = `expense-${timestamp}${ext}`;
    const filepath = path.join(this.UPLOAD_DIR, filename);
    
    await fs.writeFile(filepath, file.buffer);
    
    return `/uploads/expenses/${filename}`;
  }

  /**
   * Create a new expense receipt
   */
  static async createExpenseReceipt(
    collectorId: string,
    amount: number,
    receiptFile?: any,
    description?: string,
    descriptionAr?: string,
    buildingId?: string
  ): Promise<ExpenseReceipt> {
    const receiptFileUrl = receiptFile ? await this.saveReceiptFile(receiptFile) : null;

    const query = `
      INSERT INTO expense_receipts (
        collector_id,
        building_id,
        amount,
        description,
        description_ar,
        receipt_file_url
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const result = await DatabaseService.query<ExpenseReceipt>(query, [
      collectorId,
      buildingId || null,
      amount,
      description || null,
      descriptionAr || null,
      receiptFileUrl,
    ]);

    const expense = result.rows[0];

    // Emit socket event for expense creation
    emitSocketEvent('expense_created', {
      id: expense.id,
      collector_id: expense.collector_id,
      building_id: expense.building_id,
      amount: expense.amount,
      description: expense.description,
      description_ar: expense.description_ar,
      status: expense.status,
      created_at: expense.created_at,
    });

    // Send FCM notification to all admins with detailed information
    const formattedAmount = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(expense.amount);

    console.log('📤 Sending FCM notification to admins for expense:', expense.id);
    try {
      // Get collector and building details
      const detailsQuery = `
        SELECT 
          u.name as collector_name,
          b.name_ar as building_name,
          b.id as building_id
        FROM users u
        LEFT JOIN collector_buildings cb ON cb.collector_id = u.id
        LEFT JOIN buildings b ON b.id = cb.building_id
        WHERE u.id = $1 AND (cb.building_id = $2 OR $2 IS NULL)
        LIMIT 1
      `;
      const detailsResult = await DatabaseService.query(detailsQuery, [collectorId, buildingId]);
      const details = detailsResult.rows[0] || {};

      const collectorName = details.collector_name || 'محصل';
      const buildingName = details.building_name || (buildingId ? 'مبنى غير محدد' : 'غير مرتبط بمبنى');

      await FCMService.sendNotificationToRole('admin', {
        type: 'expense_created',
        title: 'New Expense Submitted',
        title_ar: 'مصروف جديد مقدم للموافقة',
        body: `${collectorName} - ${buildingName}: ${formattedAmount} IQD`,
        body_ar: `مصروف جديد في "${buildingName}" بقيمة ${formattedAmount} دينار`,
        data: {
          expense_id: expense.id,
          collector_id: expense.collector_id,
          collector_name: collectorName,
          building_id: expense.building_id || '',
          building_name: buildingName,
          amount: expense.amount.toString(),
        },
      });
      console.log('✅ FCM notification sent to admins successfully');
    } catch (error) {
      console.error('❌ Error sending FCM notification:', error);
    }

    return expense;
  }

  /**
   * Get expense receipts for a collector, optionally filtered by building
   */
  static async getCollectorExpenses(collectorId: string, buildingId?: string): Promise<ExpenseReceipt[]> {
    let query = `
      SELECT *
      FROM expense_receipts
      WHERE collector_id = $1
    `;
    const params: string[] = [collectorId];
    if (buildingId) {
      query += ` AND building_id = $2`;
      params.push(buildingId);
    }
    query += ` ORDER BY created_at DESC`;

    const result = await DatabaseService.query<ExpenseReceipt>(query, params);
    return result.rows;
  }

  /**
   * Get all expense receipts (for admin)
   */
  static async getAllExpenses(status?: 'pending' | 'approved' | 'rejected'): Promise<ExpenseReceiptWithCollector[]> {
    let query = `
      SELECT 
        er.*,
        json_build_object(
          'id', u.id,
          'name', u.name
        ) as collector
      FROM expense_receipts er
      INNER JOIN users u ON u.id = er.collector_id
    `;

    const params: any[] = [];

    if (status) {
      query += ` WHERE er.status = $1`;
      params.push(status);
    }

    query += ` ORDER BY er.created_at DESC`;

    const result = await DatabaseService.query<ExpenseReceiptWithCollector>(query, params);
    return result.rows;
  }

  /**
   * Get expense receipt by ID
   */
  static async getExpenseById(id: string): Promise<ExpenseReceiptWithCollector | null> {
    const query = `
      SELECT 
        er.*,
        json_build_object(
          'id', u.id,
          'name', u.name
        ) as collector,
        CASE WHEN er.reviewed_by IS NOT NULL THEN
          json_build_object(
            'id', r.id,
            'name', r.name
          )
        ELSE NULL END as reviewer
      FROM expense_receipts er
      INNER JOIN users u ON u.id = er.collector_id
      LEFT JOIN users r ON r.id = er.reviewed_by
      WHERE er.id = $1
    `;

    const result = await DatabaseService.query<ExpenseReceiptWithCollector>(query, [id]);
    return result.rows[0] || null;
  }

  /**
   * Update expense status (approve/reject)
   */
  static async updateExpenseStatus(
    id: string,
    status: 'approved' | 'rejected',
    reviewerId: string,
    reviewNotes?: string
  ): Promise<ExpenseReceipt> {
    const query = `
      UPDATE expense_receipts
      SET 
        status = $1,
        reviewed_by = $2,
        reviewed_at = CURRENT_TIMESTAMP,
        review_notes = $3,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $4
      RETURNING *
    `;

    const result = await DatabaseService.query<ExpenseReceipt>(query, [
      status,
      reviewerId,
      reviewNotes || null,
      id,
    ]);

    if (result.rows.length === 0) {
      throw new Error('Expense receipt not found');
    }

    const expense = result.rows[0];

    // Send FCM notification to collector with details
    const formattedAmount = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(expense.amount);

    // Get building details
    const buildingQuery = `
      SELECT name_ar FROM buildings WHERE id = $1
    `;
    const buildingResult = expense.building_id 
      ? await DatabaseService.query(buildingQuery, [expense.building_id])
      : null;
    const buildingName = buildingResult?.rows[0]?.name_ar || 'غير مرتبط بمبنى';

    await FCMService.sendNotificationToUser(expense.collector_id, {
      type: status === 'approved' ? 'expense_approved' : 'expense_rejected',
      title: status === 'approved' ? 'Expense Approved' : 'Expense Rejected',
      title_ar: status === 'approved' ? 'تم الموافقة على المصروف' : 'تم رفض المصروف',
      body: status === 'approved' 
        ? `${buildingName}: ${formattedAmount} IQD approved`
        : `${buildingName}: ${formattedAmount} IQD rejected`,
      body_ar: status === 'approved'
        ? `${buildingName}: ${formattedAmount} دينار - تم الموافقة`
        : `${buildingName}: ${formattedAmount} دينار - تم الرفض`,
      data: {
        expense_id: expense.id,
        building_id: expense.building_id || '',
        building_name: buildingName,
        amount: expense.amount.toString(),
        review_notes: reviewNotes || '',
      },
    });

    // If approved, notify building owners
    if (status === 'approved' && expense.building_id) {
      // Get collector name
      const collectorQuery = `SELECT name FROM users WHERE id = $1`;
      const collectorResult = await DatabaseService.query(collectorQuery, [expense.collector_id]);
      const collectorName = collectorResult.rows[0]?.name || 'محصل';

      await FCMService.sendNotificationToOwners(expense.building_id, {
        type: 'expense_approved',
        title: 'Expense Approved',
        title_ar: 'مصروف معتمد',
        body: `${collectorName} - ${buildingName}: ${formattedAmount} IQD`,
        body_ar: `${collectorName} - ${buildingName}: ${formattedAmount} دينار`,
        data: {
          expense_id: expense.id,
          building_id: expense.building_id,
          building_name: buildingName,
          collector_name: collectorName,
          amount: expense.amount.toString(),
        },
      });
    }

    return expense;
  }

  /**
   * Delete expense receipt
   */
  static async deleteExpense(id: string): Promise<void> {
    // Get file URL before deleting
    const expense = await this.getExpenseById(id);
    if (!expense) {
      throw new Error('Expense receipt not found');
    }

    // Delete from database
    const query = `DELETE FROM expense_receipts WHERE id = $1`;
    await DatabaseService.query(query, [id]);

    // Delete file if exists
    if (expense.receipt_file_url) {
      try {
        const filepath = path.join(process.cwd(), expense.receipt_file_url);
        await fs.unlink(filepath);
      } catch (error) {
        console.error('Error deleting file:', error);
        // Don't throw, file might not exist
      }
    }
  }
}

