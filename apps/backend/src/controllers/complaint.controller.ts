import { Request, Response } from 'express';
import { ComplaintService } from '../services/complaint.service';
import { DatabaseService } from '../services/database.service';
import { RenterService } from '../services/renter.service';
import { ApiResponse } from '../types';

export class ComplaintController {
  /**
   * Create a new complaint
   * POST /api/tenant/complaints
   */
  static async createComplaint(req: Request, res: Response) {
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

      const { description, description_ar } = req.body;
      const files = (req.files as Express.Multer.File[]) ?? [];

      if (!files || files.length === 0) {
        const response: ApiResponse = {
          success: false,
          message: 'At least one image is required',
          message_ar: 'صورة واحدة على الأقل مطلوبة',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Validate file types and size (5MB max each)
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      const maxSize = 5 * 1024 * 1024; // 5MB
      for (const file of files) {
        if (!allowedTypes.includes(file.mimetype)) {
          const response: ApiResponse = {
            success: false,
            message: 'Invalid file type. Only images (JPEG, PNG) are allowed',
            message_ar: 'نوع الملف غير صحيح. يُسمح بصور JPEG و PNG فقط',
            timestamp: new Date().toISOString(),
          };
          return res.status(400).json(response);
        }
        if (file.size > maxSize) {
          const response: ApiResponse = {
            success: false,
            message: 'File size exceeds 5MB limit',
            message_ar: 'حجم الملف يتجاوز الحد المسموح به (5 ميجابايت)',
            timestamp: new Date().toISOString(),
          };
          return res.status(400).json(response);
        }
      }

      // Get renter (tenant) by user_id
      const renter = await RenterService.getRenterByUserId(req.user.id);
      if (!renter) {
        const response: ApiResponse = {
          success: false,
          message: 'Tenant not found',
          message_ar: 'المستأجر غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      // Get building_id and unit_id from active lease
      let buildingId: string | undefined;
      let unitId: string | undefined;

      const leaseQuery = `
        SELECT u.building_id, u.id as unit_id
        FROM leases l
        INNER JOIN units u ON l.unit_id = u.id
        WHERE l.renter_id = $1 AND l.status = 'active'
        ORDER BY l.created_at DESC
        LIMIT 1
      `;
      const leaseResult = await DatabaseService.query(leaseQuery, [renter.id]);
      if (leaseResult.rows[0]) {
        buildingId = leaseResult.rows[0].building_id;
        unitId = leaseResult.rows[0].unit_id;
      }

      const complaint = await ComplaintService.createComplaint(
        renter.id,
        files,
        description,
        description_ar,
        buildingId,
        unitId
      );

      const response: ApiResponse = {
        success: true,
        data: complaint,
        message: 'Complaint submitted successfully',
        message_ar: 'تم رفع الشكوى بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error creating complaint:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to submit complaint',
        message_ar: 'فشل في رفع الشكوى',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Get tenant complaints
   * GET /api/tenant/complaints
   */
  static async getComplaints(req: Request, res: Response) {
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

      // Get renter (tenant) by user_id
      const renter = await RenterService.getRenterByUserId(req.user.id);
      if (!renter) {
        const response: ApiResponse = {
          success: false,
          message: 'Tenant not found',
          message_ar: 'المستأجر غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      const complaints = await ComplaintService.getTenantComplaints(renter.id);

      const response: ApiResponse = {
        success: true,
        data: complaints,
        message: 'Complaints retrieved successfully',
        message_ar: 'تم جلب الشكاوى بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting complaints:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve complaints',
        message_ar: 'فشل في جلب الشكاوى',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Get all complaints (admin/collector)
   * GET /api/admin/complaints
   */
  static async getAllComplaints(req: Request, res: Response) {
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

      const status = req.query.status as string | undefined;
      const tenantId = req.query.tenantId as string | undefined;
      const buildingId = req.query.buildingId as string | undefined;
      const collectorId = req.user?.role === 'collector' ? req.user.id : undefined;

      const complaints = await ComplaintService.getAllComplaints(status, collectorId, tenantId, buildingId);

      const response: ApiResponse = {
        success: true,
        data: complaints,
        message: 'Complaints retrieved successfully',
        message_ar: 'تم جلب الشكاوى بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting complaints:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve complaints',
        message_ar: 'فشل في جلب الشكاوى',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Resolve complaint (admin/collector)
   * PUT /api/admin/complaints/:id/resolve
   */
  static async resolveComplaint(req: Request, res: Response) {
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

      const { id } = req.params;
      const { response: responseText, response_ar: responseAr } = req.body;

      const complaint = await ComplaintService.resolveComplaint(
        id,
        req.user.id,
        responseText,
        responseAr
      );

      const response: ApiResponse = {
        success: true,
        data: complaint,
        message: 'Complaint resolved successfully',
        message_ar: 'تم حل الشكوى بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error resolving complaint:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to resolve complaint',
        message_ar: 'فشل في حل الشكوى',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Tenant approves complaint resolution
   * PUT /api/tenant/complaints/:id/approve
   */
  static async approveComplaint(req: Request, res: Response) {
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

      const renter = await RenterService.getRenterByUserId(req.user.id);
      if (!renter) {
        const response: ApiResponse = {
          success: false,
          message: 'Tenant not found',
          message_ar: 'المستأجر غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      const { id } = req.params;
      const complaint = await ComplaintService.approveComplaint(id, renter.id);

      const response: ApiResponse = {
        success: true,
        data: complaint,
        message: 'Complaint closed successfully',
        message_ar: 'تم إغلاق الشكوى بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error approving complaint:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to approve complaint',
        message_ar: 'فشل في إغلاق الشكوى',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Tenant reopens complaint
   * PUT /api/tenant/complaints/:id/reopen
   */
  static async reopenComplaint(req: Request, res: Response) {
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

      const renter = await RenterService.getRenterByUserId(req.user.id);
      if (!renter) {
        const response: ApiResponse = {
          success: false,
          message: 'Tenant not found',
          message_ar: 'المستأجر غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      const { id } = req.params;
      const notes = req.body?.notes as string | undefined;
      const notesAr = req.body?.notes_ar as string | undefined;
      const files = req.files as { images?: Express.Multer.File[] } | undefined;
      const imageFiles = files?.images ?? [];

      const complaint = await ComplaintService.reopenComplaint(
        id,
        renter.id,
        notes,
        notesAr,
        imageFiles
      );

      const response: ApiResponse = {
        success: true,
        data: complaint,
        message: 'Complaint reopened successfully',
        message_ar: 'تم إعادة فتح الشكوى بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error reopening complaint:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to reopen complaint',
        message_ar: 'فشل في إعادة فتح الشكوى',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Update complaint status (admin/collector)
   * PUT /api/admin/complaints/:id/update-status
   */
  static async updateComplaintStatus(req: Request, res: Response) {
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

      const { id } = req.params;
      const { status } = req.body;

      if (!status || !['pending', 'in_progress', 'resolved', 'closed'].includes(status)) {
        const response: ApiResponse = {
          success: false,
          message: 'Invalid status',
          message_ar: 'الحالة غير صحيحة',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const complaint = await ComplaintService.updateComplaintStatus(id, status);

      const response: ApiResponse = {
        success: true,
        data: complaint,
        message: 'Complaint status updated successfully',
        message_ar: 'تم تحديث حالة الشكوى بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error updating complaint status:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to update complaint status',
        message_ar: 'فشل في تحديث حالة الشكوى',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }
}

