import { Request, Response } from 'express';
import { RenterService } from '../services/renter.service';
import { PaymentService } from '../services/payment.service';
import { DatabaseService } from '../services/database.service';
import { ApiResponse, RenterResponse } from '../types';

export class RenterController {
  // Renter endpoints
  static async createRenter(req: Request, res: Response) {
    try {
      const renter: RenterResponse = await RenterService.createRenter(req.body);
      
      const response: ApiResponse = {
        success: true,
        data: renter,
        message: 'Renter created successfully',
        message_ar: 'تم إنشاء المستأجر بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error creating renter:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to create renter',
        message_ar: 'فشل في إنشاء المستأجر',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async getAllRenters(req: Request, res: Response) {
    try {
      const renters: RenterResponse[] = await RenterService.getAllRenters();
      
      const response: ApiResponse = {
        success: true,
        data: renters,
        message: 'Renters retrieved successfully',
        message_ar: 'تم استرجاع المستأجرين بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error fetching renters:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch renters',
        message_ar: 'فشل في استرجاع المستأجرين',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async getRenterById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const renter: RenterResponse | null = await RenterService.getRenterById(id);
      
      if (!renter) {
        const response: ApiResponse = {
          success: false,
          message: 'Renter not found',
          message_ar: 'المستأجر غير موجود',
          timestamp: new Date().toISOString(),
        };
        
        return res.status(404).json(response);
      }
      
      const response: ApiResponse = {
        success: true,
        data: renter,
        message: 'Renter retrieved successfully',
        message_ar: 'تم استرجاع المستأجر بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error fetching renter:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch renter',
        message_ar: 'فشل في استرجاع المستأجر',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async updateRenter(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const renter: RenterResponse | null = await RenterService.updateRenter(id, req.body);
      
      if (!renter) {
        const response: ApiResponse = {
          success: false,
          message: 'Renter not found',
          message_ar: 'المستأجر غير موجود',
          timestamp: new Date().toISOString(),
        };
        
        return res.status(404).json(response);
      }
      
      const response: ApiResponse = {
        success: true,
        data: renter,
        message: 'Renter updated successfully',
        message_ar: 'تم تحديث المستأجر بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error updating renter:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to update renter',
        message_ar: 'فشل في تحديث المستأجر',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async deleteRenter(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const deleted = await RenterService.deleteRenter(id);
      
      if (!deleted) {
        const response: ApiResponse = {
          success: false,
          message: 'Renter not found',
          message_ar: 'المستأجر غير موجود',
          timestamp: new Date().toISOString(),
        };
        
        return res.status(404).json(response);
      }
      
      const response: ApiResponse = {
        success: true,
        message: 'Renter deleted successfully',
        message_ar: 'تم حذف المستأجر بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error deleting renter:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to delete renter',
        message_ar: 'فشل في حذف المستأجر',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  // Lease endpoints
  static async createLease(req: Request, res: Response) {
    try {
      // Get admin info from authenticated user if available
      const leaseData = { ...req.body };
      if (req.user) {
        (leaseData as any).admin_id = req.user.id;
        // Get admin name from database
        try {
          const userQuery = `SELECT name FROM users WHERE id = $1`;
          const userResult = await DatabaseService.query(userQuery, [req.user.id]);
          if (userResult?.rows?.[0]?.name) {
            (leaseData as any).admin_name = userResult.rows[0].name;
          } else {
            (leaseData as any).admin_name = req.user.email_or_phone || 'مدير النظام';
          }
        } catch (err) {
          (leaseData as any).admin_name = req.user.email_or_phone || 'مدير النظام';
        }
      }
      
      const lease = await RenterService.createLease(leaseData);
      
      const response: ApiResponse = {
        success: true,
        data: lease,
        message: 'Lease created successfully',
        message_ar: 'تم إنشاء عقد الإيجار بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.status(201).json(response);
    } catch (error: any) {
      console.error('Error creating lease:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to create lease',
        message_ar: 'فشل في إنشاء عقد الإيجار',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async getAllLeases(req: Request, res: Response) {
    try {
      const leases = await RenterService.getAllLeases();
      
      const response: ApiResponse = {
        success: true,
        data: leases,
        message: 'Leases retrieved successfully',
        message_ar: 'تم استرجاع عقود الإيجار بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error fetching leases:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch leases',
        message_ar: 'فشل في استرجاع عقود الإيجار',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async getLeaseById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const lease = await RenterService.getLeaseById(id);
      
      if (!lease) {
        const response: ApiResponse = {
          success: false,
          message: 'Lease not found',
          message_ar: 'عقد الإيجار غير موجود',
          timestamp: new Date().toISOString(),
        };
        
        return res.status(404).json(response);
      }
      
      const response: ApiResponse = {
        success: true,
        data: lease,
        message: 'Lease retrieved successfully',
        message_ar: 'تم استرجاع عقد الإيجار بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error fetching lease:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch lease',
        message_ar: 'فشل في استرجاع عقد الإيجار',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async getLeasesByUnitId(req: Request, res: Response) {
    try {
      const { unitId } = req.params;
      const leases = await RenterService.getLeasesByUnitId(unitId);
      
      const response: ApiResponse = {
        success: true,
        data: leases,
        message: 'Unit leases retrieved successfully',
        message_ar: 'تم استرجاع عقود إيجار الوحدة بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error fetching unit leases:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch unit leases',
        message_ar: 'فشل في استرجاع عقود إيجار الوحدة',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async getLeasesByRenterId(req: Request, res: Response) {
    try {
      const { renterId } = req.params;
      const leases = await RenterService.getLeasesByRenterId(renterId);
      
      const response: ApiResponse = {
        success: true,
        data: leases,
        message: 'Renter leases retrieved successfully',
        message_ar: 'تم استرجاع عقود إيجار المستأجر بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error fetching renter leases:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch renter leases',
        message_ar: 'فشل في استرجاع عقود إيجار المستأجر',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async getPaymentsByRenterId(req: Request, res: Response) {
    try {
      const { renterId } = req.params;
      const payments = await PaymentService.getPaymentsByRenterId(renterId);
      
      const response: ApiResponse = {
        success: true,
        data: payments,
        message: 'Renter payments retrieved successfully',
        message_ar: 'تم استرجاع مدفوعات المستأجر بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error fetching renter payments:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch renter payments',
        message_ar: 'فشل في استرجاع مدفوعات المستأجر',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async getReceiptsByRenterId(req: Request, res: Response) {
    try {
      const { renterId } = req.params;
      const receipts = await PaymentService.getReceiptsByRenterId(renterId);
      
      const response: ApiResponse = {
        success: true,
        data: receipts,
        message: 'Renter receipts retrieved successfully',
        message_ar: 'تم استرجاع إيصالات المستأجر بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error fetching renter receipts:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch renter receipts',
        message_ar: 'فشل في استرجاع إيصالات المستأجر',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async updateLease(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const lease = await RenterService.updateLease(id, req.body);
      
      if (!lease) {
        const response: ApiResponse = {
          success: false,
          message: 'Lease not found',
          message_ar: 'عقد الإيجار غير موجود',
          timestamp: new Date().toISOString(),
        };
        
        return res.status(404).json(response);
      }
      
      const response: ApiResponse = {
        success: true,
        data: lease,
        message: 'Lease updated successfully',
        message_ar: 'تم تحديث عقد الإيجار بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error updating lease:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to update lease',
        message_ar: 'فشل في تحديث عقد الإيجار',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async deleteLease(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const deleted = await RenterService.deleteLease(id);
      
      if (!deleted) {
        const response: ApiResponse = {
          success: false,
          message: 'Lease not found',
          message_ar: 'عقد الإيجار غير موجود',
          timestamp: new Date().toISOString(),
        };
        
        return res.status(404).json(response);
      }
      
      const response: ApiResponse = {
        success: true,
        message: 'Lease deleted successfully',
        message_ar: 'تم حذف عقد الإيجار بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error deleting lease:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to delete lease',
        message_ar: 'فشل في حذف عقد الإيجار',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  // Utility endpoints
  static async getAvailableUnits(req: Request, res: Response) {
    try {
      const units = await RenterService.getAvailableUnits();
      
      const response: ApiResponse = {
        success: true,
        data: units,
        message: 'Available units retrieved successfully',
        message_ar: 'تم استرجاع الوحدات المتاحة بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error fetching available units:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch available units',
        message_ar: 'فشل في استرجاع الوحدات المتاحة',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  static async getOccupiedUnits(req: Request, res: Response) {
    try {
      const units = await RenterService.getOccupiedUnits();
      
      const response: ApiResponse = {
        success: true,
        data: units,
        message: 'Occupied units retrieved successfully',
        message_ar: 'تم استرجاع الوحدات المستأجرة بنجاح',
        timestamp: new Date().toISOString(),
      };
      
      res.json(response);
    } catch (error: any) {
      console.error('Error fetching occupied units:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to fetch occupied units',
        message_ar: 'فشل في استرجاع الوحدات المستأجرة',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }
}
