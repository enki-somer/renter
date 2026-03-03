import { DatabaseService } from './database.service';
import { FCMService } from './fcm.service';
import { emitSocketEvent } from '../utils/socket';
import {
  OwnerAdvance,
  OwnerAdvanceWithDetails,
  OwnerAdvanceSettlement,
  OwnerAdvanceSettlementWithDetails,
  CreateAdvanceRequest,
  UpdateAdvanceRequest,
  SettleAdvanceRequest,
  AdvanceSummary,
} from '../types';
import * as fs from 'fs';
import * as path from 'path';

export class AdvanceService {
  // Upload directory for advance receipts
  private static UPLOAD_DIR = process.env.ADVANCE_RECEIPTS_UPLOAD_DIR || './uploads/advances';

  /**
   * Initialize upload directory
   */
  private static ensureUploadDir(): void {
    if (!fs.existsSync(this.UPLOAD_DIR)) {
      fs.mkdirSync(this.UPLOAD_DIR, { recursive: true });
    }
  }

  /**
   * Save receipt file and return URL
   */
  private static async saveReceiptFile(base64File: string, ownerId: string): Promise<string> {
    this.ensureUploadDir();

    // Extract file type and data from base64 string
    const matches = base64File.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      throw new Error('Invalid base64 file format');
    }

    const mimeType = matches[1];
    const base64Data = matches[2];
    const buffer = Buffer.from(base64Data, 'base64');

    // Determine file extension
    const extension = mimeType.split('/')[1] || 'jpg';
    const filename = `${ownerId}_${Date.now()}.${extension}`;
    const filepath = path.join(this.UPLOAD_DIR, filename);

    // Save file
    fs.writeFileSync(filepath, buffer);

