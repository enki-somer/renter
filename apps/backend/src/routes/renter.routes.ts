import { Router } from 'express';
import { RenterController } from '../controllers/renter.controller';
import { ContractService } from '../services/contract.service';
import { RenterService } from '../services/renter.service';
import { LeaseCancellationService } from '../services/lease-cancellation.service';
import { body, param } from 'express-validator';
import { validateRequest } from '../middleware/validation.middleware';

const router = Router();

// Renter routes
router.post(
  '/renters',
  [
    body('name')
      .trim()
      .isLength({ min: 1 })
      .withMessage('Name is required'),
    body('name_ar')
      .optional()
      .trim(),
    body('phone')
      .optional()
      .isMobilePhone('any')
      .withMessage('Invalid phone number'),
    body('email')
      .optional()
      .isEmail()
      .withMessage('Invalid email address'),
    body('national_id')
      .optional()
      .trim(),
    body('address')
      .optional()
      .trim(),
    body('address_ar')
      .optional()
      .trim(),
    body('emergency_contact_name')
      .optional()
      .trim(),
    body('emergency_contact_phone')
      .optional()
      .isMobilePhone('any')
      .withMessage('Invalid emergency contact phone number'),
    body('notes')
      .optional()
      .trim(),
    body('notes_ar')
      .optional()
      .trim(),
    body('profile_picture')
      .optional()
      .isString()
      .withMessage('Profile picture must be a valid base64 string'),
    body('profile_picture_mime_type')
      .optional()
      .isString()
      .isIn(['image/jpeg', 'image/jpg', 'image/png'])
      .withMessage('Profile picture must be JPEG or PNG format'),
  ],
  validateRequest,
  RenterController.createRenter
);

router.get('/renters', RenterController.getAllRenters);

router.get(
  '/renters/:id',
  [
    param('id')
      .isUUID()
      .withMessage('Invalid renter ID format'),
  ],
  validateRequest,
  RenterController.getRenterById
);

router.put(
  '/renters/:id',
  [
    param('id')
      .isUUID()
      .withMessage('Invalid renter ID format'),
    body('name')
      .optional()
      .trim()
      .isLength({ min: 1 })
      .withMessage('Name cannot be empty'),
    body('name_ar')
      .optional()
      .trim(),
    body('phone')
      .optional()
      .isMobilePhone('any')
      .withMessage('Invalid phone number'),
    body('email')
      .optional()
      .isEmail()
      .withMessage('Invalid email address'),
    body('national_id')
      .optional()
      .trim(),
    body('address')
      .optional()
      .trim(),
    body('address_ar')
      .optional()
      .trim(),
    body('emergency_contact_name')
      .optional()
      .trim(),
    body('emergency_contact_phone')
      .optional()
      .isMobilePhone('any')
      .withMessage('Invalid emergency contact phone number'),
    body('notes')
      .optional()
      .trim(),
    body('notes_ar')
      .optional()
      .trim(),
    body('profile_picture')
      .optional()
      .isString()
      .withMessage('Profile picture must be a valid base64 string'),
    body('profile_picture_mime_type')
      .optional()
      .isString()
      .isIn(['image/jpeg', 'image/jpg', 'image/png'])
      .withMessage('Profile picture must be JPEG or PNG format'),
  ],
  validateRequest,
  RenterController.updateRenter
);

router.delete(
  '/renters/:id',
  [
    param('id')
      .isUUID()
      .withMessage('Invalid renter ID format'),
  ],
  validateRequest,
  RenterController.deleteRenter
);

