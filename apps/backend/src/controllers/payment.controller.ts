import { Request, Response } from 'express';
import { PaymentService } from '../services/payment.service';
import { DatabaseService } from '../services/database.service';
import { ApiResponse } from '../types';

export class PaymentController {
  // ===========================================
  // PAYMENT GENERATION
  // ===========================================

  /**
   * Generate all payments for a specific lease
   * POST /api/payments/generate-lease/:leaseId
   */
  static async generateAllLeasePayments(req: Request, res: Response) {
    try {
      const { leaseId } = req.params;
      
      if (!leaseId) {
        const response: ApiResponse = {
          success: false,
          error: 'Lease ID is required',
          message: 'Lease ID is required',
          message_ar: 'معرف عقد الإيجار مطلوب',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const payments = await PaymentService.generateAllLeasePayments(leaseId);

      const response: ApiResponse = {
        success: true,
        data: payments,
        message: `Generated ${payments.length} payments for lease`,
        message_ar: `تم إنشاء ${payments.length} دفعة لعقد الإيجار`,
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error generating lease payments:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to generate lease payments',
        message_ar: 'فشل في إنشاء دفعات عقد الإيجار',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Generate monthly payments for all active leases
   * POST /api/payments/generate
   */
  static async generateMonthlyPayments(req: Request, res: Response) {
    try {
      const { month, year } = req.body;
      
      const currentDate = new Date();
      const targetMonth = month || currentDate.getMonth() + 1;
      const targetYear = year || currentDate.getFullYear();

      const payments = await PaymentService.generateMonthlyPayments(targetMonth, targetYear);

      const response: ApiResponse = {
        success: true,
        data: payments,
        message: `Generated ${payments.length} payments for ${targetMonth}/${targetYear}`,
        message_ar: `تم إنشاء ${payments.length} دفعة لشهر ${targetMonth}/${targetYear}`,
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error generating payments:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to generate payments',
        message_ar: 'فشل في إنشاء الدفعات',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get carryover breakdown for a specific payment
   * GET /api/payments/:paymentId/carryover-breakdown
   */
  static async getCarryoverBreakdown(req: Request, res: Response) {
    try {
      const { paymentId } = req.params;
      
      if (!paymentId) {
        const response: ApiResponse = {
          success: false,
          error: 'Payment ID is required',
          message: 'Payment ID is required',
          message_ar: 'معرف الدفعة مطلوب',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const breakdown = await PaymentService.getCarryoverBreakdown(paymentId);

      const response: ApiResponse = {
        success: true,
        data: breakdown,
        message: 'Carryover breakdown retrieved successfully',
        message_ar: 'تم استرجاع تفاصيل المتأخرات بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error: any) {
      console.error('Error getting carryover breakdown:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to get carryover breakdown',
        message_ar: 'فشل في استرجاع تفاصيل المتأخرات',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  // ===========================================
  // PAYMENT COLLECTION (Cash Only)
  // ===========================================

  /**
   * Collect cash payment (full or partial)
   * POST /api/payments/collect
   */
  static async collectCashPayment(req: Request, res: Response) {
    try {
      const { payment_id, amount_paid, collector_name, notes } = req.body;

      if (!payment_id || !amount_paid || !collector_name) {
        const response: ApiResponse = {
          success: false,
          error: 'Missing required fields: payment_id, amount_paid, collector_name',
          message: 'Required fields missing',
          message_ar: 'حقول مطلوبة مفقودة',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      if (amount_paid <= 0) {
        const response: ApiResponse = {
          success: false,
          error: 'Payment amount must be greater than 0',
          message: 'Invalid payment amount',
          message_ar: 'مبلغ الدفع غير صحيح',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const result = await PaymentService.collectCashPayment(
        payment_id,
        amount_paid,
        collector_name,
        notes
      );

      const response: ApiResponse = {
        success: true,
        data: result,
        message: `Cash payment of ${amount_paid} collected successfully`,
        message_ar: `تم تحصيل دفعة نقدية بمبلغ ${amount_paid} بنجاح`,
        timestamp: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error: any) {
      console.error('Error collecting payment:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to collect payment',
        message_ar: 'فشل في تحصيل الدفعة',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  // ===========================================
  // PAYMENT QUERIES
  // ===========================================

  /**
   * Get payments grouped by lease (for cleaner table display)
   * GET /api/payments/grouped
   */
  static async getGroupedPayments(req: Request, res: Response) {
    try {
      const { status, month, year, building_id } = req.query;

      const filters: any = {};
      if (status) filters.status = status as string;
      if (month) filters.month = parseInt(month as string);
      if (year) filters.year = parseInt(year as string);
      if (building_id) filters.buildingId = building_id as string;

      const payments = await PaymentService.getGroupedPaymentsByLease(filters);

      const response: ApiResponse = {
        success: true,
        data: payments,
        message: `Found ${payments.length} lease groups`,
        message_ar: `تم العثور على ${payments.length} مجموعة إيجار`,
        timestamp: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error: any) {
      console.error('Error fetching grouped payments:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch grouped payments',
        message_ar: 'فشل في جلب المدفوعات المجمعة',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get all payments with filtering
   * GET /api/payments
   */
  static async getAllPayments(req: Request, res: Response) {
    try {
      const { status, month, year, building_id } = req.query;

      const filters: any = {};
      if (status) filters.status = status as string;
      if (month) filters.month = parseInt(month as string);
      if (year) filters.year = parseInt(year as string);
      if (building_id) filters.buildingId = building_id as string;

      const payments = await PaymentService.getAllPayments(filters);

      const response: ApiResponse = {
        success: true,
        data: payments,
        message: `Found ${payments.length} payments`,
        message_ar: `تم العثور على ${payments.length} دفعة`,
        timestamp: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error: any) {
      console.error('Error fetching payments:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch payments',
        message_ar: 'فشل في جلب الدفعات',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get payments due this month
   * GET /api/payments/due
   */
  static async getPaymentsDue(req: Request, res: Response) {
    try {
      const { month, year } = req.query;

      const targetMonth = month ? parseInt(month as string) : undefined;
      const targetYear = year ? parseInt(year as string) : undefined;

      const payments = await PaymentService.getPaymentsDue(targetMonth, targetYear);

      const response: ApiResponse = {
        success: true,
        data: payments,
        message: `Found ${payments.length} payments due`,
        message_ar: `تم العثور على ${payments.length} دفعة مستحقة`,
        timestamp: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error: any) {
      console.error('Error fetching due payments:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch due payments',
        message_ar: 'فشل في جلب الدفعات المستحقة',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get overdue payments
   * GET /api/payments/overdue
   */
  static async getOverduePayments(req: Request, res: Response) {
    try {
      const payments = await PaymentService.getOverduePayments();

      const response: ApiResponse = {
        success: true,
        data: payments,
        message: `Found ${payments.length} overdue payments`,
        message_ar: `تم العثور على ${payments.length} دفعة متأخرة`,
        timestamp: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error: any) {
      console.error('Error fetching overdue payments:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch overdue payments',
        message_ar: 'فشل في جلب الدفعات المتأخرة',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get payment statistics
   * GET /api/payments/stats
   */
  static async getPaymentStats(req: Request, res: Response) {
    try {
      const { month, year } = req.query;

      const targetMonth = month ? parseInt(month as string) : undefined;
      const targetYear = year ? parseInt(year as string) : undefined;

      const stats = await PaymentService.getPaymentStats(targetMonth, targetYear);

      const response: ApiResponse = {
        success: true,
        data: stats,
        message: 'Payment statistics retrieved successfully',
        message_ar: 'تم جلب إحصائيات الدفعات بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error: any) {
      console.error('Error fetching payment stats:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch payment statistics',
        message_ar: 'فشل في جلب إحصائيات الدفعات',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  // ===========================================
  // RECEIPTS
  // ===========================================

  /**
   * Get receipt by ID
   * GET /api/receipts/:id
   */
  static async getReceiptById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const receipt = await PaymentService.getReceiptById(id);

      if (!receipt) {
        const response: ApiResponse = {
          success: false,
          error: 'Receipt not found',
          message: 'Receipt not found',
          message_ar: 'الإيصال غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      const response: ApiResponse = {
        success: true,
        data: receipt,
        message: 'Receipt retrieved successfully',
        message_ar: 'تم جلب الإيصال بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error: any) {
      console.error('Error fetching receipt:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch receipt',
        message_ar: 'فشل في جلب الإيصال',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  // ===========================================
  // DASHBOARD HELPERS
  // ===========================================

  /**
   * Get payment dashboard data
   * GET /api/payments/dashboard
   */
  static async getPaymentDashboard(req: Request, res: Response) {
    try {
      const { month, year } = req.query;

      const targetMonth = month ? parseInt(month as string) : undefined;
      const targetYear = year ? parseInt(year as string) : undefined;

      // Get all dashboard data in parallel
      const [stats, paymentsDue, overduePayments] = await Promise.all([
        PaymentService.getPaymentStats(targetMonth, targetYear),
        PaymentService.getPaymentsDue(targetMonth, targetYear),
        PaymentService.getOverduePayments()
      ]);

      const dashboardData = {
        stats,
        paymentsDue: paymentsDue.slice(0, 10), // Limit to 10 most recent
        overduePayments: overduePayments.slice(0, 10), // Limit to 10 most overdue
        summary: {
          totalDueCount: paymentsDue.length,
          totalOverdueCount: overduePayments.length,
          collectionRate: stats.collectionRate,
          monthlyTarget: stats.totalDue
        }
      };

      const response: ApiResponse = {
        success: true,
        data: dashboardData,
        message: 'Dashboard data retrieved successfully',
        message_ar: 'تم جلب بيانات لوحة التحكم بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch dashboard data',
        message_ar: 'فشل في جلب بيانات لوحة التحكم',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  // ===========================================
  // CARRYOVER SYSTEM ENDPOINTS
  // ===========================================

  /**
   * Collect carryover payment using FIFO logic
   * POST /api/payments/collect-carryover
   */
  static async collectCarryoverPayment(req: Request, res: Response) {
    try {
      const { leaseId, amountPaid, collectorName, notes } = req.body;

      // Validation
      if (!leaseId || !amountPaid || !collectorName) {
        const response: ApiResponse = {
          success: false,
          error: 'Missing required fields: leaseId, amountPaid, collectorName',
          message: 'Missing required fields',
          message_ar: 'حقول مطلوبة مفقودة',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      if (amountPaid <= 0) {
        const response: ApiResponse = {
          success: false,
          error: 'Payment amount must be greater than 0',
          message: 'Invalid payment amount',
          message_ar: 'مبلغ الدفع غير صحيح',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const result = await PaymentService.collectCarryoverPayment(
        leaseId,
        parseFloat(amountPaid),
        collectorName,
        notes
      );

      const response: ApiResponse = {
        success: true,
        data: result,
        message: `Carryover payment collected successfully. Applied to ${result.appliedPayments.length} payments.`,
        message_ar: `تم تحصيل الدفعة المرحلة بنجاح. تم التطبيق على ${result.appliedPayments.length} دفعة.`,
        timestamp: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error: any) {
      console.error('Error collecting carryover payment:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to collect carryover payment',
        message_ar: 'فشل في تحصيل الدفعة المرحلة',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get carryover history for a payment
   * GET /api/payments/:paymentId/carryover-history
   */
  static async getCarryoverHistory(req: Request, res: Response) {
    try {
      const { paymentId } = req.params;

      if (!paymentId) {
        const response: ApiResponse = {
          success: false,
          error: 'Payment ID is required',
          message: 'Payment ID is required',
          message_ar: 'معرف الدفعة مطلوب',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const history = await PaymentService.getCarryoverHistory(paymentId);

      const response: ApiResponse = {
        success: true,
        data: history,
        message: `Found ${history.length} carryover history records`,
        message_ar: `تم العثور على ${history.length} سجل تاريخ ترحيل`,
        timestamp: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error: any) {
      console.error('Error fetching carryover history:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch carryover history',
        message_ar: 'فشل في جلب تاريخ الترحيل',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get lease summary with carryover information
   * GET /api/payments/lease/:leaseId/summary
   */
  static async getLeaseSummary(req: Request, res: Response) {
    try {
      const { leaseId } = req.params;

      if (!leaseId) {
        const response: ApiResponse = {
          success: false,
          error: 'Lease ID is required',
          message: 'Lease ID is required',
          message_ar: 'معرف عقد الإيجار مطلوب',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Get all payments for this lease with carryover information
      const paymentsQuery = `
        SELECT p.*,
               l.rent_amount, l.renter_id,
               r.name as renter_name,
               u.unit_number, u.unit_type_ar,
               b.name as building_name, b.name_ar as building_name_ar
        FROM payments p
        JOIN leases l ON p.lease_id = l.id
        JOIN renters r ON l.renter_id = r.id
        JOIN units u ON l.unit_id = u.id
        JOIN buildings b ON u.building_id = b.id
        WHERE p.lease_id = $1
        ORDER BY p.period_start ASC
      `;

      const paymentsResult = await DatabaseService.query(paymentsQuery, [leaseId]);
      const payments = paymentsResult.rows;

      // Calculate summary statistics
      const totalPaid = payments.reduce((sum, p) => sum + parseFloat(p.paid_amount), 0);
      
      // Calculate total carryover correctly
      // Sum all unpaid base amounts (not including carryover) to get the true carryover
      const unpaidPayments = payments.filter(p => p.balance > 0);
      const totalCarryover = unpaidPayments.reduce((sum, p) => {
        const baseAmount = parseFloat(p.amount.toString());
        const paidAmount = parseFloat(p.paid_amount.toString());
        return sum + (baseAmount - paidAmount);
      }, 0);
      
      // Total due is the same as total carryover (sum of unpaid base amounts)
      const totalDue = totalCarryover;
      const totalBalance = totalDue - totalPaid;

      const overduePayments = payments.filter(p => 
        p.status.includes('overdue') || 
        (p.balance > 0 && new Date(p.due_date) < new Date())
      );

      const summary = {
        lease_id: leaseId,
        renter_info: payments.length > 0 ? {
          name: payments[0].renter_name,
          unit_number: payments[0].unit_number,
          building_name: payments[0].building_name,
          building_name_ar: payments[0].building_name_ar
        } : null,
        financial_summary: {
          total_due: totalDue,
          total_paid: totalPaid,
          total_balance: totalBalance,
          total_carryover: totalCarryover,
          collection_rate: totalDue > 0 ? (totalPaid / totalDue) * 100 : 0
        },
        payment_counts: {
          total_payments: payments.length,
          paid_payments: payments.filter(p => p.status === 'paid').length,
          overdue_payments: overduePayments.length,
          partial_payments: payments.filter(p => p.status.includes('partial')).length
        },
        payments: payments
      };

      const response: ApiResponse = {
        success: true,
        data: summary,
        message: `Lease summary retrieved successfully`,
        message_ar: `تم استرداد ملخص عقد الإيجار بنجاح`,
        timestamp: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error: any) {
      console.error('Error fetching lease summary:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch lease summary',
        message_ar: 'فشل في جلب ملخص عقد الإيجار',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }
}
