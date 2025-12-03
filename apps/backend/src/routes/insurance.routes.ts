import { Router, Request, Response, NextFunction } from 'express';
import { InsuranceController } from '../controllers/insurance.controller';
import { param, body, query } from 'express-validator';
import { validateRequest } from '../middleware/validation.middleware';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

// Get all insurances (admin only)
router.get(
  '/insurances',
  authenticate,
  requireRole('admin'),
  [
    query('building_id').optional().isUUID().withMessage('Invalid building ID'),
    query('payment_status').optional().isIn(['paid', 'unpaid']).withMessage('Invalid payment status'),
    query('insurance_status').optional().isIn(['held', 'deposited_to_owner', 'returned_to_tenant']).withMessage('Invalid insurance status'),
  ],
  validateRequest,
  InsuranceController.getAllInsurances
);

// Get insurance summary (admin only)
router.get(
  '/insurances/summary',
  authenticate,
  requireRole('admin'),
  [
    query('building_id').optional().isUUID().withMessage('Invalid building ID'),
  ],
  validateRequest,
  InsuranceController.getInsuranceSummary
);

// Get insurance by ID (admin only)
router.get(
  '/insurances/:id',
  authenticate,
  requireRole('admin'),
  [
    param('id').isUUID().withMessage('Invalid insurance ID'),
  ],
  validateRequest,
  InsuranceController.getInsuranceById
);

// Deposit insurance to owner (admin only)
router.post(
  '/insurances/:id/deposit-to-owner',
  authenticate,
  requireRole('admin'),
  [
    param('id').isUUID().withMessage('Invalid insurance ID'),
    body('owner_id').isUUID().withMessage('Invalid owner ID'),
    body('notes').optional().isString(),
    body('notes_ar').optional().isString(),
  ],
  validateRequest,
  InsuranceController.depositToOwner
);

// Deposit all building insurances to owner (admin only)
router.post(
  '/insurances/building/:buildingId/deposit-to-owner',
  authenticate,
  requireRole('admin'),
  [
    param('buildingId').isUUID().withMessage('Invalid building ID'),
    body('owner_id').isUUID().withMessage('Invalid owner ID'),
    body('notes').optional().isString(),
    body('notes_ar').optional().isString(),
  ],
  validateRequest,
  InsuranceController.depositBuildingInsurances
);

// Return insurance to tenant (admin only)
router.post(
  '/insurances/:id/return-to-tenant',
  authenticate,
  requireRole('admin'),
  [
    param('id').isUUID().withMessage('Invalid insurance ID'),
    body('notes').optional().isString(),
    body('notes_ar').optional().isString(),
  ],
  validateRequest,
  InsuranceController.returnToTenant
);

// Get owner deposits (owner can view their own, admin can view any)
router.get(
  '/insurances/owner/:ownerId/deposits',
  authenticate,
  [
    param('ownerId').isUUID().withMessage('Invalid owner ID'),
  ],
  validateRequest,
  async (req: Request, res: Response, next: NextFunction) => {
    // Check if user is admin or the owner themselves
    const user = (req as any).user;
    const { ownerId } = req.params;
    
    if (user.role === 'admin' || user.id === ownerId) {
      return next();
    }
    
    return res.status(403).json({
      success: false,
      message: 'Forbidden',
      message_ar: 'غير مسموح',
      timestamp: new Date().toISOString(),
    });
  },
  InsuranceController.getOwnerDeposits
);

export default router;