// Lease routes
router.post(
  '/leases',
  [
    body('unit_id')
      .isUUID()
      .withMessage('Invalid unit ID format'),
    body('renter_id')
      .isUUID()
      .withMessage('Invalid renter ID format'),
    body('rent_amount')
      .isNumeric({ no_symbols: false })
      .isFloat({ min: 0 })
      .withMessage('Rent amount must be a positive number'),
    body('rent_type')
      .optional()
      .isIn(['monthly', 'annual'])
      .withMessage('Rent type must be monthly or annual'),
    body('rent_type_ar')
      .optional()
      .trim(),
    body('security_deposit')
      .optional()
      .isNumeric({ no_symbols: false })
      .isFloat({ min: 0 })
      .withMessage('Security deposit must be a positive number'),
    body('lease_start_date')
      .isISO8601()
      .withMessage('Invalid lease start date format'),
    body('lease_end_date')
      .optional()
      .isISO8601()
      .withMessage('Invalid lease end date format'),
    body('payment_day')
      .optional()
      .isInt({ min: 1, max: 31 })
      .withMessage('Payment day must be between 1 and 31'),
    body('status')
      .optional()
      .isIn(['active', 'expired', 'terminated', 'cancelled', 'renewed'])
      .withMessage('Status must be active, expired, terminated, cancelled, or renewed'),
    body('status_ar')
      .optional()
      .trim(),
    body('contract_file')
      .optional()
      .trim(),
    body('notes')
      .optional()
      .trim(),
    body('notes_ar')
      .optional()
      .trim(),
    body('payment_type')
      .optional()
      .isIn(['basic', 'promotional'])
      .withMessage('Payment type must be basic or promotional'),
    body('promotional_rent_amount')
      .optional()
      .custom((value, { req }) => {
        if (req.body.payment_type === 'promotional' && (value === undefined || value === null)) {
          throw new Error('Promotional rent amount is required when payment type is promotional');
        }
        if (value !== undefined && value !== null) {
          if (isNaN(value) || parseFloat(value) < 0) {
            throw new Error('Promotional rent amount must be a positive number');
          }
        }
        return true;
      }),
    body('promotional_period_months')
      .optional()
      .custom((value, { req }) => {
        if (req.body.payment_type === 'promotional' && (value === undefined || value === null)) {
          throw new Error('Promotional period months is required when payment type is promotional');
        }
        if (value !== undefined && value !== null) {
          if (!Number.isInteger(Number(value)) || Number(value) < 1) {
            throw new Error('Promotional period months must be a positive integer');
          }
        }
        return true;
      }),
    body('regular_rent_amount')
      .optional()
      .isNumeric({ no_symbols: false })
      .isFloat({ min: 0 })
      .withMessage('Regular rent amount must be a positive number'),
    body('services_fee')
      .optional()
      .custom((value) => {
        if (value === null || value === undefined) return true;
        if (isNaN(value) || parseFloat(value) < 0) {
          throw new Error('Services fee must be a positive number or null');
        }
        return true;
      }),
  ],
  validateRequest,
  RenterController.createLease
);

router.get('/leases', RenterController.getAllLeases);

router.get(
  '/leases/:id',
  [
    param('id')
      .isUUID()
      .withMessage('Invalid lease ID format'),
  ],
  validateRequest,
  RenterController.getLeaseById
);

router.get(
  '/units/:unitId/leases',
  [
    param('unitId')
      .isUUID()
      .withMessage('Invalid unit ID format'),
  ],
  validateRequest,
  RenterController.getLeasesByUnitId
);

router.get(
  '/renters/:renterId/leases',
  [
    param('renterId')
      .isUUID()
      .withMessage('Invalid renter ID format'),
  ],
  validateRequest,
  RenterController.getLeasesByRenterId
);

router.get(
  '/renters/:renterId/payments',
  [
    param('renterId')
      .isUUID()
      .withMessage('Invalid renter ID format'),
  ],
  validateRequest,
  RenterController.getPaymentsByRenterId
);

router.get(
  '/renters/:renterId/receipts',
  [
    param('renterId')
      .isUUID()
      .withMessage('Invalid renter ID format'),
  ],
  validateRequest,
  RenterController.getReceiptsByRenterId
);

