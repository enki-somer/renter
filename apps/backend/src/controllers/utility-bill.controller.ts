import { Request, Response } from 'express';
import { UtilityBillService } from '../services/utility-bill.service';
import { ApiResponse } from '../types';

export class UtilityBillController {
  /**
   * Upload new utility bill
   * POST /api/collectors/me/bills
   */
  static async createBill(req: Request, res: Response) {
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

      const { note, note_ar, amount, bill_type, recipients: recipientsRaw } = req.body;
      const file = req.file;

      // Validate amount (required)
      if (amount === undefined || amount === null || amount === '') {
        const response: ApiResponse = {
          success: false,
          message: 'Amount is required',
          message_ar: 'المبلغ مطلوب',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      let parsedAmount = parseFloat(amount);
      if (isNaN(parsedAmount) || parsedAmount < 0) {
        const response: ApiResponse = {
          success: false,
          message: 'Amount must be a valid positive number',
          message_ar: 'يجب أن يكون المبلغ رقماً موجباً صحيحاً',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (file && !allowedTypes.includes(file.mimetype)) {
        const response: ApiResponse = {
          success: false,
          message: 'Invalid file type. Only images (JPEG, PNG) are allowed',
          message_ar: 'نوع الملف غير صحيح. يُسمح بصور JPEG و PNG فقط',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file && file.size > maxSize) {
        const response: ApiResponse = {
          success: false,
          message: 'File size exceeds 5MB limit',
          message_ar: 'حجم الملف يتجاوز الحد المسموح به (5 ميجابايت)',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Parse recipients - it comes as a JSON string from FormData
      let recipients: any[];
      try {
        if (typeof recipientsRaw === 'string') {
          recipients = JSON.parse(recipientsRaw);
        } else if (Array.isArray(recipientsRaw)) {
          recipients = recipientsRaw;
        } else {
          recipients = [];
        }
      } catch (error) {
        const response: ApiResponse = {
          success: false,
          message: 'Invalid recipients format',
          message_ar: 'تنسيق المستلمين غير صحيح',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Validate recipients
      if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
        const response: ApiResponse = {
          success: false,
          message: 'At least one recipient is required',
          message_ar: 'يجب اختيار مستلم واحد على الأقل',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      // Validate recipient format
      for (const recipient of recipients) {
        if (!recipient.tenant_id) {
          const response: ApiResponse = {
            success: false,
            message: 'Each recipient must have a tenant_id',
            message_ar: 'يجب أن يحتوي كل مستلم على معرف المستأجر',
            timestamp: new Date().toISOString(),
          };
          return res.status(400).json(response);
        }
      }

      // Validate bill_type
      const validBillTypes = ['electric', 'water', 'combined'];
      const billType = bill_type && validBillTypes.includes(bill_type) 
        ? bill_type 
        : 'combined';

      const bill = await UtilityBillService.createUtilityBill(
        req.user.id,
        file,
        recipients as Array<{ tenant_id: string; unit_id?: string; renter_id?: string }>,
        note,
        note_ar,
        parsedAmount,
        billType
      );

      const response: ApiResponse = {
        success: true,
        data: bill,
        message: 'Bill uploaded successfully',
        message_ar: 'تم رفع الفاتورة بنجاح',
        timestamp: new Date().toISOString(),
      };

      return res.status(201).json(response);
    } catch (error: any) {
      console.error('Error creating utility bill:', error);
      console.error('Request body:', req.body);
      console.error('Request file:', req.file ? { name: req.file.originalname, size: req.file.size, mimetype: req.file.mimetype } : 'No file');
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Failed to upload bill',
        message_ar: error.message || 'فشل في رفع الفاتورة',
        timestamp: new Date().toISOString(),
      };
      // Return 400 for validation errors, 500 for server errors
      const statusCode = error.message && (
        error.message.includes('required') || 
        error.message.includes('Invalid') || 
        error.message.includes('must have')
      ) ? 400 : 500;
      return res.status(statusCode).json(response);
    }
  }

  /**
   * Get collector's bills
   * GET /api/collectors/me/bills
   */
  static async getCollectorBills(req: Request, res: Response) {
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

      const bills = await UtilityBillService.getCollectorBills(req.user.id);

      const response: ApiResponse = {
        success: true,
        data: bills,
        message: 'Bills retrieved successfully',
        message_ar: 'تم جلب الفواتير بنجاح',
        timestamp: new Date().toISOString(),
      };

      return res.status(200).json(response);
    } catch (error: any) {
      console.error('Error getting collector bills:', error);
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Failed to retrieve bills',
        message_ar: error.message || 'فشل في جلب الفواتير',
        timestamp: new Date().toISOString(),
      };
      return res.status(500).json(response);
    }
  }

  /**
   * Get tenant's bills
   * GET /api/tenants/me/bills
   */
  static async getTenantBills(req: Request, res: Response) {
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

      const bills = await UtilityBillService.getTenantBills(req.user.id);

      const response: ApiResponse = {
        success: true,
        data: bills,
        message: 'Bills retrieved successfully',
        message_ar: 'تم جلب الفواتير بنجاح',
        timestamp: new Date().toISOString(),
      };

      return res.status(200).json(response);
    } catch (error: any) {
      console.error('Error getting tenant bills:', error);
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Failed to retrieve bills',
        message_ar: error.message || 'فشل في جلب الفواتير',
        timestamp: new Date().toISOString(),
      };
      return res.status(500).json(response);
    }
  }

  /**
   * Get available recipients for collector
   * GET /api/collectors/me/bills/recipients
   */
  static async getAvailableRecipients(req: Request, res: Response) {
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

      const buildingId = req.query.building_id as string | undefined;
      const recipients = await UtilityBillService.getAvailableRecipients(req.user.id, buildingId);

      const response: ApiResponse = {
        success: true,
        data: recipients,
        message: 'Recipients retrieved successfully',
        message_ar: 'تم جلب المستلمين بنجاح',
        timestamp: new Date().toISOString(),
      };

      return res.status(200).json(response);
    } catch (error: any) {
      console.error('Error getting recipients:', error);
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Failed to retrieve recipients',
        message_ar: error.message || 'فشل في جلب المستلمين',
        timestamp: new Date().toISOString(),
      };
      return res.status(500).json(response);
    }
  }

  /**
   * Acknowledge bill
   * PATCH /api/tenants/me/bills/:billId/acknowledge
   */
  static async acknowledgeBill(req: Request, res: Response) {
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

      const { billId } = req.params;
      const { recipient_id, response, response_ar } = req.body;

      if (!recipient_id) {
        const response: ApiResponse = {
          success: false,
          message: 'Recipient ID is required',
          message_ar: 'معرف المستلم مطلوب',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const recipient = await UtilityBillService.acknowledgeBill(
        billId,
        recipient_id,
        req.user.id,
        response,
        response_ar
      );

      const responseObj: ApiResponse = {
        success: true,
        data: recipient,
        message: 'Bill acknowledged successfully',
        message_ar: 'تم تأكيد الفاتورة بنجاح',
        timestamp: new Date().toISOString(),
      };

      return res.status(200).json(responseObj);
    } catch (error: any) {
      console.error('Error acknowledging bill:', error);
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Failed to acknowledge bill',
        message_ar: error.message || 'فشل في تأكيد الفاتورة',
        timestamp: new Date().toISOString(),
      };
      return res.status(500).json(response);
    }
  }

  /**
   * Update bill
   * PUT /api/collectors/me/bills/:id
   */
  static async updateBill(req: Request, res: Response) {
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
      const { note, note_ar, amount, bill_type, recipients: recipientsRaw } = req.body;
      const file = req.file; // Optional new image file

      // Parse recipients if provided (for updating recipients when editing)
      let newRecipients: any[] | undefined;
      if (recipientsRaw) {
        try {
          if (typeof recipientsRaw === 'string') {
            newRecipients = JSON.parse(recipientsRaw);
          } else if (Array.isArray(recipientsRaw)) {
            newRecipients = recipientsRaw;
          }
        } catch (error) {
          const response: ApiResponse = {
            success: false,
            message: 'Invalid recipients format',
            message_ar: 'تنسيق المستلمين غير صحيح',
            timestamp: new Date().toISOString(),
          };
          return res.status(400).json(response);
        }

        // Validate recipients if provided
        if (newRecipients && (!Array.isArray(newRecipients) || newRecipients.length === 0)) {
          const response: ApiResponse = {
            success: false,
            message: 'Recipients must be a non-empty array',
            message_ar: 'يجب أن يكون المستلمون مصفوفة غير فارغة',
            timestamp: new Date().toISOString(),
          };
          return res.status(400).json(response);
        }

        // Validate recipient format
        if (newRecipients) {
          for (const recipient of newRecipients) {
            if (!recipient.tenant_id) {
              const response: ApiResponse = {
                success: false,
                message: 'Each recipient must have a tenant_id',
                message_ar: 'يجب أن يحتوي كل مستلم على معرف المستأجر',
                timestamp: new Date().toISOString(),
              };
              return res.status(400).json(response);
            }
          }
        }
      }

      // Validate file if provided
      if (file) {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
        if (!allowedTypes.includes(file.mimetype)) {
          const response: ApiResponse = {
            success: false,
            message: 'Invalid file type. Only images (JPEG, PNG) are allowed',
            message_ar: 'نوع الملف غير صحيح. يُسمح بصور JPEG و PNG فقط',
            timestamp: new Date().toISOString(),
          };
          return res.status(400).json(response);
        }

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
      }

      // Validate amount if provided
      let parsedAmount: number | undefined;
      if (amount !== undefined && amount !== null && amount !== '') {
        parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount) || parsedAmount < 0) {
          const response: ApiResponse = {
            success: false,
            message: 'Amount must be a valid positive number',
            message_ar: 'يجب أن يكون المبلغ رقماً موجباً صحيحاً',
            timestamp: new Date().toISOString(),
          };
          return res.status(400).json(response);
        }
      }

      // Validate bill_type if provided
      let billType: 'electric' | 'water' | 'combined' | undefined;
      if (bill_type) {
        const validBillTypes = ['electric', 'water', 'combined'];
        if (validBillTypes.includes(bill_type)) {
          billType = bill_type;
        }
      }

      const bill = await UtilityBillService.updateBill(
        id,
        req.user.id,
        file, // Pass the file if provided
        note,
        note_ar,
        parsedAmount,
        billType,
        newRecipients // Pass recipients if provided for updating
      );

      const response: ApiResponse = {
        success: true,
        data: bill,
        message: 'Bill updated successfully',
        message_ar: 'تم تحديث الفاتورة بنجاح',
        timestamp: new Date().toISOString(),
      };

      return res.status(200).json(response);
    } catch (error: any) {
      console.error('Error updating bill:', error);
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Failed to update bill',
        message_ar: error.message || 'فشل في تحديث الفاتورة',
        timestamp: new Date().toISOString(),
      };
      return res.status(500).json(response);
    }
  }

  /**
   * Delete bill
   * DELETE /api/collectors/me/bills/:id
   */
  static async deleteBill(req: Request, res: Response) {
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

      await UtilityBillService.deleteBill(id, req.user.id);

      const response: ApiResponse = {
        success: true,
        message: 'Bill deleted successfully',
        message_ar: 'تم حذف الفاتورة بنجاح',
        timestamp: new Date().toISOString(),
      };

      return res.status(200).json(response);
    } catch (error: any) {
      console.error('Error deleting bill:', error);
      const response: ApiResponse = {
        success: false,
        message: error.message || 'Failed to delete bill',
        message_ar: error.message || 'فشل في حذف الفاتورة',
        timestamp: new Date().toISOString(),
      };
      return res.status(500).json(response);
    }
  }
}

