import { Request, Response } from 'express';
import { AdvanceReceiptService } from '../services/advance-receipt.service';
import { ApiResponse } from '../types';

export class AdvanceReceiptController {
  /**
   * Get receipt by ID
   */
  static async getReceiptById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const receipt = await AdvanceReceiptService.getReceiptById(id);

      const response: ApiResponse<any> = {
        success: true,
        message: 'Receipt retrieved successfully',
        message_ar: 'تم استرجاع الإيصال بنجاح',
        data: receipt,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      res.status(404).json({
        success: false,
        message: error.message || 'Receipt not found',
        message_ar: error.message || 'الإيصال غير موجود',
        data: null,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get all receipts for an advance
   */
  static async getReceiptsByAdvance(req: Request, res: Response): Promise<void> {
    try {
      const { advanceId } = req.params;
      const receipts = await AdvanceReceiptService.getReceiptsByAdvance(advanceId);

      const response: ApiResponse<any[]> = {
        success: true,
        message: 'Receipts retrieved successfully',
        message_ar: 'تم استرجاع الإيصالات بنجاح',
        data: receipts,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to retrieve receipts',
        message_ar: error.message || 'فشل في استرجاع الإيصالات',
        data: [],
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get all receipts for an owner
   */
  static async getReceiptsByOwner(req: Request, res: Response): Promise<void> {
    try {
      const { ownerId } = req.params;
      const receipts = await AdvanceReceiptService.getReceiptsByOwner(ownerId);

      const response: ApiResponse<any[]> = {
        success: true,
        message: 'Receipts retrieved successfully',
        message_ar: 'تم استرجاع الإيصالات بنجاح',
        data: receipts,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to retrieve receipts',
        message_ar: error.message || 'فشل في استرجاع الإيصالات',
        data: [],
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get all receipts created by an admin
   */
  static async getReceiptsByAdmin(req: Request, res: Response): Promise<void> {
    try {
      const { adminId } = req.params;
      const receipts = await AdvanceReceiptService.getReceiptsByAdmin(adminId);

      const response: ApiResponse<any[]> = {
        success: true,
        message: 'Receipts retrieved successfully',
        message_ar: 'تم استرجاع الإيصالات بنجاح',
        data: receipts,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to retrieve receipts',
        message_ar: error.message || 'فشل في استرجاع الإيصالات',
        data: [],
        timestamp: new Date().toISOString(),
      });
    }
  }
}