router.put(
  '/leases/:id',
  [
    param('id')
      .isUUID()
      .withMessage('Invalid lease ID format'),
    body('rent_amount')
      .optional()
      .isNumeric({ no_symbols: false })
      .isFloat({ min: 0 })
      .withMessage('Rent amount must be a positive number'),
    body('rent_type')
      .optional()
      .isIn(['monthly', 'annual'])
      .withMessage('Rent type must be monthly or annual'),
    body('rent_type_ar')
      .optional()
      .trim(),
    body('security_deposit')
      .optional()
      .isNumeric({ no_symbols: false })
      .isFloat({ min: 0 })
      .withMessage('Security deposit must be a positive number'),
    body('lease_start_date')
      .optional()
      .isISO8601()
      .withMessage('Invalid lease start date format'),
    body('lease_end_date')
      .optional()
      .isISO8601()
      .withMessage('Invalid lease end date format'),
    body('payment_day')
      .optional()
      .isInt({ min: 1, max: 31 })
      .withMessage('Payment day must be between 1 and 31'),
    body('status')
      .optional()
      .isIn(['active', 'expired', 'terminated', 'cancelled', 'renewed'])
      .withMessage('Status must be active, expired, terminated, cancelled, or renewed'),
    body('status_ar')
      .optional()
      .trim(),
    body('contract_file')
      .optional()
      .trim(),
    body('notes')
      .optional()
      .trim(),
    body('notes_ar')
      .optional()
      .trim(),
    body('payment_type')
      .optional()
      .isIn(['basic', 'promotional'])
      .withMessage('Payment type must be basic or promotional'),
    body('promotional_rent_amount')
      .optional()
      .custom((value, { req }) => {
        if (req.body.payment_type === 'promotional' && (value === undefined || value === null)) {
          throw new Error('Promotional rent amount is required when payment type is promotional');
        }
        if (value !== undefined && value !== null) {
          if (isNaN(value) || parseFloat(value) < 0) {
            throw new Error('Promotional rent amount must be a positive number');
          }
        }
        return true;
      }),
    body('promotional_period_months')
      .optional()
      .custom((value, { req }) => {
        if (req.body.payment_type === 'promotional' && (value === undefined || value === null)) {
          throw new Error('Promotional period months is required when payment type is promotional');
        }
        if (value !== undefined && value !== null) {
          if (!Number.isInteger(Number(value)) || Number(value) < 1) {
            throw new Error('Promotional period months must be a positive integer');
          }
        }
        return true;
      }),
    body('regular_rent_amount')
      .optional()
      .isNumeric({ no_symbols: false })
      .isFloat({ min: 0 })
      .withMessage('Regular rent amount must be a positive number'),
    body('services_fee')
      .optional()
      .custom((value) => {
        if (value === null || value === undefined) return true;
        if (isNaN(value) || parseFloat(value) < 0) {
          throw new Error('Services fee must be a positive number or null');
        }
        return true;
      }),
  ],
  validateRequest,
  RenterController.updateLease
);

router.delete(
  '/leases/:id',
  [
    param('id')
      .isUUID()
      .withMessage('Invalid lease ID format'),
  ],
  validateRequest,
  RenterController.deleteLease
);

// Debug route for testing unit leases
router.get('/debug/unit/:unitId/leases', async (req, res) => {
  try {
    const { unitId } = req.params;
    console.log(`🔍 Debug API: Getting leases for unit ${unitId}`);
    
    const leases = await RenterService.getLeasesByUnitId(unitId);
    console.log(`📊 Debug API: Found ${leases.length} leases for unit ${unitId}`);
    
    res.json({
      success: true,
      data: leases,
      unitId,
      message: `Found ${leases.length} leases for unit ${unitId}`,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Debug API Error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      message: 'Debug API failed',
      timestamp: new Date().toISOString(),
    });
  }
});

