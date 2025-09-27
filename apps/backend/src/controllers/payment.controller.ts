import { Request, Response } from 'express';
import { PaymentService } from '../services/payment.service';
import { ApiResponse } from '../types';

export class PaymentController {
  // ===========================================
  // PAYMENT GENERATION
  // ===========================================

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
}
