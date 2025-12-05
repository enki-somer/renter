import { Request, Response } from 'express';
import { ExpenseService } from '../services/expense.service';
import { DatabaseService } from '../services/database.service';
import { ApiResponse, UpdateExpenseStatusRequest } from '../types';
import { emitSocketEvent } from '../utils/socket';
import { FCMService } from '../services/fcm.service';

export class ExpenseController {
  /**
   * Upload expense receipt
   * POST /api/collectors/me/expenses
   */
  static async createExpense(req: Request, res: Response) {
    try {
      if (!req.user) {
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated',
          message_ar: 'غير مصادق عليه',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      const { amount, description, description_ar, building_id } = req.body;
      const file = req.file;

      if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
        const response: ApiResponse = {
          success: false,
          message: 'Valid amount is required',
          message_ar: 'المبلغ مطلوب ويجب أن يكون أكبر من صفر',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      if (!file) {
        const response: ApiResponse = {
          success: false,
          message: 'Receipt file is required',
          message_ar: 'ملف الإيصال مطلوب',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
      if (!allowedTypes.includes(file.mimetype)) {
        const response: ApiResponse = {
          success: false,
          message: 'Invalid file type. Only images (JPEG, PNG) and PDF are allowed',
          message_ar: 'نوع الملف غير صحيح. يُسمح بصور JPEG و PNG و PDF فقط',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Validate file size (5MB max)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        const response: ApiResponse = {
          success: false,
          message: 'File size exceeds 5MB limit',
          message_ar: 'حجم الملف يتجاوز الحد المسموح به (5 ميجابايت)',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Validate building_id if provided - ensure collector has access to this building
      if (building_id) {
        const buildingCheckQuery = `
          SELECT 1 FROM collector_buildings 
          WHERE collector_id = $1 AND building_id = $2
        `;
        const buildingCheck = await DatabaseService.query(buildingCheckQuery, [req.user.id, building_id]);
        if (buildingCheck.rows.length === 0) {
          const response: ApiResponse = {
            success: false,
            message: 'Collector does not have access to this building',
            message_ar: 'المحصل ليس لديه صلاحية الوصول إلى هذا المبنى',
            timestamp: new Date().toISOString(),
          };
          return res.status(403).json(response);
        }
      }

      const expense = await ExpenseService.createExpenseReceipt(
        req.user.id,
        parseFloat(amount),
        file,
        description,
        description_ar,
        building_id
      );

      const response: ApiResponse = {
        success: true,
        data: expense,
        message: 'Expense receipt uploaded successfully',
        message_ar: 'تم رفع إيصال المصروف بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error creating expense:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to upload expense receipt',
        message_ar: 'فشل في رفع إيصال المصروف',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Get collector's expenses
   * GET /api/collectors/me/expenses
   */
  static async getMyExpenses(req: Request, res: Response) {
    try {
      if (!req.user) {
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated',
          message_ar: 'غير مصادق عليه',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      const expenses = await ExpenseService.getCollectorExpenses(req.user.id);

      const response: ApiResponse = {
        success: true,
        data: expenses,
        message: 'Expenses retrieved successfully',
        message_ar: 'تم استرجاع المصروفات بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting expenses:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve expenses',
        message_ar: 'فشل في استرجاع المصروفات',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Get all expenses (admin only)
   * GET /api/admin/expenses?status=pending
   */
  static async getAllExpenses(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        const response: ApiResponse = {
          success: false,
          message: 'Admin access required',
          message_ar: 'يتطلب صلاحيات المدير',
          timestamp: new Date().toISOString(),
        };
        return res.status(403).json(response);
      }

      const status = req.query.status as 'pending' | 'approved' | 'rejected' | undefined;
      const expenses = await ExpenseService.getAllExpenses(status);

      const response: ApiResponse = {
        success: true,
        data: expenses,
        message: 'Expenses retrieved successfully',
        message_ar: 'تم استرجاع المصروفات بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting expenses:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve expenses',
        message_ar: 'فشل في استرجاع المصروفات',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Update expense status (approve/reject)
   * PUT /api/admin/expenses/:id/approve or /api/admin/expenses/:id/reject
   */
  static async updateExpenseStatus(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'admin') {
        const response: ApiResponse = {
          success: false,
          message: 'Admin access required',
          message_ar: 'يتطلب صلاحيات المدير',
          timestamp: new Date().toISOString(),
        };
        return res.status(403).json(response);
      }

      const { id } = req.params;
      const { status, review_notes } = req.body;

      if (!status || !['approved', 'rejected'].includes(status)) {
        const response: ApiResponse = {
          success: false,
          message: 'Invalid status. Must be approved or rejected',
          message_ar: 'الحالة غير صحيحة. يجب أن تكون موافق أو مرفوض',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const expense = await ExpenseService.updateExpenseStatus(
        id,
        status,
        req.user.id,
        review_notes
      );

      // Get full expense data with collector info for socket event
      const expenseWithCollector = await ExpenseService.getExpenseById(id);

      // Format amount for display
      const formattedAmount = new Intl.NumberFormat('ar-IQ', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(expense.amount);

      // Emit socket event for expense approval/rejection
      if (status === 'approved') {
        emitSocketEvent('expense_approved', {
          id: expense.id,
          collector_id: expense.collector_id,
          building_id: expense.building_id,
          amount: expense.amount,
          description: expense.description,
          description_ar: expense.description_ar,
          status: expense.status,
          reviewed_by: expense.reviewed_by,
          reviewed_at: expense.reviewed_at,
          review_notes: expense.review_notes,
          collector: expenseWithCollector?.collector,
        });

        // Send FCM push notification to collector (exclude admin if they are the collector)
        try {
          // Only send notification if the admin approving is not the same as the collector
          if (expense.collector_id !== req.user.id) {
            await FCMService.sendNotificationToUser(
              expense.collector_id,
              'تم الموافقة على مصروفك',
              `المبلغ: ${formattedAmount} د.ع`,
              {
                type: 'expense_approved',
                expenseId: expense.id,
                amount: expense.amount.toString(),
                url: '/collector?tab=expenses',
              }
            );
          }
        } catch (fcmError) {
          console.error('Error sending FCM notification for expense approval:', fcmError);
          // Don't fail the request if FCM fails
        }
      } else {
        emitSocketEvent('expense_rejected', {
          id: expense.id,
          collector_id: expense.collector_id,
          building_id: expense.building_id,
          amount: expense.amount,
          description: expense.description,
          description_ar: expense.description_ar,
          status: expense.status,
          reviewed_by: expense.reviewed_by,
          reviewed_at: expense.reviewed_at,
          review_notes: expense.review_notes,
          collector: expenseWithCollector?.collector,
        });

        // Send FCM push notification to collector (exclude admin if they are the collector)
        try {
          // Only send notification if the admin rejecting is not the same as the collector
          if (expense.collector_id !== req.user.id) {
            const notificationBody = expense.review_notes
              ? `المبلغ: ${formattedAmount} د.ع\nملاحظات: ${expense.review_notes}`
              : `المبلغ: ${formattedAmount} د.ع`;
            
            await FCMService.sendNotificationToUser(
              expense.collector_id,
              'تم رفض مصروفك',
              notificationBody,
              {
                type: 'expense_rejected',
                expenseId: expense.id,
                amount: expense.amount.toString(),
                reviewNotes: expense.review_notes || '',
                url: '/collector?tab=expenses',
              }
            );
          }
        } catch (fcmError) {
          console.error('Error sending FCM notification for expense rejection:', fcmError);
          // Don't fail the request if FCM fails
        }
      }

      const response: ApiResponse = {
        success: true,
        data: expense,
        message: `Expense ${status === 'approved' ? 'approved' : 'rejected'} successfully`,
        message_ar: status === 'approved' ? 'تم الموافقة على المصروف بنجاح' : 'تم رفض المصروف بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error updating expense status:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to update expense status',
        message_ar: 'فشل في تحديث حالة المصروف',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }
}

