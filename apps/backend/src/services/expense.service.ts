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
    receiptFile: any,
    description?: string,
    descriptionAr?: string,
    buildingId?: string
  ): Promise<ExpenseReceipt> {
    const receiptFileUrl = await this.saveReceiptFile(receiptFile);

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

    // Send FCM notification to admin users
    try {
      // Get collector name and building name for notification
      const collectorQuery = `SELECT name FROM users WHERE id = $1`;
      const collectorResult = await DatabaseService.query<{ name: string }>(collectorQuery, [collectorId]);
      const collectorName = collectorResult.rows[0]?.name || 'غير محدد';

      let buildingName = null;
      if (buildingId) {
        const buildingQuery = `SELECT name_ar FROM buildings WHERE id = $1`;
        const buildingResult = await DatabaseService.query<{ name_ar: string }>(buildingQuery, [buildingId]);
        buildingName = buildingResult.rows[0]?.name_ar || null;
      }

      // Format amount with Arabic number formatting
      const formattedAmount = amount.toLocaleString('ar-EG', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      });

      // Create Arabic notification text
      let bodyAr = `مصروف جديد بقيمة ${formattedAmount} دينار من المحصل ${collectorName}`;
      if (buildingName) {
        bodyAr = `مصروف جديد بقيمة ${formattedAmount} دينار من المحصل ${collectorName} - مبنى ${buildingName}`;
      }

      const title = 'مصروف جديد يحتاج موافقة';
      const body = bodyAr;
      const data = {
        type: 'expense_pending',
        expenseId: expense.id,
        collectorId: expense.collector_id,
        amount: amount.toString(),
        url: '/collectors',
      };

      // Exclude the collector from receiving notification if they are also an admin
      // Check if collector has admin role
      const collectorRoleQuery = `SELECT role FROM users WHERE id = $1`;
      const collectorRoleResult = await DatabaseService.query<{ role: string }>(collectorRoleQuery, [collectorId]);
      const collectorRole = collectorRoleResult.rows[0]?.role;
      
      // If collector is an admin, exclude them from the notification
      const excludeUserIds = collectorRole === 'admin' ? [collectorId] : undefined;
      
      await FCMService.sendNotificationToAdmins(title, body, data, excludeUserIds);
    } catch (error) {
      // Don't fail expense creation if notification fails
      console.error('Error sending FCM notification:', error);
    }

    return expense;
  }

  /**
   * Get expense receipts for a collector
   */
  static async getCollectorExpenses(collectorId: string): Promise<ExpenseReceipt[]> {
    const query = `
      SELECT *
      FROM expense_receipts
      WHERE collector_id = $1
      ORDER BY created_at DESC
    `;

    const result = await DatabaseService.query<ExpenseReceipt>(query, [collectorId]);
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

    return result.rows[0];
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

