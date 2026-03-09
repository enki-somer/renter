import { Request, Response } from 'express';
import { InsuranceService } from '../services/insurance.service';
import {
  ApiResponse,
  DepositToOwnerRequest,
  DepositBuildingInsurancesRequest,
  ReturnToTenantRequest,
  PaymentStatus,
  InsuranceStatus,
} from '../types';

export class InsuranceController {
  /**
   * Get all insurances with optional filters
   * GET /api/insurances
   */
  static async getAllInsurances(req: Request, res: Response) {
    try {
      const buildingId = req.query.building_id as string | undefined;
      const paymentStatus = req.query.payment_status as PaymentStatus | undefined;
      const insuranceStatus = req.query.insurance_status as InsuranceStatus | undefined;
      const unitId = req.query.unit_id as string | undefined;

      const insurances = await InsuranceService.getAllInsurances(
        buildingId,
        paymentStatus,
        insuranceStatus,
        unitId
      );

      const response: ApiResponse = {
        success: true,
        data: insurances,
        message: 'Insurances retrieved successfully',
        message_ar: 'تم استرجاع التأمينات بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting insurances:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve insurances',
        message_ar: 'فشل في استرجاع التأمينات',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get insurance by ID
   * GET /api/insurances/:id
   */
  static async getInsuranceById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const insurance = await InsuranceService.getInsuranceById(id);

      if (!insurance) {
        const response: ApiResponse = {
          success: false,
          message: 'Insurance not found',
          message_ar: 'التأمين غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      const response: ApiResponse = {
        success: true,
        data: insurance,
        message: 'Insurance retrieved successfully',
        message_ar: 'تم استرجاع التأمين بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting insurance:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve insurance',
        message_ar: 'فشل في استرجاع التأمين',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get insurance summary
   * GET /api/insurances/summary
   */
  static async getInsuranceSummary(req: Request, res: Response) {
    try {
      const buildingId = req.query.building_id as string | undefined;

      const summary = await InsuranceService.getInsuranceSummary(buildingId);

      const response: ApiResponse = {
        success: true,
        data: summary,
        message: 'Insurance summary retrieved successfully',
        message_ar: 'تم استرجاع ملخص التأمينات بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting insurance summary:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve insurance summary',
        message_ar: 'فشل في استرجاع ملخص التأمينات',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Deposit insurance to owner
   * POST /api/insurances/:id/deposit-to-owner
   */
  static async depositToOwner(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data: DepositToOwnerRequest = req.body;

      if (!data.owner_id) {
        const response: ApiResponse = {
          success: false,
          message: 'Owner ID is required',
          message_ar: 'معرف المالك مطلوب',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const insurance = await InsuranceService.depositToOwner(id, data);

      const response: ApiResponse = {
        success: true,
        data: insurance,
        message: 'Insurance deposited to owner successfully',
        message_ar: 'تم إيداع التأمين للمالك بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error depositing insurance to owner:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to deposit insurance to owner',
        message_ar: 'فشل في إيداع التأمين للمالك',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Deposit all building insurances to owner
   * POST /api/insurances/building/:buildingId/deposit-to-owner
   */
  static async depositBuildingInsurances(req: Request, res: Response) {
    try {
      const { buildingId } = req.params;
      const data: DepositBuildingInsurancesRequest = req.body;

      if (!data.owner_id) {
        const response: ApiResponse = {
          success: false,
          message: 'Owner ID is required',
          message_ar: 'معرف المالك مطلوب',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const result = await InsuranceService.depositBuildingInsurancesToOwner(buildingId, data);

      const response: ApiResponse = {
        success: true,
        data: result,
        message: `Deposited ${result.count} insurances to owner successfully`,
        message_ar: `تم إيداع ${result.count} تأمين للمالك بنجاح`,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error depositing building insurances to owner:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to deposit building insurances to owner',
        message_ar: 'فشل في إيداع تأمينات المبنى للمالك',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Return insurance to tenant
   * POST /api/insurances/:id/return-to-tenant
   */
  static async returnToTenant(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data: ReturnToTenantRequest = req.body;

      const insurance = await InsuranceService.returnToTenant(id, data);

      const response: ApiResponse = {
        success: true,
        data: insurance,
        message: 'Insurance returned to tenant successfully',
        message_ar: 'تم إرجاع التأمين للمستأجر بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error returning insurance to tenant:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to return insurance to tenant',
        message_ar: 'فشل في إرجاع التأمين للمستأجر',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get all deposits for a specific owner
   * GET /api/insurances/owner/:ownerId/deposits
   */
  static async getOwnerDeposits(req: Request, res: Response) {
    try {
      const { ownerId } = req.params;

      const deposits = await InsuranceService.getOwnerDeposits(ownerId);

      const response: ApiResponse = {
        success: true,
        data: deposits,
        message: 'Owner deposits retrieved successfully',
        message_ar: 'تم استرجاع إيداعات المالك بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting owner deposits:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve owner deposits',
        message_ar: 'فشل في استرجاع إيداعات المالك',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }
}










