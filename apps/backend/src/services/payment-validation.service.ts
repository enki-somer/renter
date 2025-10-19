import { DatabaseService } from '../services/database.service';

export interface ValidationIssue {
  type: 'status_inconsistency' | 'precision_issue' | 'carryover_logic_issue' | 'data_integrity_issue';
  paymentId: string;
  description: string;
  severity: 'error' | 'warning';
}

export class PaymentValidationService {
  /**
   * Check for data integrity issues in payments
   */
  static async validatePaymentData(): Promise<ValidationIssue[]> {
    const issues: ValidationIssue[] = [];

    try {
      // Check for status inconsistencies
      const statusIssues = await this.checkStatusConsistency();
      issues.push(...statusIssues);

      // Check for precision issues
      const precisionIssues = await this.checkPrecisionIssues();
      issues.push(...precisionIssues);

      // Check for carryover logic issues
      const carryoverIssues = await this.checkCarryoverLogic();
      issues.push(...carryoverIssues);

      // Check for data integrity issues
      const integrityIssues = await this.checkDataIntegrity();
      issues.push(...integrityIssues);

    } catch (error) {
      console.error('Error validating payment data:', error);
      issues.push({
        type: 'data_integrity_issue',
        paymentId: 'system',
        description: `Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        severity: 'error'
      });
    }

    return issues;
  }

  /**
   * Check for payment status inconsistencies
   */
  private static async checkStatusConsistency(): Promise<ValidationIssue[]> {
    const issues: ValidationIssue[] = [];

    const query = `
      SELECT id, status, balance, paid_amount, total_amount
      FROM payments
      WHERE (
        (status = 'paid' AND balance > 0.01) OR
        (status = 'paid' AND paid_amount = 0) OR
        (status IN ('pending', 'overdue') AND balance = 0 AND paid_amount > 0)
      )
    `;

    const result = await DatabaseService.query(query);
    
    for (const payment of result.rows) {
      issues.push({
        type: 'status_inconsistency',
        paymentId: payment.id,
        description: `Status: ${payment.status}, Balance: ${payment.balance}, Paid: ${payment.paid_amount}, Total: ${payment.total_amount}`,
        severity: 'error'
      });
    }

    return issues;
  }

  /**
   * Check for precision issues in monetary values
   */
  private static async checkPrecisionIssues(): Promise<ValidationIssue[]> {
    const issues: ValidationIssue[] = [];

    const query = `
      SELECT id, amount, carryover_amount, paid_amount, penalty_amount
      FROM payments
      WHERE (
        amount != ROUND(amount, 2) OR
        carryover_amount != ROUND(carryover_amount, 2) OR
        paid_amount != ROUND(paid_amount, 2) OR
        penalty_amount != ROUND(penalty_amount, 2)
      )
    `;

    const result = await DatabaseService.query(query);
    
    for (const payment of result.rows) {
      issues.push({
        type: 'precision_issue',
        paymentId: payment.id,
        description: `Precision issues - Amount: ${payment.amount}, Carryover: ${payment.carryover_amount}, Paid: ${payment.paid_amount}, Penalty: ${payment.penalty_amount}`,
        severity: 'warning'
      });
    }

    return issues;
  }

  /**
   * Check for carryover logic issues
   */
  private static async checkCarryoverLogic(): Promise<ValidationIssue[]> {
    const issues: ValidationIssue[] = [];

    const query = `
      SELECT id, carryover_amount, carryover_from_payment_id
      FROM payments
      WHERE (
        (carryover_amount > 0 AND carryover_from_payment_id IS NULL) OR
        (carryover_amount = 0 AND carryover_from_payment_id IS NOT NULL) OR
        (carryover_from_payment_id = id)
      )
    `;

    const result = await DatabaseService.query(query);
    
    for (const payment of result.rows) {
      issues.push({
        type: 'carryover_logic_issue',
        paymentId: payment.id,
        description: `Carryover: ${payment.carryover_amount}, Source: ${payment.carryover_from_payment_id || 'NULL'}`,
        severity: 'error'
      });
    }

    return issues;
  }

  /**
   * Check for general data integrity issues
   */
  private static async checkDataIntegrity(): Promise<ValidationIssue[]> {
    const issues: ValidationIssue[] = [];

    // Check for negative amounts
    const negativeQuery = `
      SELECT id, amount, carryover_amount, paid_amount, penalty_amount
      FROM payments
      WHERE (
        amount < 0 OR
        carryover_amount < 0 OR
        paid_amount < 0 OR
        penalty_amount < 0
      )
    `;

    const negativeResult = await DatabaseService.query(negativeQuery);
    
    for (const payment of negativeResult.rows) {
      issues.push({
        type: 'data_integrity_issue',
        paymentId: payment.id,
        description: `Negative amounts - Amount: ${payment.amount}, Carryover: ${payment.carryover_amount}, Paid: ${payment.paid_amount}, Penalty: ${payment.penalty_amount}`,
        severity: 'error'
      });
    }

    // Check for paid amount exceeding total
    const excessQuery = `
      SELECT id, paid_amount, total_amount
      FROM payments
      WHERE paid_amount > total_amount
    `;

    const excessResult = await DatabaseService.query(excessQuery);
    
    for (const payment of excessResult.rows) {
      issues.push({
        type: 'data_integrity_issue',
        paymentId: payment.id,
        description: `Paid amount (${payment.paid_amount}) exceeds total amount (${payment.total_amount})`,
        severity: 'error'
      });
    }

    return issues;
  }

  /**
   * Fix common data integrity issues
   */
  static async fixCommonIssues(): Promise<{ fixed: number; errors: string[] }> {
    let fixed = 0;
    const errors: string[] = [];

    try {
      // Fix precision issues
      const precisionFixQuery = `
        UPDATE payments 
        SET 
          amount = ROUND(amount, 2),
          carryover_amount = ROUND(carryover_amount, 2),
          paid_amount = ROUND(paid_amount, 2),
          penalty_amount = ROUND(penalty_amount, 2),
          updated_at = CURRENT_TIMESTAMP
        WHERE (
          amount != ROUND(amount, 2) OR
          carryover_amount != ROUND(carryover_amount, 2) OR
          paid_amount != ROUND(paid_amount, 2) OR
          penalty_amount != ROUND(penalty_amount, 2)
        )
      `;

      const precisionResult = await DatabaseService.query(precisionFixQuery);
      fixed += precisionResult.rowCount || 0;

      // Fix negative amounts
      const negativeFixQuery = `
        UPDATE payments 
        SET 
          amount = GREATEST(0, amount),
          carryover_amount = GREATEST(0, carryover_amount),
          paid_amount = GREATEST(0, paid_amount),
          penalty_amount = GREATEST(0, penalty_amount),
          updated_at = CURRENT_TIMESTAMP
        WHERE (
          amount < 0 OR
          carryover_amount < 0 OR
          paid_amount < 0 OR
          penalty_amount < 0
        )
      `;

      const negativeResult = await DatabaseService.query(negativeFixQuery);
      fixed += negativeResult.rowCount || 0;

    } catch (error) {
      errors.push(`Error fixing issues: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return { fixed, errors };
  }

  /**
   * Get payment summary with validation status
   */
  static async getPaymentSummaryWithValidation(): Promise<any[]> {
    const query = `
      SELECT 
        p.*,
        CASE 
          WHEN (p.status = 'paid' AND p.balance > 0.01) THEN 'INVALID_STATUS'
          WHEN (p.status = 'paid' AND p.paid_amount = 0) THEN 'INVALID_STATUS'
          WHEN (p.amount != ROUND(p.amount, 2)) THEN 'PRECISION_ISSUE'
          WHEN (p.carryover_amount > 0 AND p.carryover_from_payment_id IS NULL) THEN 'CARRYOVER_ISSUE'
          ELSE 'VALID'
        END as validation_status
      FROM payments p
      ORDER BY p.created_at DESC
    `;

    const result = await DatabaseService.query(query);
    return result.rows;
  }
}



