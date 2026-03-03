import { Request, Response } from 'express';
import { AdvanceService } from '../services/advance.service';
import {
  CreateAdvanceRequest,
  UpdateAdvanceRequest,
  SettleAdvanceRequest,
} from '../types';

export class AdvanceController {
  /**
   * Create a new advance transaction
   * POST /api/advances
   * Auth: Admin or Collector
   */
  static async createAdvance(req: Request, res: Response): Promise<void> {
    try {
      const callerId = req.user?.id;
      const callerRole = req.user?.role as 'admin' | 'collector';

      if (!callerId) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized',
          message_ar: 'غير مصرح',
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const data: CreateAdvanceRequest = req.body;

      if (!data.owner_id || !data.transaction_type || !data.amount) {
        res.status(400).json({
          success: false,
          message: 'Missing required fields',
          message_ar: 'حقول مطلوبة مفقودة',
          timestamp: new Date().toISOString(),
        });
        return;
      }

      if (data.amount <= 0) {
        res.status(400).json({
          success: false,
          message: 'Amount must be greater than 0',
          message_ar: 'المبلغ يجب أن يكون أكبر من صفر',
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const advance = await AdvanceService.createAdvance(data, callerId, callerRole);

      const isCollector = callerRole === 'collector';
      res.status(201).json({
        success: true,
        data: advance,
        message: isCollector ? 'Loan request submitted successfully' : 'Advance created successfully',
        message_ar: isCollector ? 'تم إرسال طلب السلفة بنجاح وبانتظار الموافقة' : 'تم إنشاء السلفة بنجاح',
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error creating advance:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to create advance',
        message_ar: error.message || 'فشل إنشاء السلفة',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Approve a collector-submitted loan request
   * POST /api/advances/:id/approve
   * Auth: Admin only
   */
  static async approveAdvance(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const adminId = req.user?.id;

      if (!adminId) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized',
          message_ar: 'غير مصرح',
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const autoDeduct = req.body.auto_deduct !== undefined ? Boolean(req.body.auto_deduct) : true;
      const advance = await AdvanceService.approveAdvance(id, adminId, autoDeduct);

      res.json({
        success: true,
        data: advance,
        message: 'Loan request approved successfully',
        message_ar: 'تمت الموافقة على طلب السلفة بنجاح',
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error approving advance:', error);
      const statusCode = error.message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to approve loan request',
        message_ar: error.message || 'فشل الموافقة على طلب السلفة',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Reject a collector-submitted loan request
   * POST /api/advances/:id/reject
   * Auth: Admin only
   */
  static async rejectAdvance(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const adminId = req.user?.id;

      if (!adminId) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized',
          message_ar: 'غير مصرح',
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const { reason } = req.body;
      const advance = await AdvanceService.rejectAdvance(id, adminId, reason);

      res.json({
        success: true,
        data: advance,
        message: 'Loan request rejected',
        message_ar: 'تم رفض طلب السلفة',
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error rejecting advance:', error);
      const statusCode = error.message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to reject loan request',
        message_ar: error.message || 'فشل رفض طلب السلفة',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get all advances submitted by a specific collector
   * GET /api/advances/collector/:collectorId
   * Auth: Admin only
   */
  static async getCollectorAdvances(req: Request, res: Response): Promise<void> {
    try {
      const { collectorId } = req.params;
      const advances = await AdvanceService.getCollectorAdvances(collectorId);

      res.json({
        success: true,
        data: advances,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error fetching collector advances:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch collector advances',
        message_ar: error.message || 'فشل جلب سلف المحصل',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get advances created by the currently authenticated collector
   * GET /api/advances/me
   * Auth: Collector only
   */
  static async getMyCreatedAdvances(req: Request, res: Response): Promise<void> {
    try {
      const collectorId = req.user?.id;
      if (!collectorId) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized',
          message_ar: 'غير مصرح',
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const advances = await AdvanceService.getMyCreatedAdvances(collectorId);

      res.json({
        success: true,
        data: advances,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error fetching my advances:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch advances',
        message_ar: error.message || 'فشل جلب السلف',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get all advances with filters
   * GET /api/advances
   * Auth: Admin only
   */
  static async getAdvances(req: Request, res: Response): Promise<void> {
    try {
      const { owner_id, building_id, status, transaction_type, from_date, to_date } = req.query;

      const filters = {
        owner_id: owner_id as string | undefined,
        building_id: building_id as string | undefined,
        status: status as string | undefined,
        transaction_type: transaction_type as string | undefined,
        from_date: from_date as string | undefined,
        to_date: to_date as string | undefined,
      };

      const advances = await AdvanceService.getAdvances(filters);

      res.json({
        success: true,
        data: advances,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error fetching advances:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch advances',
        message_ar: error.message || 'فشل جلب السلف',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get advances for a specific owner
   * GET /api/advances/owner/:ownerId
   * Auth: Admin or Owner (self)
   */
  static async getOwnerAdvances(req: Request, res: Response): Promise<void> {
    try {
      const { ownerId } = req.params;
      const userId = req.user?.id;
      const userRole = req.user?.role;

      // Check authorization: admin or owner viewing their own
      if (userRole !== 'admin' && userId !== ownerId) {
        res.status(403).json({
          success: false,
          message: 'Forbidden',
          message_ar: 'ممنوع',
          timestamp: new Date().toISOString(),
        });
        return;
      }

      // Always exclude awaiting_approval and rejected from the owner detail view
      // (admins use GET /advances with status filter to see those)
      const advances = await AdvanceService.getOwnerAdvances(ownerId);

      res.json({
        success: true,
        data: advances,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error fetching owner advances:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch advances',
        message_ar: error.message || 'فشل جلب السلف',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get advance by ID
   * GET /api/advances/:id
   * Auth: Admin or Owner (self)
   */
  static async getAdvanceById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      const userRole = req.user?.role;

      const advance = await AdvanceService.getAdvanceById(id);

      // Check authorization
      if (userRole !== 'admin' && userId !== advance.owner_id) {
        res.status(403).json({
          success: false,
          message: 'Forbidden',
          message_ar: 'ممنوع',
          timestamp: new Date().toISOString(),
        });
        return;
      }

      res.json({
        success: true,
        data: advance,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error fetching advance:', error);
      const statusCode = error.message === 'Advance not found' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to fetch advance',
        message_ar: error.message || 'فشل جلب السلفة',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Update advance
   * PATCH /api/advances/:id
   * Auth: Admin only
   */
  static async updateAdvance(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const data: UpdateAdvanceRequest = req.body;

      const advance = await AdvanceService.updateAdvance(id, data);

      res.json({
        success: true,
        data: advance,
        message: 'Advance updated successfully',
        message_ar: 'تم تحديث السلفة بنجاح',
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error updating advance:', error);
      const statusCode = error.message === 'Advance not found' ? 404 : 500;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to update advance',
        message_ar: error.message || 'فشل تحديث السلفة',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Settle an advance
   * POST /api/advances/:id/settle
   * Auth: Admin only
   */
  static async settleAdvance(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const adminId = req.user?.id;
      
      if (!adminId) {
        res.status(401).json({
          success: false,
          message: 'Unauthorized',
          message_ar: 'غير مصرح',
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const data: SettleAdvanceRequest = req.body;

      if (!data.amount || data.amount <= 0) {
        res.status(400).json({
          success: false,
          message: 'Invalid settlement amount',
          message_ar: 'مبلغ التسوية غير صحيح',
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const settlement = await AdvanceService.settleAdvance(id, data, adminId);

      res.json({
        success: true,
        data: settlement,
        message: 'Advance settled successfully',
        message_ar: 'تم تسوية السلفة بنجاح',
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error settling advance:', error);
      const statusCode = error.message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to settle advance',
        message_ar: error.message || 'فشل تسوية السلفة',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get settlement history for an advance
   * GET /api/advances/:id/settlements
   * Auth: Admin or Owner (self)
   */
  static async getSettlementHistory(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      const userRole = req.user?.role;

      // Check if advance exists and user has permission
      const advance = await AdvanceService.getAdvanceById(id);
      
      if (userRole !== 'admin' && userId !== advance.owner_id) {
        res.status(403).json({
          success: false,
          message: 'Forbidden',
          message_ar: 'ممنوع',
          timestamp: new Date().toISOString(),
        });
        return;
      }

      const settlements = await AdvanceService.getSettlementHistory(id);

      res.json({
        success: true,
        data: settlements,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error fetching settlement history:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch settlement history',
        message_ar: error.message || 'فشل جلب سجل التسوية',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Delete advance
   * DELETE /api/advances/:id
   * Auth: Admin only
   */
  static async deleteAdvance(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      await AdvanceService.deleteAdvance(id);

      res.json({
        success: true,
        message: 'Advance deleted successfully',
        message_ar: 'تم حذف السلفة بنجاح',
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error deleting advance:', error);
      const statusCode = error.message.includes('not found') ? 404 : 400;
      res.status(statusCode).json({
        success: false,
        message: error.message || 'Failed to delete advance',
        message_ar: error.message || 'فشل حذف السلفة',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get advances summary
   * GET /api/advances/summary
   * Auth: Admin or Owner (with owner_id filter)
   */
  static async getAdvancesSummary(req: Request, res: Response): Promise<void> {
    try {
      const { owner_id } = req.query;
      const userId = req.user?.id;
      const userRole = req.user?.role;

      // If owner requesting, ensure they can only see their own
      const filters = userRole === 'owner' 
        ? { owner_id: userId }
        : { owner_id: owner_id as string | undefined };

      const summary = await AdvanceService.getAdvancesSummary(filters);

      res.json({
        success: true,
        data: summary,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error fetching advances summary:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch summary',
        message_ar: error.message || 'فشل جلب الملخص',
        timestamp: new Date().toISOString(),
      });
    }
  }
}