// Contract routes
router.get('/leases/:id/contract/data', async (req, res) => {
  try {
    const { id } = req.params;
    const contractData = await ContractService.getContractData(id);
    
    if (!contractData) {
      return res.status(404).json({
        success: false,
        message: 'Contract data not found',
        message_ar: 'بيانات العقد غير موجودة',
        timestamp: new Date().toISOString(),
      });
    }

    res.json({
      success: true,
      data: contractData,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching contract data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contract data',
      message_ar: 'فشل في جلب بيانات العقد',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
  }
});

router.get('/leases/:id/contract/pdf', async (req, res) => {
  try {
    const { id } = req.params;
    const contractData = await ContractService.getContractData(id);
    
    if (!contractData) {
      return res.status(404).json({
        success: false,
        message: 'Contract data not found',
        message_ar: 'بيانات العقد غير موجودة',
        timestamp: new Date().toISOString(),
      });
    }

    const pdfBuffer = await ContractService.generateContractPDF({
      lease_id: id,
      contract_data: contractData,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="contract-${contractData.contract_number}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Error generating contract PDF:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate contract PDF',
      message_ar: 'فشل في إنشاء ملف العقد',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
  }
});

router.put('/leases/:id/contract', async (req, res) => {
  try {
    const { id } = req.params;
    const { contract_data } = req.body;
    
    if (!contract_data) {
      return res.status(400).json({
        success: false,
        message: 'Contract data is required',
        message_ar: 'بيانات العقد مطلوبة',
        timestamp: new Date().toISOString(),
      });
    }

    await ContractService.storeContractData(id, contract_data);

    res.json({
      success: true,
      message: 'Contract data updated successfully',
      message_ar: 'تم تحديث بيانات العقد بنجاح',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error updating contract data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update contract data',
      message_ar: 'فشل في تحديث بيانات العقد',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
  }
});

// ── Lease Cancellation routes ──

router.get('/leases/:id/cancel-preview', [
  param('id').isUUID().withMessage('Invalid lease ID format'),
], validateRequest, async (req, res) => {
  try {
    const cancellationDate = (req.query.date as string) || new Date().toISOString().split('T')[0];
    const preview = await LeaseCancellationService.getPreview(req.params.id, cancellationDate);
    res.json({ success: true, data: preview, timestamp: new Date().toISOString() });
  } catch (error: any) {
    console.error('Error getting cancel preview:', error);
    res.status(error.message === 'Lease not found' ? 404 : 500).json({
      success: false, error: error.message,
      message_ar: 'فشل في تحميل بيانات فسخ العقد',
      timestamp: new Date().toISOString(),
    });
  }
});

router.post('/leases/:id/cancel', [
  param('id').isUUID().withMessage('Invalid lease ID format'),
  body('cancellation_date').isISO8601().withMessage('Valid cancellation date required'),
  body('refund_rent').isBoolean().withMessage('refund_rent must be boolean'),
  body('refund_rent_amount').optional({ nullable: true }).isFloat({ min: 0 }),
  body('refund_services_fee').isBoolean().withMessage('refund_services_fee must be boolean'),
  body('refund_services_amount').optional({ nullable: true }).isFloat({ min: 0 }),
  body('refund_insurance').isBoolean().withMessage('refund_insurance must be boolean'),
  body('refund_insurance_amount').optional({ nullable: true }).isFloat({ min: 0 }),
  body('reverse_advance_settlements').isBoolean(),
  body('notes').optional().trim(),
], validateRequest, async (req, res) => {
  try {
    const result = await LeaseCancellationService.cancelLease(
      { lease_id: req.params.id, ...req.body },
      (req as any).user?.id
    );
    res.json({
      success: true, data: result,
      message: 'Lease cancelled successfully',
      message_ar: 'تم فسخ العقد بنجاح',
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error cancelling lease:', error);
    res.status(error.message === 'Lease not found' ? 404 : 500).json({
      success: false, error: error.message,
      message_ar: 'فشل في فسخ العقد',
      timestamp: new Date().toISOString(),
    });
  }
});

// Utility routes
router.get('/units/available', RenterController.getAvailableUnits);
router.get('/units/occupied', RenterController.getOccupiedUnits);

export default router;
