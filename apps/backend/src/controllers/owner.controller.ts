import { Request, Response } from 'express';
import { OwnerService } from '../services/owner.service';
import { ComplaintService } from '../services/complaint.service';
import { ApiResponse, CreateOwnerRequest, UpdateOwnerRequest, LinkOwnerToBuildingRequest, UpdateOwnerBuildingAreaRequest } from '../types';

export class OwnerController {
  /**
   * Get all owners
   * GET /api/owners
   */
  static async getAllOwners(req: Request, res: Response) {
    try {
      const owners = await OwnerService.getAllOwners();
      
      const response: ApiResponse = {
        success: true,
        data: owners,
        message: 'Owners retrieved successfully',
        message_ar: 'تم استرجاع الملاك بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error getting owners:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve owners',
        message_ar: 'فشل في استرجاع الملاك',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Get owner by ID
   * GET /api/owners/:id
   */
  static async getOwnerById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const owner = await OwnerService.getOwnerById(id);
      
      if (!owner) {
        const response: ApiResponse = {
          success: false,
          message: 'Owner not found',
          message_ar: 'المالك غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      const response: ApiResponse = {
        success: true,
        data: owner,
        message: 'Owner retrieved successfully',
        message_ar: 'تم استرجاع المالك بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error getting owner:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve owner',
        message_ar: 'فشل في استرجاع المالك',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Create a new owner
   * POST /api/owners
   */
  static async createOwner(req: Request, res: Response) {
    try {
      const data: CreateOwnerRequest = req.body;

      // Validate required fields
      if (!data.name || !data.username || !data.password) {
        const response: ApiResponse = {
          success: false,
          message: 'Name, username, and password are required',
          message_ar: 'الاسم واسم المستخدم وكلمة المرور مطلوبة',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Validate password length
      if (data.password.length < 6) {
        const response: ApiResponse = {
          success: false,
          message: 'Password must be at least 6 characters',
          message_ar: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const owner = await OwnerService.createOwner(data);

      const response: ApiResponse = {
        success: true,
        data: owner,
        message: 'Owner created successfully',
        message_ar: 'تم إنشاء المالك بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error creating owner:', error);

      // Check for duplicate key constraint violation (PostgreSQL error code 23505)
      const isDuplicateKey = error.code === '23505' || 
                             error.message?.includes('duplicate key') ||
                             error.message?.includes('unique constraint') ||
                             error.message?.includes('users_email_or_phone_key');

      if (isDuplicateKey) {
        const response: ApiResponse = {
          success: false,
          error: error.message,
          message: 'Username or email already exists',
          message_ar: 'اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل. يرجى اختيار اسم آخر.',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to create owner',
        message_ar: 'فشل في إنشاء المالك',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Update owner
   * PUT /api/owners/:id
   */
  static async updateOwner(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data: UpdateOwnerRequest = req.body;

      // Validate password length if provided
      if (data.password && data.password.length < 6) {
        const response: ApiResponse = {
          success: false,
          message: 'Password must be at least 6 characters',
          message_ar: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const owner = await OwnerService.updateOwner(id, data);

      const response: ApiResponse = {
        success: true,
        data: owner,
        message: 'Owner updated successfully',
        message_ar: 'تم تحديث المالك بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error updating owner:', error);

      // Check for duplicate key constraint violation (PostgreSQL error code 23505)
      const isDuplicateKey = error.code === '23505' || 
                             error.message?.includes('duplicate key') ||
                             error.message?.includes('unique constraint') ||
                             error.message?.includes('users_email_or_phone_key');

      if (isDuplicateKey) {
        const response: ApiResponse = {
          success: false,
          error: error.message,
          message: 'Username or email already exists',
          message_ar: 'اسم المستخدم أو البريد الإلكتروني مستخدم بالفعل. يرجى اختيار اسم آخر.',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Check for not found errors
      const statusCode = error.message?.includes('not found') || error.message?.includes('NotFound') ? 404 : 500;
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to update owner',
        message_ar: 'فشل في تحديث المالك',
        timestamp: new Date().toISOString(),
      };

      res.status(statusCode).json(response);
    }
  }

  /**
   * Delete owner
   * DELETE /api/owners/:id
   */
  static async deleteOwner(req: Request, res: Response) {
    try {
      const { id } = req.params;

      await OwnerService.deleteOwner(id);

      const response: ApiResponse = {
        success: true,
        message: 'Owner deleted successfully',
        message_ar: 'تم حذف المالك بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error deleting owner:', error);

      const statusCode = error.message.includes('not found') ? 404 : 400;
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to delete owner',
        message_ar: 'فشل في حذف المالك',
        timestamp: new Date().toISOString(),
      };

      res.status(statusCode).json(response);
    }
  }

  /**
   * Link owner to building
   * POST /api/owners/:id/buildings
   */
  static async linkOwnerToBuilding(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data: LinkOwnerToBuildingRequest = req.body;

      // Validate required fields
      if (!data.building_id || !data.owner_area_sqm) {
        const response: ApiResponse = {
          success: false,
          message: 'Building ID and owner area are required',
          message_ar: 'معرف المبنى ومساحة المالك مطلوبة',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Validate area > 0
      if (data.owner_area_sqm <= 0) {
        const response: ApiResponse = {
          success: false,
          message: 'Owner area must be greater than 0',
          message_ar: 'مساحة المالك يجب أن تكون أكبر من صفر',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      await OwnerService.linkOwnerToBuilding(id, data);

      const response: ApiResponse = {
        success: true,
        message: 'Owner linked to building successfully',
        message_ar: 'تم ربط المالك بالمبنى بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error linking owner to building:', error);

      const statusCode = error.message.includes('not found') || error.message.includes('exceeds') ? 400 : 500;
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to link owner to building',
        message_ar: 'فشل في ربط المالك بالمبنى',
        timestamp: new Date().toISOString(),
      };

      res.status(statusCode).json(response);
    }
  }

  /**
   * Unlink owner from building
   * DELETE /api/owners/:id/buildings/:buildingId
   */
  static async unlinkOwnerFromBuilding(req: Request, res: Response) {
    try {
      const { id, buildingId } = req.params;

      await OwnerService.unlinkOwnerFromBuilding(id, buildingId);

      const response: ApiResponse = {
        success: true,
        message: 'Owner unlinked from building successfully',
        message_ar: 'تم إلغاء ربط المالك بالمبنى بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error unlinking owner from building:', error);

      const statusCode = error.message.includes('not found') ? 404 : 500;
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to unlink owner from building',
        message_ar: 'فشل في إلغاء ربط المالك بالمبنى',
        timestamp: new Date().toISOString(),
      };

      res.status(statusCode).json(response);
    }
  }

  /**
   * Update owner's area in a building
   * PUT /api/owners/:id/buildings/:buildingId
   */
  static async updateOwnerBuildingArea(req: Request, res: Response) {
    try {
      const { id, buildingId } = req.params;
      const data: UpdateOwnerBuildingAreaRequest = req.body;

      // Validate required fields
      if (!data.owner_area_sqm) {
        const response: ApiResponse = {
          success: false,
          message: 'Owner area is required',
          message_ar: 'مساحة المالك مطلوبة',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Validate area > 0
      if (data.owner_area_sqm <= 0) {
        const response: ApiResponse = {
          success: false,
          message: 'Owner area must be greater than 0',
          message_ar: 'مساحة المالك يجب أن تكون أكبر من صفر',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      await OwnerService.updateOwnerBuildingArea(id, buildingId, data);

      const response: ApiResponse = {
        success: true,
        message: 'Owner building area updated successfully',
        message_ar: 'تم تحديث مساحة المالك في المبنى بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error updating owner building area:', error);

      const statusCode = error.message.includes('not found') || error.message.includes('exceeds') ? 400 : 500;
      
      // Parse error message and translate to Arabic
      let messageAr = 'فشل في تحديث مساحة المالك في المبنى';
      
      if (error.message.includes('exceeds') || error.message.includes('exceed')) {
        // Extract numbers from error message: "Total allocated area (X m²) exceeds building total area (Y m²). Remaining available area: Z m²"
        const matches = error.message.match(/(\d+\.?\d*)/g);
        if (matches && matches.length >= 3) {
          const newTotal = parseFloat(matches[0]);
          const buildingTotal = parseFloat(matches[1]);
          const remaining = parseFloat(matches[2]);
          messageAr = `لا يمكن زيادة المساحة. المساحة المطلوبة (${newTotal.toFixed(2)} م²) تتجاوز المساحة الإجمالية للمبنى (${buildingTotal.toFixed(2)} م²). المساحة المتاحة المتبقية: ${remaining.toFixed(2)} م² فقط.`;
        } else if (matches && matches.length >= 2) {
          const newTotal = parseFloat(matches[0]);
          const buildingTotal = parseFloat(matches[1]);
          messageAr = `لا يمكن زيادة المساحة. المساحة المطلوبة (${newTotal.toFixed(2)} م²) تتجاوز المساحة الإجمالية للمبنى (${buildingTotal.toFixed(2)} م²). لا توجد مساحة متاحة.`;
        } else {
          messageAr = 'لا يمكن زيادة المساحة. لا توجد مساحة متاحة في المبنى. جميع المساحة مخصصة للملاك الآخرين.';
        }
      } else if (error.message.includes('not found')) {
        messageAr = 'المالك أو المبنى غير موجود';
      }
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to update owner building area',
        message_ar: messageAr,
        timestamp: new Date().toISOString(),
      };

      res.status(statusCode).json(response);
    }
  }

  /**
   * Get owner's buildings with share calculations
   * GET /api/owners/:id/buildings
   */
  static async getOwnerBuildings(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const ownerBuildings = await OwnerService.getOwnerBuildingsWithArea(id);

      const response: ApiResponse = {
        success: true,
        data: ownerBuildings,
        message: 'Owner buildings retrieved successfully',
        message_ar: 'تم استرجاع مباني المالك بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting owner buildings:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve owner buildings',
        message_ar: 'فشل في استرجاع مباني المالك',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get current owner's dashboard
   * GET /api/owners/me/dashboard
   */
  static async getMyDashboard(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'owner') {
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated as owner',
          message_ar: 'غير مصادق عليه كمالك',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      const month = req.query.month ? parseInt(req.query.month as string) : undefined;
      const year = req.query.year ? parseInt(req.query.year as string) : undefined;
      const buildingId = req.query.buildingId as string | undefined;

      const dashboardData = await OwnerService.getOwnerDashboardData(req.user.id, month, year, buildingId);

      const response: ApiResponse = {
        success: true,
        data: dashboardData,
        message: 'Dashboard retrieved successfully',
        message_ar: 'تم استرجاع لوحة التحكم بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting owner dashboard:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve dashboard',
        message_ar: 'فشل في استرجاع لوحة التحكم',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get current owner's building details
   * GET /api/owners/me/buildings/:buildingId/details
   */
  static async getMyBuildingDetails(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'owner') {
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated as owner',
          message_ar: 'غير مصادق عليه كمالك',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      const { buildingId } = req.params;

      const buildingDetails = await OwnerService.getOwnerBuildingDetails(req.user.id, buildingId);

      if (!buildingDetails) {
        const response: ApiResponse = {
          success: false,
          message: 'Building not found or access denied',
          message_ar: 'المبنى غير موجود أو غير مصرح بالوصول',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      const response: ApiResponse = {
        success: true,
        data: buildingDetails,
        message: 'Building details retrieved successfully',
        message_ar: 'تم استرجاع تفاصيل المبنى بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting building details:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve building details',
        message_ar: 'فشل في استرجاع تفاصيل المبنى',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get current owner's audit trail
   * GET /api/owners/me/audit-trail
   */
  static async getMyAuditTrail(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'owner') {
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated as owner',
          message_ar: 'غير مصادق عليه كمالك',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      const month = req.query.month ? parseInt(req.query.month as string) : undefined;
      const year = req.query.year ? parseInt(req.query.year as string) : undefined;
      const buildingId = req.query.buildingId as string | undefined;

      const auditTrail = await OwnerService.getOwnerAuditTrail(req.user.id, month, year, buildingId);

      const response: ApiResponse = {
        success: true,
        data: auditTrail,
        message: 'Audit trail retrieved successfully',
        message_ar: 'تم استرجاع سجل التدقيق بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting audit trail:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve audit trail',
        message_ar: 'فشل في استرجاع سجل التدقيق',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get current owner's financial summary
   * GET /api/owners/me/financial-summary
   */
  static async getMyFinancialSummary(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'owner') {
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated as owner',
          message_ar: 'غير مصادق عليه كمالك',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      const month = req.query.month ? parseInt(req.query.month as string) : undefined;
      const year = req.query.year ? parseInt(req.query.year as string) : undefined;
      const buildingId = req.query.buildingId as string | undefined;

      const financialSummary = await OwnerService.getOwnerFinancialSummary(req.user.id, month, year, buildingId);

      const response: ApiResponse = {
        success: true,
        data: financialSummary,
        message: 'Financial summary retrieved successfully',
        message_ar: 'تم استرجاع الملخص المالي بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting financial summary:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve financial summary',
        message_ar: 'فشل في استرجاع الملخص المالي',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get current owner's payment receipts
   * GET /api/owners/me/receipts
   */
  static async getMyReceipts(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'owner') {
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated as owner',
          message_ar: 'غير مصادق عليه كمالك',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      const month = req.query.month ? parseInt(req.query.month as string) : undefined;
      const year = req.query.year ? parseInt(req.query.year as string) : undefined;
      const buildingId = req.query.buildingId as string | undefined;

      const receipts = await OwnerService.getOwnerReceipts(req.user.id, month, year, buildingId);

      const response: ApiResponse = {
        success: true,
        data: receipts,
        message: 'Receipts retrieved successfully',
        message_ar: 'تم استرجاع الإيصالات بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting receipts:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve receipts',
        message_ar: 'فشل في استرجاع الإيصالات',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get current owner's expense receipts
   * GET /api/owners/me/expense-receipts
   */
  static async getMyExpenseReceipts(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'owner') {
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated as owner',
          message_ar: 'غير مصادق عليه كمالك',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      const month = req.query.month ? parseInt(req.query.month as string) : undefined;
      const year = req.query.year ? parseInt(req.query.year as string) : undefined;
      const buildingId = req.query.buildingId as string | undefined;

      const expenseReceipts = await OwnerService.getOwnerExpenseReceipts(req.user.id, month, year, buildingId);

      const response: ApiResponse = {
        success: true,
        data: expenseReceipts,
        message: 'Expense receipts retrieved successfully',
        message_ar: 'تم استرجاع إيصالات المصروفات بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting expense receipts:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve expense receipts',
        message_ar: 'فشل في استرجاع إيصالات المصروفات',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get all-time lease cancellation refunds for current owner's buildings
   * GET /api/owners/me/lease-cancellation-refunds
   */
  static async getMyLeaseCancellationRefunds(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'owner') {
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated as owner',
          message_ar: 'غير مصادق عليه كمالك',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      const buildingId = req.query.buildingId as string | undefined;

      const refunds = await OwnerService.getLeaseCancellationRefundsForOwner(req.user.id, buildingId);

      const response: ApiResponse = {
        success: true,
        data: refunds,
        message: 'Lease cancellation refunds retrieved successfully',
        message_ar: 'تم استرجاع استردادات فسخ العقود بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting lease cancellation refunds:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve lease cancellation refunds',
        message_ar: 'فشل في استرجاع استردادات فسخ العقود',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get current owner's renters
   * GET /api/owners/me/renters
   */
  static async getMyRenters(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'owner') {
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated as owner',
          message_ar: 'غير مصادق عليه كمالك',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      const buildingId = req.query.buildingId as string | undefined;

      const renters = await OwnerService.getOwnerRenters(req.user.id, buildingId);

      const response: ApiResponse = {
        success: true,
        data: renters,
        message: 'Renters retrieved successfully',
        message_ar: 'تم استرجاع المستأجرين بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting renters:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve renters',
        message_ar: 'فشل في استرجاع المستأجرين',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get current owner's complaints (read-only, for buildings they own)
   * GET /api/owners/me/complaints
   */
  static async getMyComplaints(req: Request, res: Response) {
    try {
      if (!req.user || req.user.role !== 'owner') {
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated as owner',
          message_ar: 'غير مصادق عليه كمالك',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      const buildingId = req.query.buildingId as string | undefined;

      const complaints = await ComplaintService.getOwnerComplaints(req.user.id, buildingId);

      const response: ApiResponse = {
        success: true,
        data: complaints,
        message: 'Complaints retrieved successfully',
        message_ar: 'تم استرجاع الشكاوى بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting complaints:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve complaints',
        message_ar: 'فشل في استرجاع الشكاوى',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }
}

