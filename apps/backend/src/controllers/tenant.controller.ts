import { Request, Response } from 'express';
import { RenterService } from '../services/renter.service';
import { PaymentService } from '../services/payment.service';
import { BuildingRulesService } from '../services/building-rules.service';
import { DatabaseService } from '../services/database.service';
import { ApiResponse, TenantDashboard, TenantPaymentHistory } from '../types';
import bcrypt from 'bcryptjs';

export class TenantController {
  /**
   * Get tenant dashboard data
   * GET /api/tenant/dashboard
   */
  static async getDashboard(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        const response: ApiResponse = {
          success: false,
          message: 'User not authenticated',
          message_ar: 'المستخدم غير مسجل الدخول',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      // Get renter by user_id
      const renter = await RenterService.getRenterByUserId(userId);
      if (!renter) {
        const response: ApiResponse = {
          success: false,
          message: 'Tenant not found',
          message_ar: 'المستأجر غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      // Get active lease
      const leaseQuery = `
        SELECT l.*, 
               u.id as unit_id, u.floor_id, u.building_id, u.unit_number, u.unit_display_name, 
               u.unit_type, u.unit_type_ar, u.area_sqm, u.bedrooms, u.bathrooms,
               u.description as unit_description, u.description_ar as unit_description_ar,
               u.position_x, u.position_y, u.width, u.height,
               u.created_at as unit_created_at, u.updated_at as unit_updated_at,
               f.floor_number,
               b.id as building_id, b.name as building_name, b.name_ar as building_name_ar,
               b.address as building_address, b.address_ar as building_address_ar,
               b.total_floors as building_total_floors,
               b.description as building_description, b.description_ar as building_description_ar,
               b.created_at as building_created_at, b.updated_at as building_updated_at
        FROM leases l
        INNER JOIN units u ON l.unit_id = u.id
        INNER JOIN floors f ON u.floor_id = f.id
        INNER JOIN buildings b ON u.building_id = b.id
        WHERE l.renter_id = $1 AND l.status = 'active'
        ORDER BY l.created_at DESC
        LIMIT 1
      `;
      const leaseResult = await DatabaseService.query(leaseQuery, [renter.id]);
      const lease = leaseResult.rows[0] || null;

      // Get current/next payment
      let currentPayment: { id: any; amount: number; due_date: any; status: any; status_ar: any; days_remaining: number } | null = null;
      let daysUntilNextPayment: number | null = null;
      let nextPaymentDueDate: any = null;

      if (lease) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Get next pending payment
        const paymentQuery = `
          SELECT * FROM payments
          WHERE lease_id = $1 
            AND status IN ('pending', 'partial', 'overdue', 'partial_overdue')
          ORDER BY due_date ASC
          LIMIT 1
        `;
        const paymentResult = await DatabaseService.query(paymentQuery, [lease.id]);
        
        if (paymentResult.rows[0]) {
          const payment = paymentResult.rows[0];
          const dueDate = new Date(payment.due_date);
          dueDate.setHours(0, 0, 0, 0);
          
          const diffTime = dueDate.getTime() - today.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          currentPayment = {
            id: payment.id,
            amount: parseFloat(payment.amount),
            due_date: payment.due_date,
            status: payment.status,
            status_ar: payment.status_ar,
            days_remaining: diffDays,
          };
          
          daysUntilNextPayment = diffDays;
          nextPaymentDueDate = payment.due_date;
        }
      }

      const dashboard: TenantDashboard = {
        renter,
        lease: lease ? {
          id: lease.id,
          unit_id: lease.unit_id,
          renter_id: lease.renter_id,
          rent_amount: parseFloat(lease.rent_amount),
          rent_type: lease.rent_type,
          rent_type_ar: lease.rent_type_ar,
          security_deposit: parseFloat(lease.security_deposit || '0'),
          insurance_amount: parseFloat(lease.insurance_amount || '0'),
          lease_start_date: lease.lease_start_date,
          lease_end_date: lease.lease_end_date,
          payment_day: lease.payment_day,
          status: lease.status,
          status_ar: lease.status_ar,
          contract_file: lease.contract_file,
          notes: lease.notes,
          notes_ar: lease.notes_ar,
          created_at: lease.created_at,
          updated_at: lease.updated_at,
          renter: renter as any, // RenterResponse has string profile_picture, LeaseWithRenter expects Buffer
          unit: {
            id: lease.unit_id,
            floor_id: lease.floor_id,
            building_id: lease.building_id,
            unit_number: lease.unit_number,
            unit_display_name: lease.unit_display_name,
            unit_type: lease.unit_type,
            unit_type_ar: lease.unit_type_ar,
            area_sqm: lease.area_sqm ? parseFloat(lease.area_sqm) : undefined,
            bedrooms: lease.bedrooms,
            bathrooms: lease.bathrooms,
            description: lease.description,
            description_ar: lease.description_ar,
            position_x: lease.position_x,
            position_y: lease.position_y,
            width: lease.width,
            height: lease.height,
            created_at: lease.unit_created_at,
            updated_at: lease.unit_updated_at,
          },
        } as any : undefined,
        unit: lease ? {
          id: lease.unit_id,
          floor_id: lease.floor_id,
          building_id: lease.building_id,
          unit_number: lease.unit_number,
          unit_display_name: lease.unit_display_name,
          unit_type: lease.unit_type,
          unit_type_ar: lease.unit_type_ar,
          area_sqm: lease.area_sqm ? parseFloat(lease.area_sqm) : undefined,
          bedrooms: lease.bedrooms,
          bathrooms: lease.bathrooms,
          description: lease.description,
          description_ar: lease.description_ar,
          position_x: lease.position_x,
          position_y: lease.position_y,
          width: lease.width,
          height: lease.height,
          created_at: lease.unit_created_at,
          updated_at: lease.unit_updated_at,
        } : undefined,
        building: lease ? {
          id: lease.building_id,
          name: lease.building_name,
          name_ar: lease.building_name_ar,
          address: lease.building_address,
          address_ar: lease.building_address_ar,
          total_floors: lease.building_total_floors,
          description: lease.building_description,
          description_ar: lease.building_description_ar,
          created_at: lease.building_created_at,
          updated_at: lease.building_updated_at,
        } : undefined,
        current_payment: currentPayment || undefined,
        next_payment_due_date: nextPaymentDueDate || undefined,
        days_until_next_payment: daysUntilNextPayment ?? undefined,
      };

      const response: ApiResponse<TenantDashboard> = {
        success: true,
        data: dashboard,
        message: 'Dashboard data retrieved successfully',
        message_ar: 'تم جلب بيانات لوحة التحكم بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting tenant dashboard:', error);
      const response: ApiResponse = {
        success: false,
        message: 'Failed to retrieve dashboard data',
        message_ar: 'فشل في جلب بيانات لوحة التحكم',
        timestamp: new Date().toISOString(),
      };
      res.status(500).json(response);
    }
  }

  /**
   * Get tenant payment history grouped by month
   * GET /api/tenant/payments
   */
  static async getPaymentHistory(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        const response: ApiResponse = {
          success: false,
          message: 'User not authenticated',
          message_ar: 'المستخدم غير مسجل الدخول',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      // Get renter by user_id
      const renter = await RenterService.getRenterByUserId(userId);
      if (!renter) {
        const response: ApiResponse = {
          success: false,
          message: 'Tenant not found',
          message_ar: 'المستأجر غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      // Get active lease
      const leaseQuery = `
        SELECT id FROM leases
        WHERE renter_id = $1 AND status = 'active'
        ORDER BY created_at DESC
        LIMIT 1
      `;
      const leaseResult = await DatabaseService.query(leaseQuery, [renter.id]);
      const leaseId = leaseResult.rows[0]?.id;

      if (!leaseId) {
        const response: ApiResponse<TenantPaymentHistory[]> = {
          success: true,
          data: [],
          message: 'No payments found',
          message_ar: 'لا توجد مدفوعات',
          timestamp: new Date().toISOString(),
        };
        return res.json(response);
      }

      // Get all payments grouped by month
      // Include receipt.id to create unique entries for partial payments
      const paymentsQuery = `
        SELECT 
          p.*,
          r.id as receipt_id,
          r.receipt_number,
          r.receipt_data,
          r.amount as receipt_amount,
          EXTRACT(MONTH FROM p.period_start) as month,
          EXTRACT(YEAR FROM p.period_start) as year
        FROM payments p
        LEFT JOIN receipts r ON r.payment_id = p.id
        WHERE p.lease_id = $1
        ORDER BY p.period_start DESC, r.created_at DESC
      `;
      const paymentsResult = await DatabaseService.query(paymentsQuery, [leaseId]);
      
      // Group by month
      const monthMap = new Map<string, TenantPaymentHistory>();
      const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 
                         'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
      const monthNamesEn = ['January', 'February', 'March', 'April', 'May', 'June',
                           'July', 'August', 'September', 'October', 'November', 'December'];

      // Track processed payment-receipt combinations to avoid duplicates
      const processedEntries = new Set<string>();
      // Track payment IDs per month to avoid double-counting total_amount
      const paymentIdsByMonth = new Map<string, Set<string>>();

      paymentsResult.rows.forEach((row: any) => {
        // For promotional payments, only include the one with a receipt
        if (row.payment_method === 'promotional' && !row.receipt_number) {
          return; // Skip promotional payments without receipts
        }

        const month = parseInt(row.month);
        const year = parseInt(row.year);
        const key = `${year}-${month}`;

        if (!monthMap.has(key)) {
          monthMap.set(key, {
            month,
            year,
            month_name: monthNamesEn[month - 1],
            month_name_ar: monthNames[month - 1],
            payments: [],
            total_amount: 0,
            total_paid: 0,
          });
          paymentIdsByMonth.set(key, new Set<string>());
        }

        const monthData = monthMap.get(key)!;
        let receiptData: any = null;
        if (row.receipt_data) {
          receiptData = typeof row.receipt_data === 'string' ? JSON.parse(row.receipt_data) : row.receipt_data;
        }
        
        // Create unique identifier for this payment-receipt combination
        const entryKey = row.receipt_id 
          ? `${row.id}-${row.receipt_id}` 
          : `${row.id}-no-receipt`;
        
        // Skip if we've already processed this entry
        if (processedEntries.has(entryKey)) {
          return;
        }
        processedEntries.add(entryKey);
        
        // For promotional payments, use the total amount from receipt_data
        const isPromotional = row.payment_method === 'promotional' && receiptData?.is_promotional;
        
        // Payment amount is the total due for this payment period
        const paymentAmount = isPromotional && receiptData?.amount 
          ? parseFloat(receiptData.amount.toString())
          : parseFloat(row.amount);
        
        // Paid amount: if there's a receipt, use the receipt amount (for partial payments)
        // Otherwise, use the payment's paid_amount (for payments without receipts yet)
        let paidAmount = 0;
        if (row.receipt_id && row.receipt_amount) {
          // Use receipt amount for this specific receipt (partial payment)
          paidAmount = parseFloat(row.receipt_amount.toString());
        } else if (receiptData?.amount) {
          // Fallback to receipt_data amount
          paidAmount = parseFloat(receiptData.amount.toString());
        } else if (isPromotional && receiptData?.amount) {
          paidAmount = parseFloat(receiptData.amount.toString());
        } else {
          // No receipt yet, use payment's current paid_amount
          paidAmount = parseFloat(row.paid_amount || '0');
        }
        
        monthData.payments.push({
          id: row.id,
          amount: paymentAmount,
          paid_amount: paidAmount,
          status: row.status,
          status_ar: row.status_ar,
          payment_date: row.payment_date,
          due_date: row.due_date,
          receipt_number: row.receipt_number,
          payment_method: row.payment_method,
          receipt_data: receiptData,
          receipt_id: row.receipt_id || undefined,
        });
        
        // Add payment amount only once per payment per month
        const processedPaymentIds = paymentIdsByMonth.get(key)!;
        if (!processedPaymentIds.has(row.id)) {
          monthData.total_amount += paymentAmount;
          processedPaymentIds.add(row.id);
        }
        
        // Add receipt amount (or paid_amount) to total_paid
        monthData.total_paid += paidAmount;
      });

      const paymentHistory = Array.from(monthMap.values()).sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.month - a.month;
      });

      const response: ApiResponse<TenantPaymentHistory[]> = {
        success: true,
        data: paymentHistory,
        message: 'Payment history retrieved successfully',
        message_ar: 'تم جلب سجل المدفوعات بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting payment history:', error);
      const response: ApiResponse = {
        success: false,
        message: 'Failed to retrieve payment history',
        message_ar: 'فشل في جلب سجل المدفوعات',
        timestamp: new Date().toISOString(),
      };
      res.status(500).json(response);
    }
  }

  /**
   * Get payment receipt details
   * GET /api/tenant/payments/:id/receipt?receipt_id=xxx
   */
  static async getPaymentReceipt(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      const paymentId = req.params.id;
      const receiptId = req.query.receipt_id as string | undefined;

      if (!userId) {
        const response: ApiResponse = {
          success: false,
          message: 'User not authenticated',
          message_ar: 'المستخدم غير مسجل الدخول',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      // Verify payment belongs to tenant
      const renter = await RenterService.getRenterByUserId(userId);
      if (!renter) {
        const response: ApiResponse = {
          success: false,
          message: 'Tenant not found',
          message_ar: 'المستأجر غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      const verifyQuery = `
        SELECT p.* FROM payments p
        INNER JOIN leases l ON p.lease_id = l.id
        WHERE p.id = $1 AND l.renter_id = $2
      `;
      const verifyResult = await DatabaseService.query(verifyQuery, [paymentId, renter.id]);
      
      if (verifyResult.rows.length === 0) {
        const response: ApiResponse = {
          success: false,
          message: 'Payment not found or access denied',
          message_ar: 'الدفعة غير موجودة أو غير مسموح بالوصول',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      // Get receipt - use receipt_id if provided, otherwise get the most recent one
      let receiptQuery: string;
      let receiptParams: any[];
      
      if (receiptId) {
        // Get specific receipt by receipt_id, but verify it belongs to this payment
        receiptQuery = `
          SELECT * FROM receipts
          WHERE id = $1 AND payment_id = $2
        `;
        receiptParams = [receiptId, paymentId];
      } else {
        // Get most recent receipt for this payment
        receiptQuery = `
          SELECT * FROM receipts
          WHERE payment_id = $1
          ORDER BY created_at DESC
          LIMIT 1
        `;
        receiptParams = [paymentId];
      }
      
      const receiptResult = await DatabaseService.query(receiptQuery, receiptParams);

      if (receiptResult.rows.length === 0) {
        const response: ApiResponse = {
          success: false,
          message: 'Receipt not found',
          message_ar: 'الإيصال غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      const receiptRow = receiptResult.rows[0];
      
      // Get unit and lease information separately
      const unitInfoQuery = `
        SELECT 
          l.id as lease_id,
          l.rent_amount,
          p.payment_type,
          p.payment_type_ar,
          u.unit_number,
          u.unit_type_ar,
          f.floor_number,
          b.name_ar as building_name_ar,
          ren.name as renter_name,
          ren.phone as renter_phone
        FROM payments p
        INNER JOIN leases l ON p.lease_id = l.id
        LEFT JOIN units u ON l.unit_id = u.id
        LEFT JOIN floors f ON u.floor_id = f.id
        LEFT JOIN buildings b ON u.building_id = b.id
        LEFT JOIN renters ren ON l.renter_id = ren.id
        WHERE p.id = $1
        LIMIT 1
      `;
      const unitInfoResult = await DatabaseService.query(unitInfoQuery, [paymentId]);
      const unitRow = unitInfoResult.rows[0] || {};

      const receipt = {
        id: receiptRow.id,
        payment_id: receiptRow.payment_id,
        receipt_number: receiptRow.receipt_number,
        receipt_type: receiptRow.receipt_type,
        amount: receiptRow.amount,
        collector_name: receiptRow.collector_name,
        collector_name_ar: receiptRow.collector_name_ar,
        issued_date: receiptRow.issued_date,
        receipt_data: typeof receiptRow.receipt_data === 'string' ? JSON.parse(receiptRow.receipt_data) : receiptRow.receipt_data,
        unit: {
          lease: {
            id: unitRow.lease_id,
            rent_amount: unitRow.rent_amount,
            payment_type: unitRow.payment_type,
            payment_type_ar: unitRow.payment_type_ar,
          },
          renter: {
            name: unitRow.renter_name || null,
            phone: unitRow.renter_phone || null,
          },
          unit_number: unitRow.unit_number || '',
          unit_type_ar: unitRow.unit_type_ar || null,
          floor_number: unitRow.floor_number || null,
          building_name_ar: unitRow.building_name_ar || null,
        },
      };

      const response: ApiResponse = {
        success: true,
        data: receipt,
        message: 'Receipt retrieved successfully',
        message_ar: 'تم جلب الإيصال بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting payment receipt:', error);
      const response: ApiResponse = {
        success: false,
        message: 'Failed to retrieve receipt',
        message_ar: 'فشل في جلب الإيصال',
        timestamp: new Date().toISOString(),
      };
      res.status(500).json(response);
    }
  }

  /**
   * Get building rules for tenant's building
   * GET /api/tenant/building-rules
   */
  static async getBuildingRules(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        const response: ApiResponse = {
          success: false,
          message: 'User not authenticated',
          message_ar: 'المستخدم غير مسجل الدخول',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      // Get renter by user_id
      const renter = await RenterService.getRenterByUserId(userId);
      if (!renter) {
        const response: ApiResponse = {
          success: false,
          message: 'Tenant not found',
          message_ar: 'المستأجر غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      // Get building_id from active lease
      const leaseQuery = `
        SELECT u.building_id
        FROM leases l
        INNER JOIN units u ON l.unit_id = u.id
        WHERE l.renter_id = $1 AND l.status = 'active'
        ORDER BY l.created_at DESC
        LIMIT 1
      `;
      const leaseResult = await DatabaseService.query(leaseQuery, [renter.id]);
      const buildingId = leaseResult.rows[0]?.building_id;

      if (!buildingId) {
        const response: ApiResponse = {
          success: true,
          data: [],
          message: 'No building rules found',
          message_ar: 'لا توجد قواعد للمبنى',
          timestamp: new Date().toISOString(),
        };
        return res.json(response);
      }

      const rules = await BuildingRulesService.getRulesByBuildingId(buildingId);

      const response: ApiResponse = {
        success: true,
        data: rules,
        message: 'Building rules retrieved successfully',
        message_ar: 'تم جلب قواعد المبنى بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting building rules:', error);
      const response: ApiResponse = {
        success: false,
        message: 'Failed to retrieve building rules',
        message_ar: 'فشل في جلب قواعد المبنى',
        timestamp: new Date().toISOString(),
      };
      res.status(500).json(response);
    }
  }

  /**
   * Get tenant profile
   * GET /api/tenant/profile
   */
  static async getProfile(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        const response: ApiResponse = {
          success: false,
          message: 'User not authenticated',
          message_ar: 'المستخدم غير مسجل الدخول',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      // Get renter by user_id
      const renter = await RenterService.getRenterByUserId(userId);
      if (!renter) {
        const response: ApiResponse = {
          success: false,
          message: 'Tenant not found',
          message_ar: 'المستأجر غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      const response: ApiResponse = {
        success: true,
        data: renter,
        message: 'Profile retrieved successfully',
        message_ar: 'تم جلب الملف الشخصي بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting tenant profile:', error);
      const response: ApiResponse = {
        success: false,
        message: 'Failed to retrieve profile',
        message_ar: 'فشل في جلب الملف الشخصي',
        timestamp: new Date().toISOString(),
      };
      res.status(500).json(response);
    }
  }

  /**
   * Update tenant profile
   * PUT /api/tenant/profile
   */
  static async updateProfile(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        const response: ApiResponse = {
          success: false,
          message: 'User not authenticated',
          message_ar: 'المستخدم غير مسجل الدخول',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      // Get renter by user_id
      const renter = await RenterService.getRenterByUserId(userId);
      if (!renter) {
        const response: ApiResponse = {
          success: false,
          message: 'Tenant not found',
          message_ar: 'المستأجر غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      // Build update data
      const updateData: any = {};

      // Handle text fields
      if (req.body.name !== undefined) {
        updateData.name = req.body.name;
      }
      if (req.body.phone !== undefined) {
        updateData.phone = req.body.phone;
      }
      if (req.body.email !== undefined) {
        updateData.email = req.body.email;
      }

      // Handle profile picture upload
      if (req.file) {
        // Convert buffer to base64 string with data URI prefix
        const base64Image = req.file.buffer.toString('base64');
        const mimeType = req.file.mimetype;
        updateData.profile_picture = `data:${mimeType};base64,${base64Image}`;
        updateData.profile_picture_mime_type = mimeType;
      }

      // Update renter
      const updatedRenter = await RenterService.updateRenter(renter.id, updateData);
      
      if (!updatedRenter) {
        const response: ApiResponse = {
          success: false,
          message: 'Failed to update profile',
          message_ar: 'فشل في تحديث الملف الشخصي',
          timestamp: new Date().toISOString(),
        };
        return res.status(500).json(response);
      }

      const response: ApiResponse = {
        success: true,
        data: updatedRenter,
        message: 'Profile updated successfully',
        message_ar: 'تم تحديث الملف الشخصي بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error updating tenant profile:', error);
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Failed to update profile',
        message_ar: 'فشل في تحديث الملف الشخصي',
        timestamp: new Date().toISOString(),
      };
      res.status(500).json(response);
    }
  }

  /**
   * Change tenant password
   * PUT /api/tenant/password
   */
  static async changePassword(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      const { current_password, new_password } = req.body;

      if (!userId) {
        const response: ApiResponse = {
          success: false,
          message: 'User not authenticated',
          message_ar: 'المستخدم غير مسجل الدخول',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      // Get renter by user_id
      const renter = await RenterService.getRenterByUserId(userId);
      if (!renter) {
        const response: ApiResponse = {
          success: false,
          message: 'Tenant not found',
          message_ar: 'المستأجر غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      if (!renter.user_id) {
        const response: ApiResponse = {
          success: false,
          message: 'User account not found',
          message_ar: 'حساب المستخدم غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      // Verify current password
      const userQuery = `SELECT password_hash FROM users WHERE id = $1`;
      const userResult = await DatabaseService.query(userQuery, [renter.user_id]);
      
      if (userResult.rows.length === 0) {
        const response: ApiResponse = {
          success: false,
          message: 'User account not found',
          message_ar: 'حساب المستخدم غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      const currentPasswordHash = userResult.rows[0].password_hash;
      const passwordMatch = await bcrypt.compare(current_password, currentPasswordHash);

      if (!passwordMatch) {
        const response: ApiResponse = {
          success: false,
          message: 'Current password is incorrect',
          message_ar: 'كلمة المرور الحالية غير صحيحة',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Update password via RenterService
      await RenterService.updateRenter(renter.id, { password: new_password });

      const response: ApiResponse = {
        success: true,
        message: 'Password changed successfully',
        message_ar: 'تم تغيير كلمة المرور بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error changing password:', error);
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Failed to change password',
        message_ar: 'فشل في تغيير كلمة المرور',
        timestamp: new Date().toISOString(),
      };
      res.status(500).json(response);
    }
  }
}

