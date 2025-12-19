import { DatabaseService } from './database.service';
import {
  OwnerAdvanceReceipt,
  OwnerAdvanceReceiptWithDetails,
  OwnerAdvanceWithDetails,
  OwnerAdvanceSettlementWithDetails,
} from '../types';

export class AdvanceReceiptService {
  /**
   * Generate a unique receipt number
   */
  private static generateReceiptNumber(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `LOAN-${timestamp}-${random}`;
  }

  /**
   * Generate loan creation receipt
   */
  static async generateLoanCreationReceipt(
    advanceId: string
  ): Promise<OwnerAdvanceReceiptWithDetails> {
    // Get advance details
    const { AdvanceService } = await import('./advance.service');
    const advance = await AdvanceService.getAdvanceById(advanceId);

    // Generate receipt number
    const receiptNumber = this.generateReceiptNumber();

    // Prepare receipt data
    const receiptData = {
      receipt_type: 'loan_creation',
      advance: {
        id: advance.id,
        transaction_type: advance.transaction_type,
        amount: parseFloat(advance.amount.toString()),
        auto_deduct: advance.auto_deduct,
        transaction_date: advance.transaction_date,
        notes: advance.notes,
        notes_ar: advance.notes_ar,
      },
      owner: advance.owner,
      admin: advance.admin,
      building: advance.building,
    };

    // Insert receipt record
    const insertQuery = `
      INSERT INTO owner_advance_receipts (
        advance_id, receipt_type, receipt_number, owner_id, admin_id,
        amount, remaining_balance, building_id, receipt_data
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const result = await DatabaseService.query<OwnerAdvanceReceipt>(insertQuery, [
      advance.id,
      'loan_creation',
      receiptNumber,
      advance.owner_id,
      advance.admin_id,
      advance.amount,
      advance.remaining_balance, // Same as amount for new loans
      advance.building_id || null,
      JSON.stringify(receiptData),
    ]);

    const receipt = result.rows[0];

    return this.getReceiptById(receipt.id);
  }

  /**
   * Generate deduction receipt
   */
  static async generateDeductionReceipt(
    settlementId: string
  ): Promise<OwnerAdvanceReceiptWithDetails> {
    // Get settlement details
    const { AdvanceService } = await import('./advance.service');
    const settlement = await AdvanceService.getSettlementById(settlementId);

    if (!settlement.advance) {
      throw new Error('Advance details not found for settlement');
    }

    // Get full advance details
    const advance = await AdvanceService.getAdvanceById(settlement.advance.id);

    // Generate receipt number
    const receiptNumber = this.generateReceiptNumber();

    // Calculate remaining balance after this deduction
    const remainingBalance = parseFloat(advance.remaining_balance.toString());

    // Prepare receipt data
    const receiptData = {
      receipt_type: 'deduction',
      settlement: {
        id: settlement.id,
        settled_amount: parseFloat(settlement.settled_amount.toString()),
        settlement_type: settlement.settlement_type,
        settled_date: settlement.settled_date,
        notes: settlement.notes,
        notes_ar: settlement.notes_ar,
      },
      advance: {
        id: advance.id,
        transaction_type: advance.transaction_type,
        original_amount: parseFloat(advance.amount.toString()),
      },
      owner: advance.owner,
      admin: settlement.settled_by_admin || advance.admin,
      building: advance.building,
      payment_transaction: settlement.payment_transaction,
    };

    // Insert receipt record
    const insertQuery = `
      INSERT INTO owner_advance_receipts (
        advance_id, settlement_id, receipt_type, receipt_number, owner_id, admin_id,
        amount, remaining_balance, building_id, settlement_type, receipt_data
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;

    const result = await DatabaseService.query<OwnerAdvanceReceipt>(insertQuery, [
      advance.id,
      settlement.id,
      'deduction',
      receiptNumber,
      advance.owner_id,
      settlement.settled_by_admin_id || advance.admin_id,
      settlement.settled_amount,
      remainingBalance,
      advance.building_id || null,
      settlement.settlement_type,
      JSON.stringify(receiptData),
    ]);

    const receipt = result.rows[0];

    return this.getReceiptById(receipt.id);
  }

  /**
   * Get receipt by ID with full details
   */
  static async getReceiptById(id: string): Promise<OwnerAdvanceReceiptWithDetails> {
    const query = `
      SELECT 
        oar.*,
        json_build_object('id', o.id, 'name', o.name) as owner,
        json_build_object('id', a.id, 'name', a.name) as admin,
        json_build_object('id', b.id, 'name_ar', b.name_ar) as building
      FROM owner_advance_receipts oar
      INNER JOIN users o ON o.id = oar.owner_id
      INNER JOIN users a ON a.id = oar.admin_id
      LEFT JOIN buildings b ON b.id = oar.building_id
      WHERE oar.id = $1
    `;

    const result = await DatabaseService.query(query, [id]);

    if (result.rows.length === 0) {
      throw new Error('Receipt not found');
    }

    const receipt = result.rows[0];

    // Parse receipt_data if it's a string
    if (typeof receipt.receipt_data === 'string') {
      receipt.receipt_data = JSON.parse(receipt.receipt_data);
    }

    return receipt;
  }

  /**
   * Get all receipts for an advance
   */
  static async getReceiptsByAdvance(advanceId: string): Promise<OwnerAdvanceReceiptWithDetails[]> {
    const query = `
      SELECT 
        oar.*,
        json_build_object('id', o.id, 'name', o.name) as owner,
        json_build_object('id', a.id, 'name', a.name) as admin,
        json_build_object('id', b.id, 'name_ar', b.name_ar) as building
      FROM owner_advance_receipts oar
      INNER JOIN users o ON o.id = oar.owner_id
      INNER JOIN users a ON a.id = oar.admin_id
      LEFT JOIN buildings b ON b.id = oar.building_id
      WHERE oar.advance_id = $1
      ORDER BY oar.issued_date DESC
    `;

    const result = await DatabaseService.query(query, [advanceId]);

    return result.rows.map((receipt) => {
      if (typeof receipt.receipt_data === 'string') {
        receipt.receipt_data = JSON.parse(receipt.receipt_data);
      }
      return receipt;
    });
  }

  /**
   * Get all receipts for an owner
   */
  static async getReceiptsByOwner(ownerId: string): Promise<OwnerAdvanceReceiptWithDetails[]> {
    const query = `
      SELECT 
        oar.*,
        json_build_object('id', o.id, 'name', o.name) as owner,
        json_build_object('id', a.id, 'name', a.name) as admin,
        json_build_object('id', b.id, 'name_ar', b.name_ar) as building
      FROM owner_advance_receipts oar
      INNER JOIN users o ON o.id = oar.owner_id
      INNER JOIN users a ON a.id = oar.admin_id
      LEFT JOIN buildings b ON b.id = oar.building_id
      WHERE oar.owner_id = $1
      ORDER BY oar.issued_date DESC
    `;

    const result = await DatabaseService.query(query, [ownerId]);

    return result.rows.map((receipt) => {
      if (typeof receipt.receipt_data === 'string') {
        receipt.receipt_data = JSON.parse(receipt.receipt_data);
      }
      return receipt;
    });
  }

  /**
   * Get all receipts created by an admin
   */
  static async getReceiptsByAdmin(adminId: string): Promise<OwnerAdvanceReceiptWithDetails[]> {
    const query = `
      SELECT 
        oar.*,
        json_build_object('id', o.id, 'name', o.name) as owner,
        json_build_object('id', a.id, 'name', a.name) as admin,
        json_build_object('id', b.id, 'name_ar', b.name_ar) as building
      FROM owner_advance_receipts oar
      INNER JOIN users o ON o.id = oar.owner_id
      INNER JOIN users a ON a.id = oar.admin_id
      LEFT JOIN buildings b ON b.id = oar.building_id
      WHERE oar.admin_id = $1
      ORDER BY oar.issued_date DESC
    `;

    const result = await DatabaseService.query(query, [adminId]);

    return result.rows.map((receipt) => {
      if (typeof receipt.receipt_data === 'string') {
        receipt.receipt_data = JSON.parse(receipt.receipt_data);
      }
      return receipt;
    });
  }
}