    return `/uploads/advances/${filename}`;
  }

  /**
   * Create a new advance transaction.
   * If callerRole is 'collector', the advance is stored with status 'awaiting_approval'
   * and the receipt/owner notification are deferred until admin approves.
   */
  static async createAdvance(
    data: CreateAdvanceRequest,
    callerId: string,
    callerRole: 'admin' | 'collector' = 'admin'
  ): Promise<OwnerAdvanceWithDetails> {
    const {
      owner_id,
      building_id,
      transaction_type,
      amount,
      notes,
      notes_ar,
      receipt_file,
      auto_deduct = true,
    } = data;

    const isCollector = callerRole === 'collector';

    // Validate owner exists
    const ownerQuery = 'SELECT id, name FROM users WHERE id = $1 AND role = $2';
    const ownerResult = await DatabaseService.query(ownerQuery, [owner_id, 'owner']);
    
    if (ownerResult.rows.length === 0) {
      throw new Error('Owner not found');
    }

    // Validate building if provided
    if (building_id) {
      const buildingQuery = `
        SELECT b.id, b.name_ar 
        FROM buildings b
        INNER JOIN building_owners bo ON bo.building_id = b.id
        WHERE b.id = $1 AND bo.owner_id = $2
      `;
      const buildingResult = await DatabaseService.query(buildingQuery, [building_id, owner_id]);
      
      if (buildingResult.rows.length === 0) {
        throw new Error('Building not found or not owned by this owner');
      }
    }

    // Save receipt file if provided
    let receipt_url: string | undefined;
    if (receipt_file) {
      receipt_url = await this.saveReceiptFile(receipt_file, owner_id);
    }

    const status = isCollector ? 'awaiting_approval' : 'pending';
    const adminId = isCollector ? null : callerId;
    const collectorId = isCollector ? callerId : null;

    // Insert advance transaction
    const insertQuery = `
      INSERT INTO owner_advances (
        owner_id, building_id, admin_id, transaction_type, amount,
        remaining_balance, status, auto_deduct, notes, notes_ar, receipt_url,
        requested_by_collector_id
      )
      VALUES ($1, $2, $3, $4, $5, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;

    const result = await DatabaseService.query<OwnerAdvance>(insertQuery, [
      owner_id,
      building_id || null,
      adminId,
      transaction_type,
      amount,
      status,
      auto_deduct,
      notes || null,
      notes_ar || null,
      receipt_url || null,
      collectorId,
    ]);

    const advance = result.rows[0];

    if (isCollector) {
      // Notify all admins that a collector has submitted a loan request
      try {
        const formattedAmount = new Intl.NumberFormat('en-US', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(parseFloat(amount.toString()));

        const ownerName = ownerResult.rows[0]?.name || 'مالك';

        await FCMService.sendNotificationToRole('admin', {
          type: 'advance_approval_requested',
          title: 'Loan Request Pending Approval',
          title_ar: 'طلب سلفة بانتظار الموافقة',
          body: `Collector requested a loan of ${formattedAmount} IQD for ${ownerName}`,
          body_ar: `محصل طلب سلفة بقيمة ${formattedAmount} دينار للمالك ${ownerName}`,
          data: {
            advance_id: advance.id,
            owner_id,
            owner_name: ownerName,
            amount: amount.toString(),
            collector_id: callerId,
          },
        });
      } catch (error) {
        console.error('Error sending admin notification for loan request:', error);
      }

      // Emit socket event so admin dashboard updates in real-time
      try {
        emitSocketEvent('advance_approval_requested', {
          advance_id: advance.id,
          owner_id,
          amount: parseFloat(amount.toString()),
          requested_by_collector_id: callerId,
        });
      } catch (error) {
        console.error('Error emitting advance_approval_requested socket event:', error);
      }
    } else {
      // Admin-created: generate receipt and notify owner immediately
      try {
        const { AdvanceReceiptService } = await import('./advance-receipt.service');
        await AdvanceReceiptService.generateLoanCreationReceipt(advance.id);
      } catch (error) {
        console.error('Error generating loan creation receipt:', error);
      }

      try {
        const formattedAmount = new Intl.NumberFormat('en-US', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(parseFloat(amount.toString()));

        const isLoan = transaction_type === 'loan';
        const deductMethod = auto_deduct ? 'تلقائي' : 'يدوي';

        await FCMService.sendNotificationToUser(owner_id, {
          type: `advance_${transaction_type}`,
          title: isLoan ? 'Advance/Loan Recorded' : 'Debt Recorded',
          title_ar: isLoan ? 'تسجيل سلفة' : 'تسجيل دين',
          body: isLoan
            ? `You received an advance: ${formattedAmount} IQD`
            : `A debt was recorded: ${formattedAmount} IQD`,
          body_ar: isLoan
            ? `تم إيداع سلفة بقيمة ${formattedAmount} دينار، وسيتم الخصم بشكل ${deductMethod} من حصة الإيجارات`
            : `تم تسجيل دين عليك: ${formattedAmount} دينار`,
          data: {
            advance_id: advance.id,
            transaction_type,
            amount: amount.toString(),
            auto_deduct: auto_deduct.toString(),
          },
        });
      } catch (error) {
        console.error('Error sending advance notification:', error);
      }

      try {
        emitSocketEvent('advance_created', {
          owner_id,
          advance_id: advance.id,
          transaction_type,
          amount: parseFloat(amount.toString()),
          auto_deduct,
        });
      } catch (error) {
        console.error('Error emitting socket event:', error);
      }
    }

    return this.getAdvanceById(advance.id);
  }

  /**
   * Approve a collector-submitted loan request.
   * Transitions status from 'awaiting_approval' → 'pending',
   * generates the loan creation receipt, and notifies collector + owner.
   */
  static async approveAdvance(
    id: string,
    adminId: string,
    autoDeduct: boolean = true
  ): Promise<OwnerAdvanceWithDetails> {
    const advance = await this.getAdvanceById(id);

    if (advance.status !== 'awaiting_approval') {
      throw new Error('Advance is not pending approval');
    }

    const updateQuery = `
      UPDATE owner_advances
      SET status = 'pending',
          auto_deduct = $1,
          admin_id = $2,
          approved_by_admin_id = $2,
          approved_at = NOW()
      WHERE id = $3
    `;
    await DatabaseService.query(updateQuery, [autoDeduct, adminId, id]);

    // Generate loan creation receipt (same as admin-created)
    try {
      const { AdvanceReceiptService } = await import('./advance-receipt.service');
      await AdvanceReceiptService.generateLoanCreationReceipt(id);
    } catch (error) {
      console.error('Error generating loan creation receipt on approval:', error);
    }

    const approved = await this.getAdvanceById(id);
    const formattedAmount = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(parseFloat(advance.amount.toString()));

    const ownerName = approved.owner?.name || 'مالك';
    const deductMethod = autoDeduct ? 'تلقائي' : 'يدوي';

    // FCM to the collector who submitted the request
    if (advance.requested_by_collector_id) {
      try {
        await FCMService.sendNotificationToUser(advance.requested_by_collector_id, {
          type: 'advance_approved',
          title: 'Loan Request Approved',
          title_ar: 'تمت الموافقة على طلب السلفة',
          body: `Your loan request of ${formattedAmount} IQD for ${ownerName} was approved`,
          body_ar: `تمت الموافقة على طلب السلفة بقيمة ${formattedAmount} دينار للمالك ${ownerName}`,
          data: {
            advance_id: id,
            owner_id: advance.owner_id,
            amount: advance.amount.toString(),
          },
        });
      } catch (error) {
        console.error('Error sending approval notification to collector:', error);
      }
    }

    // FCM to the owner
    try {
      await FCMService.sendNotificationToUser(advance.owner_id, {
        type: 'advance_loan',
        title: 'Advance/Loan Recorded',
        title_ar: 'تسجيل سلفة',
        body: `You received an advance: ${formattedAmount} IQD`,
        body_ar: `تم إيداع سلفة بقيمة ${formattedAmount} دينار، وسيتم الخصم بشكل ${deductMethod} من حصة الإيجارات`,
        data: {
          advance_id: id,
          amount: advance.amount.toString(),
          auto_deduct: autoDeduct.toString(),
        },
      });
    } catch (error) {
      console.error('Error sending approval notification to owner:', error);
    }

    // Socket event so admin dashboard and owner page update
    try {
      emitSocketEvent('advance_approved', {
        advance_id: id,
        owner_id: advance.owner_id,
        requested_by_collector_id: advance.requested_by_collector_id,
        amount: parseFloat(advance.amount.toString()),
        auto_deduct: autoDeduct,
      });
    } catch (error) {
      console.error('Error emitting advance_approved socket event:', error);
    }

    return approved;
  }

  /**
   * Reject a collector-submitted loan request.
   * Transitions status to 'rejected' and notifies the collector.
   */
  static async rejectAdvance(
    id: string,
    adminId: string,
    reason?: string
  ): Promise<OwnerAdvanceWithDetails> {
    const advance = await this.getAdvanceById(id);

    if (advance.status !== 'awaiting_approval') {
      throw new Error('Advance is not pending approval');
    }

    const updateQuery = `
      UPDATE owner_advances
      SET status = 'rejected',
          approved_by_admin_id = $1,
          rejection_reason = $2,
          rejected_at = NOW()
      WHERE id = $3
    `;
    await DatabaseService.query(updateQuery, [adminId, reason || null, id]);

    const formattedAmount = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(parseFloat(advance.amount.toString()));

    const ownerName = advance.owner?.name || 'مالك';

    // FCM to the collector who submitted the request
    if (advance.requested_by_collector_id) {
      try {
        await FCMService.sendNotificationToUser(advance.requested_by_collector_id, {
          type: 'advance_rejected',
          title: 'Loan Request Rejected',
          title_ar: 'تم رفض طلب السلفة',
          body: `Your loan request of ${formattedAmount} IQD for ${ownerName} was rejected${reason ? `: ${reason}` : ''}`,
          body_ar: `تم رفض طلب السلفة بقيمة ${formattedAmount} دينار للمالك ${ownerName}${reason ? `\nالسبب: ${reason}` : ''}`,
          data: {
            advance_id: id,
            owner_id: advance.owner_id,
            amount: advance.amount.toString(),
            rejection_reason: reason || '',
          },
        });
      } catch (error) {
        console.error('Error sending rejection notification to collector:', error);
      }
    }

    // Socket event
    try {
      emitSocketEvent('advance_rejected', {
        advance_id: id,
        owner_id: advance.owner_id,
        requested_by_collector_id: advance.requested_by_collector_id,
        rejection_reason: reason,
      });
    } catch (error) {
      console.error('Error emitting advance_rejected socket event:', error);
    }

    return this.getAdvanceById(id);
  }

  /**
   * Get all advances submitted by a specific collector (admin view)
   */
  static async getCollectorAdvances(collectorId: string): Promise<OwnerAdvanceWithDetails[]> {
    const query = `
      SELECT
        oa.*,
        json_build_object('id', o.id, 'name', o.name) as owner,
        json_build_object('id', b.id, 'name_ar', b.name_ar) as building,
        CASE WHEN a.id IS NOT NULL THEN json_build_object('id', a.id, 'name', a.name) ELSE NULL END as admin,
        json_build_object('id', c.id, 'name', c.name) as requested_by_collector,
        COALESCE(
          (SELECT SUM(settled_amount) FROM owner_advance_settlements WHERE advance_id = oa.id),
          0
        ) as total_settled_amount
      FROM owner_advances oa
      INNER JOIN users o ON o.id = oa.owner_id
      LEFT JOIN buildings b ON b.id = oa.building_id
      LEFT JOIN users a ON a.id = oa.admin_id
      INNER JOIN users c ON c.id = oa.requested_by_collector_id
      WHERE oa.requested_by_collector_id = $1
      ORDER BY oa.created_at DESC
    `;
    const result = await DatabaseService.query(query, [collectorId]);
    return result.rows;
  }

  /**
   * Get advances created by the currently authenticated collector (self-service)
   */
  static async getMyCreatedAdvances(collectorId: string): Promise<OwnerAdvanceWithDetails[]> {
    return this.getCollectorAdvances(collectorId);
  }

  /**
   * Get advance by ID with details
   */
  static async getAdvanceById(id: string): Promise<OwnerAdvanceWithDetails> {
    const query = `
      SELECT
        oa.*,
        json_build_object('id', o.id, 'name', o.name) as owner,
        json_build_object('id', b.id, 'name_ar', b.name_ar) as building,
        CASE WHEN a.id IS NOT NULL THEN json_build_object('id', a.id, 'name', a.name) ELSE NULL END as admin,
        CASE WHEN c.id IS NOT NULL THEN json_build_object('id', c.id, 'name', c.name) ELSE NULL END as requested_by_collector,
        COALESCE(
          (SELECT SUM(settled_amount) FROM owner_advance_settlements WHERE advance_id = oa.id),
          0
        ) as total_settled_amount
      FROM owner_advances oa
      INNER JOIN users o ON o.id = oa.owner_id
      LEFT JOIN buildings b ON b.id = oa.building_id
      LEFT JOIN users a ON a.id = oa.admin_id
      LEFT JOIN users c ON c.id = oa.requested_by_collector_id
      WHERE oa.id = $1
    `;

    const result = await DatabaseService.query(query, [id]);

    if (result.rows.length === 0) {
      throw new Error('Advance not found');
    }

    return result.rows[0];
  }

  /**
   * Get all advances with optional filters
   */
  static async getAdvances(filters?: {
    owner_id?: string;
    building_id?: string;
    status?: string;
    transaction_type?: string;
    from_date?: string;
    to_date?: string;
    exclude_statuses?: string[];
  }): Promise<OwnerAdvanceWithDetails[]> {
    let whereConditions: string[] = [];
    let params: any[] = [];
    let paramCount = 1;

    if (filters?.owner_id) {
      whereConditions.push(`oa.owner_id = $${paramCount++}`);
      params.push(filters.owner_id);
    }

    if (filters?.building_id) {
      whereConditions.push(`oa.building_id = $${paramCount++}`);
      params.push(filters.building_id);
    }

    if (filters?.status) {
      whereConditions.push(`oa.status = $${paramCount++}`);
      params.push(filters.status);
    }

    if (filters?.transaction_type) {
      whereConditions.push(`oa.transaction_type = $${paramCount++}`);
      params.push(filters.transaction_type);
    }

    if (filters?.from_date) {
      whereConditions.push(`oa.transaction_date >= $${paramCount++}`);
      params.push(filters.from_date);
    }

    if (filters?.to_date) {
      whereConditions.push(`oa.transaction_date <= $${paramCount++}`);
      params.push(filters.to_date);
    }

    if (filters?.exclude_statuses && filters.exclude_statuses.length > 0) {
      const placeholders = filters.exclude_statuses.map(() => `$${paramCount++}`).join(', ');
      whereConditions.push(`oa.status NOT IN (${placeholders})`);
      params.push(...filters.exclude_statuses);
    }

    const whereClause = whereConditions.length > 0
      ? `WHERE ${whereConditions.join(' AND ')}`
      : '';

    const query = `
      SELECT
        oa.*,
        json_build_object('id', o.id, 'name', o.name) as owner,
        json_build_object('id', b.id, 'name_ar', b.name_ar) as building,
        CASE WHEN a.id IS NOT NULL THEN json_build_object('id', a.id, 'name', a.name) ELSE NULL END as admin,
        CASE WHEN c.id IS NOT NULL THEN json_build_object('id', c.id, 'name', c.name) ELSE NULL END as requested_by_collector,
        COALESCE(
          (SELECT SUM(settled_amount) FROM owner_advance_settlements WHERE advance_id = oa.id),
          0
        ) as total_settled_amount
      FROM owner_advances oa
      INNER JOIN users o ON o.id = oa.owner_id
      LEFT JOIN buildings b ON b.id = oa.building_id
      LEFT JOIN users a ON a.id = oa.admin_id
      LEFT JOIN users c ON c.id = oa.requested_by_collector_id
      ${whereClause}
      ORDER BY oa.transaction_date DESC
    `;

    const result = await DatabaseService.query(query, params);
    return result.rows;
  }

  /**
   * Get advances for a specific owner — excludes awaiting_approval and rejected
   * so the owner page never shows unapproved collector-submitted loans.
   */
  static async getOwnerAdvances(ownerId: string): Promise<OwnerAdvanceWithDetails[]> {
    return this.getAdvances({
      owner_id: ownerId,
      exclude_statuses: ['awaiting_approval', 'rejected'],
    });
  }

  /**
   * Get pending advances for owner (auto_deduct enabled).
   * Only includes active advances — awaiting_approval/rejected are excluded.
   */
  static async getPendingAdvancesForOwner(ownerId: string): Promise<OwnerAdvanceWithDetails[]> {
    const query = `
      SELECT
        oa.*,
        json_build_object('id', o.id, 'name', o.name) as owner,
        json_build_object('id', b.id, 'name_ar', b.name_ar) as building,
        CASE WHEN a.id IS NOT NULL THEN json_build_object('id', a.id, 'name', a.name) ELSE NULL END as admin,
        COALESCE(
          (SELECT SUM(settled_amount) FROM owner_advance_settlements WHERE advance_id = oa.id),
          0
        ) as total_settled_amount
      FROM owner_advances oa
      INNER JOIN users o ON o.id = oa.owner_id
      LEFT JOIN buildings b ON b.id = oa.building_id
      LEFT JOIN users a ON a.id = oa.admin_id
      WHERE oa.owner_id = $1
        AND oa.status IN ('pending', 'partially_settled')
        AND oa.auto_deduct = true
        AND oa.remaining_balance > 0
      ORDER BY oa.transaction_date ASC
    `;

    const result = await DatabaseService.query(query, [ownerId]);
    return result.rows;
  }

  /**
   * Update advance
   */
  static async updateAdvance(
    id: string,
    data: UpdateAdvanceRequest
  ): Promise<OwnerAdvanceWithDetails> {
    const { notes, notes_ar, auto_deduct } = data;

    const updates: string[] = [];
    const params: any[] = [];
    let paramCount = 1;

    if (notes !== undefined) {
      updates.push(`notes = $${paramCount++}`);
      params.push(notes);
    }

    if (notes_ar !== undefined) {
      updates.push(`notes_ar = $${paramCount++}`);
      params.push(notes_ar);
    }

    if (auto_deduct !== undefined) {
      updates.push(`auto_deduct = $${paramCount++}`);
      params.push(auto_deduct);
    }

    if (updates.length === 0) {
      throw new Error('No fields to update');
    }

    params.push(id);

    const query = `
      UPDATE owner_advances
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    await DatabaseService.query(query, params);

    return this.getAdvanceById(id);
  }

  /**
   * Settle an advance (partial or full)
   */
  static async settleAdvance(
    advanceId: string,
    data: SettleAdvanceRequest,
    adminId: string,
    paymentTransactionId?: string
  ): Promise<OwnerAdvanceSettlementWithDetails> {
    const { amount, settlement_type = 'manual', notes, notes_ar } = data;

    // Get advance details
    const advance = await this.getAdvanceById(advanceId);

    if (advance.status === 'fully_settled') {
      throw new Error('Advance is already fully settled');
    }

    if (amount <= 0) {
      throw new Error('Settlement amount must be greater than 0');
    }

    if (amount > advance.remaining_balance) {
      throw new Error('Settlement amount exceeds remaining balance');
    }

    const client = await DatabaseService.getClient();

    try {
      await client.query('BEGIN');

      // Insert settlement record
      const settlementQuery = `
        INSERT INTO owner_advance_settlements (
          advance_id, payment_transaction_id, settled_amount, 
          settlement_type, settled_by_admin_id, notes, notes_ar
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `;

      const settlementResult = await client.query<OwnerAdvanceSettlement>(settlementQuery, [
        advanceId,
        paymentTransactionId || null,
        amount,
        settlement_type,
        adminId,
        notes || null,
        notes_ar || null,
      ]);

      const settlement = settlementResult.rows[0];

      // Update advance remaining balance and status
      const newBalance = parseFloat(advance.remaining_balance.toString()) - amount;
      const newStatus = newBalance === 0 ? 'fully_settled' : 'partially_settled';

      const updateQuery = `
        UPDATE owner_advances
        SET remaining_balance = $1, status = $2
        WHERE id = $3
      `;

      await client.query(updateQuery, [newBalance, newStatus, advanceId]);

      await client.query('COMMIT');

      // Generate deduction receipt
      try {
        const { AdvanceReceiptService } = await import('./advance-receipt.service');
        await AdvanceReceiptService.generateDeductionReceipt(settlement.id);
      } catch (error) {
        console.error('Error generating deduction receipt:', error);
        // Don't fail the settlement if receipt generation fails
      }

      // Determine if fully settled
      const isFullySettled = newStatus === 'fully_settled';

      // Send notification to owner
      try {
        const formattedAmount = new Intl.NumberFormat('en-US', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(parseFloat(amount.toString()));

        const settlementMethodText = settlement_type === 'auto' 
          ? 'تلقائي من الإيجار المحصل الأخير' 
          : 'يدوي';
        
        const formattedBalance = newBalance > 0 
          ? new Intl.NumberFormat('en-US', {
              minimumFractionDigits: 0,
              maximumFractionDigits: 0,
            }).format(newBalance)
          : '0';
        
        let bodyAr = '';
        if (isFullySettled) {
          bodyAr = `تم تسوية السلفة بالكامل بقيمة ${formattedAmount} دينار`;
        } else {
          bodyAr = `تم تسوية جزء من سلفتك بشكل ${settlementMethodText} بقيمة ${formattedAmount} دينار وأصبح المبلغ المتبقي للسداد ${formattedBalance} دينار`;
        }

        await FCMService.sendNotificationToUser(advance.owner_id, {
          type: 'advance_settled',
          title: isFullySettled ? 'Advance Fully Settled' : 'Advance Partially Settled',
          title_ar: isFullySettled ? 'تم تسوية السلفة بالكامل' : 'تم تسوية جزء من السلفة',
          body: `Settlement: ${formattedAmount} IQD`,
          body_ar: bodyAr,
          data: {
            advance_id: advanceId,
            settlement_id: settlement.id,
            settled_amount: amount.toString(),
            remaining_balance: newBalance.toString(),
            settlement_type,
            is_fully_settled: isFullySettled,
          },
        });
      } catch (error) {
        console.error('Error sending settlement notification:', error);
      }

      // Send notification to admin about the deduction
      try {
        const formattedAmount = new Intl.NumberFormat('en-US', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(parseFloat(amount.toString()));

        const ownerName = advance.owner?.name || 'مالك غير محدد';
        const buildingName = advance.building?.name_ar || '';
        const settlementTypeText = settlement_type === 'auto' ? 'تلقائي' : 'يدوي';
        const settlementTypeTextEn = settlement_type === 'auto' ? 'Auto' : 'Manual';

        await FCMService.sendNotificationToRole('admin', {
          type: 'advance_settled',
          title: isFullySettled 
            ? `Advance Fully Settled - ${settlementTypeTextEn}` 
            : `Advance Partially Settled - ${settlementTypeTextEn}`,
          title_ar: isFullySettled 
            ? `تم تسوية سلفة كاملة (${settlementTypeText})` 
            : `تم تسوية جزء من سلفة (${settlementTypeText})`,
          body: `${ownerName}${buildingName ? ` - ${buildingName}` : ''}: ${formattedAmount} IQD`,
          body_ar: `تم خصم ${formattedAmount} دينار من سلفة ${ownerName}${buildingName ? ` - ${buildingName}` : ''} (${settlementTypeText})`,
          data: {
            advance_id: advanceId,
            settlement_id: settlement.id,
            owner_id: advance.owner_id,
            owner_name: ownerName,
            building_id: advance.building_id || '',
            building_name: buildingName,
            settled_amount: amount.toString(),
            remaining_balance: newBalance.toString(),
            settlement_type,
            is_fully_settled: isFullySettled,
          },
        });
      } catch (error) {
        console.error('Error sending admin notification for advance settlement:', error);
      }

      // Emit socket event for real-time dashboard updates
      try {
        emitSocketEvent('advance_settled', {
          owner_id: advance.owner_id,
          advance_id: advanceId,
          settlement_id: settlement.id,
          settled_amount: parseFloat(amount.toString()),
          remaining_balance: newBalance,
          settlement_type,
          is_fully_settled: isFullySettled,
        });
      } catch (error) {
        console.error('Error emitting socket event:', error);
      }

      return this.getSettlementById(settlement.id);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Auto-settle advances from rent collection
   * Called when rent is collected for an owner
   */
  static async autoSettleFromCollection(
    ownerId: string,
    availableAmount: number,
    paymentTransactionId: string,
    adminId: string
  ): Promise<{
    settlements: OwnerAdvanceSettlement[];
    total_deducted: number;
    remaining_amount: number;
  }> {
    console.log('🔄 [autoSettleFromCollection] Starting for owner:', ownerId, 'Available:', availableAmount);
    
    // Get pending advances with auto_deduct enabled (ordered by date, oldest first)
    const pendingAdvances = await this.getPendingAdvancesForOwner(ownerId);

    if (pendingAdvances.length === 0 || availableAmount <= 0) {
      console.log('⚠️ [autoSettleFromCollection] No pending advances or no available amount');
      return {
        settlements: [],
        total_deducted: 0,
        remaining_amount: availableAmount,
      };
    }

    const settlements: OwnerAdvanceSettlement[] = [];
    let remainingAmount = availableAmount;

    for (const advance of pendingAdvances) {
      if (remainingAmount <= 0) break;

      const settleAmount = Math.min(
        remainingAmount,
        parseFloat(advance.remaining_balance.toString())
      );

      console.log('💰 [autoSettleFromCollection] Settling advance:', advance.id, 'Amount:', settleAmount);

      // Settle this advance
      const settlement = await this.settleAdvance(
        advance.id,
        {
          amount: settleAmount,
          settlement_type: 'auto',
          notes: 'Auto-deducted from rent collection',
          notes_ar: 'خصم تلقائي من مجموع الإيجار',
        },
        adminId,
        paymentTransactionId
      );

      settlements.push(settlement);
      remainingAmount -= settleAmount;
    }

    const totalDeducted = availableAmount - remainingAmount;

    console.log('✅ [autoSettleFromCollection] Completed. Total deducted:', totalDeducted, 'Remaining:', remainingAmount);

    // Emit consolidated socket event for all settlements
    if (totalDeducted > 0) {
      try {
        emitSocketEvent('advance_auto_settled', {
          owner_id: ownerId,
          payment_transaction_id: paymentTransactionId,
          total_deducted: totalDeducted,
          settlements_count: settlements.length,
          remaining_amount: remainingAmount,
        });
        console.log('📡 [autoSettleFromCollection] Socket event emitted for owner:', ownerId);
      } catch (error) {
        console.error('❌ Error emitting auto-settle socket event:', error);
      }
    }

    return {
      settlements,
      total_deducted: totalDeducted,
      remaining_amount: remainingAmount,
    };
  }

  /**
   * Get settlement by ID with details
   */
  static async getSettlementById(id: string): Promise<OwnerAdvanceSettlementWithDetails> {
    const query = `
      SELECT 
        oas.*,
        json_build_object(
          'id', oa.id, 
          'transaction_type', oa.transaction_type,
          'amount', oa.amount,
          'remaining_balance', oa.remaining_balance
        ) as advance,
        json_build_object(
          'id', pt.id,
          'amount', pt.amount,
          'transaction_date', pt.transaction_date
        ) as payment_transaction,
        json_build_object('id', a.id, 'name', a.name) as settled_by_admin
      FROM owner_advance_settlements oas
      INNER JOIN owner_advances oa ON oa.id = oas.advance_id
      LEFT JOIN payment_transactions pt ON pt.id = oas.payment_transaction_id
      LEFT JOIN users a ON a.id = oas.settled_by_admin_id
      WHERE oas.id = $1
    `;

    const result = await DatabaseService.query(query, [id]);

    if (result.rows.length === 0) {
      throw new Error('Settlement not found');
    }

    return result.rows[0];
  }

  /**
   * Get settlement history for an advance
   */
  static async getSettlementHistory(advanceId: string): Promise<OwnerAdvanceSettlementWithDetails[]> {
    const query = `
      SELECT 
        oas.*,
        json_build_object('id', pt.id, 'amount', pt.amount, 'transaction_date', pt.transaction_date) as payment_transaction,
        json_build_object('id', a.id, 'name', a.name) as settled_by_admin
      FROM owner_advance_settlements oas
      LEFT JOIN payment_transactions pt ON pt.id = oas.payment_transaction_id
      LEFT JOIN users a ON a.id = oas.settled_by_admin_id
      WHERE oas.advance_id = $1
      ORDER BY oas.settled_date DESC
    `;

    const result = await DatabaseService.query(query, [advanceId]);
    return result.rows;
  }

  /**
   * Delete an advance (admin only, only if not settled)
   */
  static async deleteAdvance(id: string): Promise<void> {
    const advance = await this.getAdvanceById(id);

    if (!['pending', 'awaiting_approval', 'rejected'].includes(advance.status)) {
      throw new Error('Cannot delete an advance that has been partially or fully settled');
    }

    // Delete receipt file if exists
    if (advance.receipt_url) {
      const filepath = path.join(process.cwd(), advance.receipt_url);
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
      }
    }

    const query = 'DELETE FROM owner_advances WHERE id = $1';
    await DatabaseService.query(query, [id]);
  }

  /**
   * Get advances summary
   */
  static async getAdvancesSummary(filters?: { owner_id?: string }): Promise<AdvanceSummary> {
    let whereClause = '';
    let params: any[] = [];

    if (filters?.owner_id) {
      whereClause = 'WHERE owner_id = $1';
      params.push(filters.owner_id);
    }

    const query = `
      SELECT
        COALESCE(SUM(CASE WHEN transaction_type = 'loan' AND status IN ('pending', 'partially_settled') THEN remaining_balance ELSE 0 END), 0) as total_pending_loans,
        COALESCE(SUM(CASE WHEN transaction_type = 'debt' AND status IN ('pending', 'partially_settled') THEN remaining_balance ELSE 0 END), 0) as total_pending_debts,
        COALESCE(SUM(CASE WHEN transaction_type = 'loan' AND status = 'fully_settled' THEN amount ELSE 0 END), 0) as total_settled_loans,
        COALESCE(SUM(CASE WHEN transaction_type = 'debt' AND status = 'fully_settled' THEN amount ELSE 0 END), 0) as total_settled_debts,
        COUNT(CASE WHEN status IN ('pending', 'partially_settled') THEN 1 END) as pending_advances_count,
        COUNT(CASE WHEN status = 'fully_settled' THEN 1 END) as settled_advances_count
      FROM owner_advances
      ${whereClause}
    `;

    const result = await DatabaseService.query<AdvanceSummary>(query, params);
    return result.rows[0];
  }
}

