import { Router } from 'express';
import { OwnerController } from '../controllers/owner.controller';
import { param, body } from 'express-validator';
import { validateRequest } from '../middleware/validation.middleware';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

// Owner routes
router.get(
  '/owners',
  validateRequest,
  OwnerController.getAllOwners
);

router.post(
  '/owners',
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('username').notEmpty().withMessage('Username is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validateRequest,
  OwnerController.createOwner
);

router.get(
  '/owners/:id',
  [
    param('id').isUUID().withMessage('Invalid owner ID'),
  ],
  validateRequest,
  OwnerController.getOwnerById
);

router.put(
  '/owners/:id',
  [
    param('id').isUUID().withMessage('Invalid owner ID'),
    body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validateRequest,
  OwnerController.updateOwner
);

router.delete(
  '/owners/:id',
  [
    param('id').isUUID().withMessage('Invalid owner ID'),
  ],
  validateRequest,
  OwnerController.deleteOwner
);

router.post(
  '/owners/:id/buildings',
  [
    param('id').isUUID().withMessage('Invalid owner ID'),
    body('building_id').isUUID().withMessage('Invalid building ID'),
    body('owner_area_sqm').isFloat({ min: 0.01 }).withMessage('Owner area must be greater than 0'),
  ],
  validateRequest,
  OwnerController.linkOwnerToBuilding
);

router.get(
  '/owners/:id/buildings',
  [
    param('id').isUUID().withMessage('Invalid owner ID'),
  ],
  validateRequest,
  OwnerController.getOwnerBuildings
);

router.put(
  '/owners/:id/buildings/:buildingId',
  [
    param('id').isUUID().withMessage('Invalid owner ID'),
    param('buildingId').isUUID().withMessage('Invalid building ID'),
    body('owner_area_sqm').isFloat({ min: 0.01 }).withMessage('Owner area must be greater than 0'),
  ],
  validateRequest,
  OwnerController.updateOwnerBuildingArea
);

router.delete(
  '/owners/:id/buildings/:buildingId',
  [
    param('id').isUUID().withMessage('Invalid owner ID'),
    param('buildingId').isUUID().withMessage('Invalid building ID'),
  ],
  validateRequest,
  OwnerController.unlinkOwnerFromBuilding
);

// Owner "me" routes (for authenticated owners)
router.get(
  '/owners/me/dashboard',
  authenticate,
  requireRole('owner'),
  OwnerController.getMyDashboard
);

router.get(
  '/owners/me/buildings/:buildingId/details',
  [
    authenticate,
    requireRole('owner'),
    param('buildingId').isUUID().withMessage('Invalid building ID'),
  ],
  validateRequest,
  OwnerController.getMyBuildingDetails
);

router.get(
  '/owners/me/audit-trail',
  authenticate,
  requireRole('owner'),
  OwnerController.getMyAuditTrail
);

router.get(
  '/owners/me/financial-summary',
  authenticate,
  requireRole('owner'),
  OwnerController.getMyFinancialSummary
);

router.get(
  '/owners/me/receipts',
  authenticate,
  requireRole('owner'),
  OwnerController.getMyReceipts
);

router.get(
  '/owners/me/expense-receipts',
  authenticate,
  requireRole('owner'),
  OwnerController.getMyExpenseReceipts
);

router.get(
  '/owners/me/lease-cancellation-refunds',
  authenticate,
  requireRole('owner'),
  OwnerController.getMyLeaseCancellationRefunds
);

router.get(
  '/owners/me/renters',
  authenticate,
  requireRole('owner'),
  OwnerController.getMyRenters
);

router.get(
  '/owners/me/complaints',
  authenticate,
  requireRole('owner'),
  OwnerController.getMyComplaints
);

export default router;

