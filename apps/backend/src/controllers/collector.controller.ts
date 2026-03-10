import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { CollectorService } from '../services/collector.service';
import { PaymentService } from '../services/payment.service';
import { DatabaseService } from '../services/database.service';
import { ApiResponse, CreateCollectorRequest, UpdateCollectorRequest, AssignBuildingsRequest, RecordCollectionRequest, CollectorDashboardResponse } from '../types';
import { AuthService } from '../services/auth.service';

export class CollectorController {
  /**
   * Get all collectors with optional month/year filter
   * GET /api/collectors?month=1&year=2024
   */
  static async getAllCollectors(req: Request, res: Response) {
    try {
      const month = req.query.month ? parseInt(req.query.month as string) : undefined;
      const year = req.query.year ? parseInt(req.query.year as string) : undefined;

      const collectors = await CollectorService.getAllCollectors(month, year);
      
      const response: ApiResponse = {
        success: true,
        data: collectors,
        message: 'Collectors retrieved successfully',
        message_ar: 'تم استرجاع المحصلين بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error getting collectors:', error);
      console.error('Error stack:', error.stack);
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        detail: error.detail,
        hint: error.hint,
      });
      
      const response: ApiResponse = {
        success: false,
        error: error.message || 'Unknown error',
        message: 'Failed to retrieve collectors',
        message_ar: 'فشل في استرجاع المحصلين',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Create a new collector
   * POST /api/collectors
   */
  static async createCollector(req: Request, res: Response) {
    try {
      const data: CreateCollectorRequest = req.body;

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

      const collector = await CollectorService.createCollector(data);
      
      const response: ApiResponse = {
        success: true,
        data: collector,
        message: 'Collector created successfully',
        message_ar: 'تم إنشاء المحصل بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error creating collector:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to create collector',
        message_ar: 'فشل في إنشاء المحصل',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Get collector by ID
   * GET /api/collectors/:id?month=1&year=2024
   */
  static async getCollectorById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const month = req.query.month ? parseInt(req.query.month as string) : undefined;
      const year = req.query.year ? parseInt(req.query.year as string) : undefined;

      const collector = await CollectorService.getCollectorById(id, month, year);
      
      if (!collector) {
        const response: ApiResponse = {
          success: false,
          message: 'Collector not found',
          message_ar: 'المحصل غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }
      
      const response: ApiResponse = {
        success: true,
        data: collector,
        message: 'Collector retrieved successfully',
        message_ar: 'تم استرجاع المحصل بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error getting collector:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve collector',
        message_ar: 'فشل في استرجاع المحصل',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Update collector
   * PUT /api/collectors/:id
   */
  static async updateCollector(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data: UpdateCollectorRequest = req.body;

      const collector = await CollectorService.updateCollector(id, data);
      
      const response: ApiResponse = {
        success: true,
        data: collector,
        message: 'Collector updated successfully',
        message_ar: 'تم تحديث المحصل بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error updating collector:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to update collector',
        message_ar: 'فشل في تحديث المحصل',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Delete collector permanently
   * DELETE /api/collectors/:id
   */
  static async deleteCollector(req: Request, res: Response) {
    try {
      const { id } = req.params;

      await CollectorService.deleteCollector(id);
      
      const response: ApiResponse = {
        success: true,
        message: 'Collector deleted successfully',
        message_ar: 'تم حذف المحصل بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error deleting collector:', error);
      
      const statusCode = error.message.includes('not found') ? 404 : 500;
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to delete collector',
        message_ar: 'فشل في حذف المحصل',
        timestamp: new Date().toISOString(),
      };
      
      res.status(statusCode).json(response);
    }
  }

  /**
   * Assign buildings to collector
   * POST /api/collectors/:id/buildings
   */
  static async assignBuildings(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data: AssignBuildingsRequest = req.body;

      if (!data.building_ids || !Array.isArray(data.building_ids)) {
        const response: ApiResponse = {
          success: false,
          message: 'building_ids array is required',
          message_ar: 'قائمة المباني مطلوبة',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      await CollectorService.assignBuildings(id, data.building_ids);
      
      const collector = await CollectorService.getCollectorById(id);
      
      const response: ApiResponse = {
        success: true,
        data: collector,
        message: 'Buildings assigned successfully',
        message_ar: 'تم تعيين المباني بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error assigning buildings:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to assign buildings',
        message_ar: 'فشل في تعيين المباني',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Unassign building from collector
   * DELETE /api/collectors/:id/buildings/:buildingId
   */
  static async unassignBuilding(req: Request, res: Response) {
    try {
      const { id, buildingId } = req.params;

      await CollectorService.unassignBuilding(id, buildingId);
      
      const collector = await CollectorService.getCollectorById(id);
      
      const response: ApiResponse = {
        success: true,
        data: collector,
        message: 'Building unassigned successfully',
        message_ar: 'تم إلغاء تعيين المبنى بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error unassigning building:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to unassign building',
        message_ar: 'فشل في إلغاء تعيين المبنى',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Get collector statistics
   * GET /api/collectors/:id/stats?month=1&year=2024
   */
  static async getCollectorStats(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const month = req.query.month ? parseInt(req.query.month as string) : undefined;
      const year = req.query.year ? parseInt(req.query.year as string) : undefined;

      const stats = await CollectorService.getCollectorStats(id, month, year);
      
      const response: ApiResponse = {
        success: true,
        data: stats,
        message: 'Statistics retrieved successfully',
        message_ar: 'تم استرجاع الإحصائيات بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error getting collector stats:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve statistics',
        message_ar: 'فشل في استرجاع الإحصائيات',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Get current collector's assigned buildings
   * GET /api/collectors/me/buildings
   */
  static async getMyBuildings(req: Request, res: Response) {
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

      const buildings = await CollectorService.getCollectorBuildings(req.user.id);

      const response: ApiResponse = {
        success: true,
        data: buildings,
        message: 'Buildings retrieved successfully',
        message_ar: 'تم استرجاع المباني بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting collector buildings:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve buildings',
        message_ar: 'فشل في استرجاع المباني',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get current collector's units with renters
   * GET /api/collectors/me/units?month=1&year=2024&building_id=uuid
   */
  static async getMyUnits(req: Request, res: Response) {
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

      const month = req.query.month ? parseInt(req.query.month as string) : undefined;
      const year = req.query.year ? parseInt(req.query.year as string) : undefined;
      let buildingId = req.query.building_id as string | undefined;

      if (buildingId) {
        const buildings = await CollectorService.getCollectorBuildings(req.user.id);
        const allowed = buildings.some((b) => b.id === buildingId);
        if (!allowed) {
          const response: ApiResponse = {
            success: false,
            message: 'Building not assigned to this collector',
            message_ar: 'المبنى غير معين لهذا المحصل',
            timestamp: new Date().toISOString(),
          };
          return res.status(403).json(response);
        }
      }

      const units = await CollectorService.getCollectorUnitsAndRenters(req.user.id, month, year, buildingId);

      const response: ApiResponse = {
        success: true,
        data: units,
        message: 'Units retrieved successfully',
        message_ar: 'تم استرجاع الوحدات بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting collector units:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve units',
        message_ar: 'فشل في استرجاع الوحدات',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get current collector's dashboard
   * GET /api/collectors/me/dashboard?month=1&year=2024&building_id=uuid
   */
  static async getMyDashboard(req: Request, res: Response) {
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

      const now = new Date();
      const month = req.query.month ? parseInt(req.query.month as string) : now.getMonth() + 1;
      const year = req.query.year ? parseInt(req.query.year as string) : now.getFullYear();
      let buildingId = req.query.building_id as string | undefined;

      if (buildingId) {
        const buildings = await CollectorService.getCollectorBuildings(req.user.id);
        const allowed = buildings.some((b) => b.id === buildingId);
        if (!allowed) {
          const response: ApiResponse = {
            success: false,
            message: 'Building not assigned to this collector',
            message_ar: 'المبنى غير معين لهذا المحصل',
            timestamp: new Date().toISOString(),
          };
          return res.status(403).json(response);
        }
      }

      // Get units
      const units = await CollectorService.getCollectorUnitsAndRenters(req.user.id, month, year, buildingId);

      // Get stats
      const stats = await CollectorService.getCollectorStats(req.user.id, month, year, buildingId);

      // Get expected collection
      const { total_expected_collection } = await CollectorService.getCollectorOwnersAndExpectedCollection(req.user.id, buildingId);

      const dashboard: CollectorDashboardResponse = {
        stats: {
          total_expected_collection,
          total_collected_amount: stats.total_collections_amount,
          remaining_amount: total_expected_collection - stats.total_collections_amount,
          collection_count: stats.total_collections_count,
        },
        units,
      };

      const response: ApiResponse = {
        success: true,
        data: dashboard,
        message: 'Dashboard retrieved successfully',
        message_ar: 'تم استرجاع لوحة التحكم بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting collector dashboard:', error);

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
   * Record a payment collection
   * POST /api/collectors/me/collections
   */
  static async recordCollection(req: Request, res: Response) {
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

      const data: RecordCollectionRequest = req.body;

      // Validate required fields
      if (!data.lease_id || !data.amount || !data.payment_method || !data.period_month || !data.period_year) {
        const response: ApiResponse = {
          success: false,
          message: 'lease_id, amount, payment_method, period_month, and period_year are required',
          message_ar: 'معرف العقد والمبلغ وطريقة الدفع والشهر والسنة مطلوبة',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Get collector name
      const user = await AuthService.getUserById(req.user.id);
      if (!user || !user.name) {
        const response: ApiResponse = {
          success: false,
          message: 'Collector information not found',
          message_ar: 'معلومات المحصل غير موجودة',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      // Record collection
      const result = await PaymentService.recordCollection(
        data.lease_id,
        data.amount,
        data.payment_method,
        req.user.id,
        user.name,
        data.period_month,
        data.period_year,
        data.notes
      );
      
      const response: ApiResponse = {
        success: true,
        data: {
          payment: result.payment,
          receipt: result.receipt,
          transaction_id: result.transaction_id,
        },
        message: 'Collection recorded successfully',
        message_ar: 'تم تسجيل التحصيل بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error recording collection:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to record collection',
        message_ar: 'فشل في تسجيل التحصيل',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Record a payment collection (admin only - supports advance payments)
   * POST /api/admin/collections
   */
  static async recordAdminCollection(req: Request, res: Response) {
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

      const data: RecordCollectionRequest = req.body;

      // Validate required fields
      if (!data.lease_id || !data.amount || !data.payment_method || !data.period_month || !data.period_year) {
        const response: ApiResponse = {
          success: false,
          message: 'lease_id, amount, payment_method, period_month, and period_year are required',
          message_ar: 'معرف العقد والمبلغ وطريقة الدفع والشهر والسنة مطلوبة',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Get admin user name
      const user = await AuthService.getUserById(req.user.id);
      const adminName = user?.name || 'Admin';

      let result;

      // Check if this is an advance payment
      if (data.is_advance_payment && data.advance_period_months && data.advance_period_months > 1) {
        // Validate advance payment fields
        if (!data.advance_start_month || !data.advance_start_year) {
          const response: ApiResponse = {
            success: false,
            message: 'advance_start_month and advance_start_year are required for advance payments',
            message_ar: 'شهر وسنة البداية مطلوبة للدفع المسبق',
            timestamp: new Date().toISOString(),
          };
          return res.status(400).json(response);
        }

        // Record advance collection
        result = await PaymentService.recordAdvanceCollection(
          data.lease_id,
          data.amount,
          data.payment_method,
          req.user.id, // Admin user ID
          adminName,
          data.advance_start_month,
          data.advance_start_year,
          data.advance_period_months,
          data.notes
        );
      } else {
        // Regular collection
        result = await PaymentService.recordCollection(
          data.lease_id,
          data.amount,
          data.payment_method,
          req.user.id,
          adminName,
          data.period_month,
          data.period_year,
          data.notes
        );
      }
      
      const response: ApiResponse = {
        success: true,
        data: {
          payment: result.payment,
          receipt: result.receipt,
          transaction_id: result.transaction_id,
          future_payments: (result as any).future_payments || [],
        },
        message: 'Collection recorded successfully',
        message_ar: 'تم تسجيل التحصيل بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error recording admin collection:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to record collection',
        message_ar: 'فشل في تسجيل التحصيل',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Record an insurance payment collection (admin only)
   * POST /api/collectors/admin/insurance-payment
   */
  static async recordInsurancePayment(req: Request, res: Response) {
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

      const { lease_id, amount, payment_method, notes } = req.body;

      // Validate required fields
      if (!lease_id || !amount || !payment_method) {
        const response: ApiResponse = {
          success: false,
          message: 'lease_id, amount, and payment_method are required',
          message_ar: 'معرف العقد والمبلغ وطريقة الدفع مطلوبة',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Validate payment_method
      if (!['cash', 'bank_transfer', 'check'].includes(payment_method)) {
        const response: ApiResponse = {
          success: false,
          message: 'Invalid payment_method. Must be cash, bank_transfer, or check',
          message_ar: 'طريقة الدفع غير صحيحة',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Get admin user name
      const user = await AuthService.getUserById(req.user.id);
      const adminName = user?.name || 'Admin';

      // Record insurance payment
      const result = await PaymentService.recordInsurancePayment(
        lease_id,
        amount,
        payment_method,
        req.user.id,
        adminName,
        notes
      );
      
      const response: ApiResponse = {
        success: true,
        data: {
          payment: result.payment,
          receipt: result.receipt,
          transaction_id: result.transaction_id,
        },
        message: 'Insurance payment recorded successfully',
        message_ar: 'تم تسجيل دفع التأمين بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error recording insurance payment:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to record insurance payment',
        message_ar: 'فشل في تسجيل دفع التأمين',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Get receipts for a lease
   * GET /api/collectors/me/receipts/:leaseId
   */
  static async getReceiptsByLease(req: Request, res: Response) {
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

      const { leaseId } = req.params;
      const receipts = await PaymentService.getReceiptsByLeaseId(leaseId);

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
   * Update current collector's profile
   * PUT /api/collectors/me/profile
   */
  static async updateMyProfile(req: Request, res: Response) {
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

      const data: { name?: string; phone?: string } = {};
      if (req.body.name !== undefined) data.name = req.body.name;
      if (req.body.phone !== undefined) data.phone = req.body.phone;

      if (Object.keys(data).length === 0) {
        const response: ApiResponse = {
          success: false,
          message: 'No fields to update',
          message_ar: 'لا توجد حقول للتحديث',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const collector = await CollectorService.updateCollector(req.user.id, data as UpdateCollectorRequest);

      const response: ApiResponse = {
        success: true,
        data: collector,
        message: 'Profile updated successfully',
        message_ar: 'تم تحديث الملف الشخصي بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error updating collector profile:', error);
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to update profile',
        message_ar: 'فشل في تحديث الملف الشخصي',
        timestamp: new Date().toISOString(),
      };
      res.status(500).json(response);
    }
  }

  /**
   * Change current collector's password
   * PUT /api/collectors/me/password
   */
  static async changeMyPassword(req: Request, res: Response) {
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

      const { current_password, new_password } = req.body;

      const userResult = await DatabaseService.query<{ password_hash: string }>(
        'SELECT password_hash FROM users WHERE id = $1 AND role = $2',
        [req.user.id, 'collector']
      );

      if (userResult.rows.length === 0) {
        const response: ApiResponse = {
          success: false,
          message: 'Collector not found',
          message_ar: 'المحصل غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      const passwordMatch = await bcrypt.compare(current_password, userResult.rows[0].password_hash);
      if (!passwordMatch) {
        const response: ApiResponse = {
          success: false,
          message: 'Current password is incorrect',
          message_ar: 'كلمة المرور الحالية غير صحيحة',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      await CollectorService.updateCollector(req.user.id, { password: new_password } as UpdateCollectorRequest);

      const response: ApiResponse = {
        success: true,
        message: 'Password changed successfully',
        message_ar: 'تم تغيير كلمة المرور بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error changing collector password:', error);
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to change password',
        message_ar: 'فشل في تغيير كلمة المرور',
        timestamp: new Date().toISOString(),
      };
      res.status(500).json(response);
    }
  }

  /**
   * Get all receipts for a collector (admin only)
   * GET /api/admin/collectors/:id/receipts?month=1&year=2024
   */
  static async getCollectorReceipts(req: Request, res: Response) {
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
      const month = req.query.month ? parseInt(req.query.month as string) : undefined;
      const year = req.query.year ? parseInt(req.query.year as string) : undefined;

      const receipts = await CollectorService.getCollectorReceipts(id, month, year);

      const response: ApiResponse = {
        success: true,
        data: receipts,
        message: 'Receipts retrieved successfully',
        message_ar: 'تم استرجاع الإيصالات بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting collector receipts:', error);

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
   * Get all receipts from all collectors (admin only)
   * GET /api/admin/collectors/receipts?month=1&year=2024&collectorId=xxx
   */
  static async getAllCollectorReceipts(req: Request, res: Response) {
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

      const month = req.query.month ? parseInt(req.query.month as string) : undefined;
      const year = req.query.year ? parseInt(req.query.year as string) : undefined;
      const collectorId = req.query.collectorId as string | undefined;

      const receipts = await CollectorService.getAllCollectorReceipts(month, year, collectorId);

      const response: ApiResponse = {
        success: true,
        data: receipts,
        message: 'All collector receipts retrieved successfully',
        message_ar: 'تم استرجاع جميع إيصالات المحصلين بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting all collector receipts:', error);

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
   * Get expenses for a collector grouped by building (admin only)
   * GET /api/admin/collectors/:id/expenses
   */
  static async getCollectorExpenses(req: Request, res: Response) {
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
      const expenses = await CollectorService.getCollectorExpensesByBuilding(id);

      const response: ApiResponse = {
        success: true,
        data: expenses,
        message: 'Expenses retrieved successfully',
        message_ar: 'تم استرجاع المصروفات بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting collector expenses:', error);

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
   * Get activity log for a collector (admin only)
   * GET /api/admin/collectors/:id/activities?month=1&year=2024
   */
  static async getCollectorActivities(req: Request, res: Response) {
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
      const month = req.query.month ? parseInt(req.query.month as string) : undefined;
      const year = req.query.year ? parseInt(req.query.year as string) : undefined;

      const activities = await CollectorService.getCollectorActivities(id, month, year);

      const response: ApiResponse = {
        success: true,
        data: activities,
        message: 'Activities retrieved successfully',
        message_ar: 'تم استرجاع الأنشطة بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting collector activities:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve activities',
        message_ar: 'فشل في استرجاع الأنشطة',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get all unique owners from the collector's managed buildings
   * GET /api/collectors/me/owners
   * Auth: Collector only
   */
  static async getMyOwners(req: Request, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Not authenticated',
          message_ar: 'غير مصادق عليه',
          timestamp: new Date().toISOString(),
        });
      }

      const query = `
        SELECT DISTINCT
          u.id,
          u.name,
          b.id AS building_id,
          b.name_ar AS building_name
        FROM collector_buildings cb
        INNER JOIN buildings b ON b.id = cb.building_id
        INNER JOIN building_owners bo ON bo.building_id = b.id
        INNER JOIN users u ON u.id = bo.owner_id AND u.role = 'owner'
        WHERE cb.collector_id = $1
        ORDER BY u.name ASC
      `;

      const result = await DatabaseService.query(query, [req.user.id]);

      res.json({
        success: true,
        data: result.rows,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('Error getting collector owners:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to retrieve owners',
        message_ar: 'فشل في استرجاع الملاك',
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Get building-level statistics for a collector (admin only)
   * GET /api/admin/collectors/:id/buildings/stats?month=1&year=2024
   */
  static async getCollectorBuildingStats(req: Request, res: Response) {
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
      const month = req.query.month ? parseInt(req.query.month as string) : undefined;
      const year = req.query.year ? parseInt(req.query.year as string) : undefined;

      const stats = await CollectorService.getBuildingStatsForCollector(id, month, year);

      const response: ApiResponse = {
        success: true,
        data: stats,
        message: 'Building stats retrieved successfully',
        message_ar: 'تم استرجاع إحصائيات المباني بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting building stats:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve building stats',
        message_ar: 'فشل في استرجاع إحصائيات المباني',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  static async getCollectorsWithSalary(req: Request, res: Response) {
    try {
      const { building_id } = req.query;
      const data = await CollectorService.getCollectorsWithSalary(building_id as string | undefined);
      res.json({ success: true, data, timestamp: new Date().toISOString() });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message, timestamp: new Date().toISOString() });
    }
  }

  static async setCollectorBuildingSalary(req: Request, res: Response) {
    try {
      const { id, buildingId } = req.params;
      const { monthly_salary } = req.body;
      const salary = monthly_salary === 0 ? null : monthly_salary;
      await CollectorService.setCollectorBuildingSalary(id, buildingId, salary);
      res.json({ success: true, timestamp: new Date().toISOString() });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message, timestamp: new Date().toISOString() });
    }
  }

  static async payCollectorSalary(req: Request, res: Response) {
    try {
      const adminId = (req as any).user?.id;
      const { id, buildingId } = req.params;
      const { year, month, notes } = req.body;
      const payment = await CollectorService.payCollectorSalary(id, buildingId, year, month, adminId, notes);
      res.status(201).json({ success: true, data: payment, timestamp: new Date().toISOString() });
    } catch (error: any) {
      if (error.code === '23505' || error.message?.includes('duplicate key')) {
        return res.status(409).json({ success: false, error: 'Salary for this month is already paid', timestamp: new Date().toISOString() });
      }
      res.status(500).json({ success: false, error: error.message, timestamp: new Date().toISOString() });
    }
  }

  static async payBatchCollectorSalaries(req: Request, res: Response) {
    try {
      const adminId = (req as any).user?.id;
      const { id } = req.params;
      const { year, month, notes } = req.body;
      const result = await CollectorService.payAllBuildingCollectorSalaries(id, year, month, adminId, notes);
      res.status(201).json({ success: true, data: result, timestamp: new Date().toISOString() });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message, timestamp: new Date().toISOString() });
    }
  }

  static async payBatchAllCollectorSalaries(req: Request, res: Response) {
    try {
      const adminId = (req as any).user?.id;
      const { year, month, notes, exclude_collector_ids } = req.body;
      const result = await CollectorService.payBatchAllCollectors(
        year,
        month,
        Array.isArray(exclude_collector_ids) ? exclude_collector_ids : [],
        adminId,
        notes
      );
      res.status(201).json({ success: true, data: result, timestamp: new Date().toISOString() });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message, timestamp: new Date().toISOString() });
    }
  }

  static async getCollectorSalaryPayments(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { building_id } = req.query;
      const payments = await CollectorService.getCollectorSalaryPayments(id, building_id as string | undefined);
      res.json({ success: true, data: payments, timestamp: new Date().toISOString() });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message, timestamp: new Date().toISOString() });
    }
  }
}

