import { Router } from 'express';
import { CollectorController } from '../controllers/collector.controller';
import { body, param, query } from 'express-validator';
import { validateRequest } from '../middleware/validation.middleware';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

// Collector routes
router.get(
  '/collectors',
  [
    query('month').optional().isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
    query('year').optional().isInt({ min: 2000 }).withMessage('Year must be a valid year'),
  ],
  validateRequest,
  CollectorController.getAllCollectors
);

router.post(
  '/collectors',
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('username').notEmpty().withMessage('Username is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('phone').optional().isMobilePhone('any').withMessage('Invalid phone number'),
    body('building_ids').optional().isArray().withMessage('building_ids must be an array'),
  ],
  validateRequest,
  CollectorController.createCollector
);

// Collector self-service routes (must be before /collectors/:id)
router.get(
  '/collectors/me/buildings',
  authenticate,
  requireRole('collector'),
  validateRequest,
  CollectorController.getMyBuildings
);

router.get(
  '/collectors/me/owners',
  authenticate,
  requireRole('collector'),
  validateRequest,
  CollectorController.getMyOwners
);

router.get(
  '/collectors/me/units',
  authenticate,
  requireRole('collector'),
  [
    query('month').optional().isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
    query('year').optional().isInt({ min: 2000 }).withMessage('Year must be a valid year'),
    query('building_id').optional().isUUID().withMessage('building_id must be a valid UUID'),
  ],
  validateRequest,
  CollectorController.getMyUnits
);

router.get(
  '/collectors/me/dashboard',
  authenticate,
  requireRole('collector'),
  [
    query('month').optional().isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
    query('year').optional().isInt({ min: 2000 }).withMessage('Year must be a valid year'),
    query('building_id').optional().isUUID().withMessage('building_id must be a valid UUID'),
  ],
  validateRequest,
  CollectorController.getMyDashboard
);

router.post(
  '/collectors/me/collections',
  authenticate,
  requireRole('collector'),
  [
    body('lease_id').trim().notEmpty().isUUID().withMessage('lease_id must be a valid UUID'),
    body('amount').toFloat().isFloat({ min: 0.01 }).withMessage('amount must be a positive number'),
    body('payment_method').trim().isIn(['cash', 'bank_transfer', 'check']).withMessage('payment_method must be cash, bank_transfer, or check'),
    body('period_month').toInt().isInt({ min: 1, max: 12 }).withMessage('period_month must be between 1 and 12'),
    body('period_year').toInt().isInt({ min: 2000 }).withMessage('period_year must be a valid year'),
    body('notes').optional().trim().isString().withMessage('notes must be a string'),
  ],
  validateRequest,
  CollectorController.recordCollection
);

router.get(
  '/collectors/me/receipts/:leaseId',
  authenticate,
  requireRole('collector'),
  [
    param('leaseId').isUUID().withMessage('Invalid lease ID'),
  ],
  validateRequest,
  CollectorController.getReceiptsByLease
);

router.put(
  '/collectors/me/profile',
  authenticate,
  requireRole('collector'),
  [
    body('name').optional().notEmpty().withMessage('Name cannot be empty'),
    body('phone').optional().isMobilePhone('any').withMessage('Invalid phone number'),
  ],
  validateRequest,
  CollectorController.updateMyProfile
);

router.put(
  '/collectors/me/password',
  authenticate,
  requireRole('collector'),
  [
    body('current_password').notEmpty().withMessage('Current password is required'),
    body('new_password').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  ],
  validateRequest,
  CollectorController.changeMyPassword
);

router.get(
  '/collectors/:id',
  [
    param('id').isUUID().withMessage('Invalid collector ID'),
    query('month').optional().isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
    query('year').optional().isInt({ min: 2000 }).withMessage('Year must be a valid year'),
  ],
  validateRequest,
  CollectorController.getCollectorById
);

router.put(
  '/collectors/:id',
  [
    param('id').isUUID().withMessage('Invalid collector ID'),
    body('name').optional().notEmpty().withMessage('Name cannot be empty'),
    body('username').optional().notEmpty().withMessage('Username cannot be empty'),
    body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('phone').optional().isMobilePhone('any').withMessage('Invalid phone number'),
    body('status').optional().isIn(['active', 'inactive']).withMessage('Status must be active or inactive'),
    body('national_id').optional().isString().withMessage('national_id must be a string'),
    body('documents').optional().isArray().withMessage('documents must be an array'),
  ],
  validateRequest,
  CollectorController.updateCollector
);

router.delete(
  '/collectors/:id',
  [
    param('id').isUUID().withMessage('Invalid collector ID'),
  ],
  validateRequest,
  CollectorController.deleteCollector
);

router.post(
  '/collectors/:id/buildings',
  [
    param('id').isUUID().withMessage('Invalid collector ID'),
    body('building_ids').isArray({ min: 0 }).withMessage('building_ids must be an array'),
    body('building_ids.*').isUUID().withMessage('All building IDs must be valid UUIDs'),
  ],
  validateRequest,
  CollectorController.assignBuildings
);

router.delete(
  '/collectors/:id/buildings/:buildingId',
  [
    param('id').isUUID().withMessage('Invalid collector ID'),
    param('buildingId').isUUID().withMessage('Invalid building ID'),
  ],
  validateRequest,
  CollectorController.unassignBuilding
);

router.get(
  '/collectors/:id/stats',
  [
    param('id').isUUID().withMessage('Invalid collector ID'),
    query('month').optional().isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
    query('year').optional().isInt({ min: 2000 }).withMessage('Year must be a valid year'),
  ],
  validateRequest,
  CollectorController.getCollectorStats
);

router.post(
  '/admin/collections',
  authenticate,
  requireRole('admin'),
  [
    body('lease_id').isUUID().withMessage('lease_id must be a valid UUID'),
    body('amount').isFloat({ min: 0.01 }).withMessage('amount must be a positive number'),
    body('payment_method').isIn(['cash', 'bank_transfer', 'check']).withMessage('payment_method must be cash, bank_transfer, or check'),
    body('period_month').isInt({ min: 1, max: 12 }).withMessage('period_month must be between 1 and 12'),
    body('period_year').isInt({ min: 2000 }).withMessage('period_year must be a valid year'),
    body('notes').optional().isString().withMessage('notes must be a string'),
    body('is_advance_payment').optional().isBoolean().withMessage('is_advance_payment must be a boolean'),
    body('advance_period_months').optional().isInt({ min: 1, max: 12 }).withMessage('advance_period_months must be between 1 and 12'),
    body('advance_start_month').optional().isInt({ min: 1, max: 12 }).withMessage('advance_start_month must be between 1 and 12'),
    body('advance_start_year').optional().isInt({ min: 2000 }).withMessage('advance_start_year must be a valid year'),
  ],
  validateRequest,
  CollectorController.recordAdminCollection
);

router.post(
  '/collectors/admin/insurance-payment',
  authenticate,
  requireRole('admin'),
  [
    body('lease_id').isUUID().withMessage('lease_id must be a valid UUID'),
    body('amount').isFloat({ min: 0.01 }).withMessage('amount must be a positive number'),
    body('payment_method').isIn(['cash', 'bank_transfer', 'check']).withMessage('payment_method must be cash, bank_transfer, or check'),
    body('notes').optional().isString().withMessage('notes must be a string'),
  ],
  validateRequest,
  CollectorController.recordInsurancePayment
);

// Admin routes for collector details
router.get(
  '/admin/collectors/:id/receipts',
  authenticate,
  requireRole('admin'),
  [
    param('id').isUUID().withMessage('Invalid collector ID'),
    query('month').optional().isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
    query('year').optional().isInt({ min: 2000 }).withMessage('Year must be a valid year'),
  ],
  validateRequest,
  CollectorController.getCollectorReceipts
);

// Get all receipts from all collectors
router.get(
  '/admin/collectors/receipts',
  authenticate,
  requireRole('admin'),
  [
    query('month').optional().isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
    query('year').optional().isInt({ min: 2000 }).withMessage('Year must be a valid year'),
    query('collectorId').optional().isUUID().withMessage('Invalid collector ID'),
  ],
  validateRequest,
  CollectorController.getAllCollectorReceipts
);

router.get(
  '/admin/collectors/:id/expenses',
  authenticate,
  requireRole('admin'),
  [
    param('id').isUUID().withMessage('Invalid collector ID'),
  ],
  validateRequest,
  CollectorController.getCollectorExpenses
);

router.get(
  '/admin/collectors/:id/activities',
  authenticate,
  requireRole('admin'),
  [
    param('id').isUUID().withMessage('Invalid collector ID'),
    query('month').optional().isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
    query('year').optional().isInt({ min: 2000 }).withMessage('Year must be a valid year'),
  ],
  validateRequest,
  CollectorController.getCollectorActivities
);

router.get(
  '/admin/collectors/:id/buildings/stats',
  authenticate,
  requireRole('admin'),
  [
    param('id').isUUID().withMessage('Invalid collector ID'),
    query('month').optional().isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
    query('year').optional().isInt({ min: 2000 }).withMessage('Year must be a valid year'),
  ],
  validateRequest,
  CollectorController.getCollectorBuildingStats
);

// ── Collector Salary Routes (admin only) ──────────────────────────────────────

router.post(
  '/admin/collectors/salary-payment/batch-all',
  authenticate,
  requireRole('admin'),
  [
    body('year').isInt({ min: 2000, max: 2100 }).withMessage('year must be valid'),
    body('month').isInt({ min: 1, max: 12 }).withMessage('month must be 1-12'),
    body('notes').optional().isString(),
    body('exclude_collector_ids').optional().isArray(),
    body('exclude_collector_ids.*').optional().isUUID(),
  ],
  validateRequest,
  CollectorController.payBatchAllCollectorSalaries
);

router.get(
  '/admin/collectors/with-salary',
  authenticate,
  requireRole('admin'),
  [query('building_id').optional().isUUID()],
  validateRequest,
  CollectorController.getCollectorsWithSalary
);

router.put(
  '/admin/collectors/:id/buildings/:buildingId/salary',
  authenticate,
  requireRole('admin'),
  [
    param('id').isUUID().withMessage('Invalid collector ID'),
    param('buildingId').isUUID().withMessage('Invalid building ID'),
    body('monthly_salary').isFloat({ min: 0 }).withMessage('monthly_salary must be >= 0'),
  ],
  validateRequest,
  CollectorController.setCollectorBuildingSalary
);

router.get(
  '/admin/collectors/:id/salary-payments',
  authenticate,
  requireRole('admin'),
  [
    param('id').isUUID().withMessage('Invalid collector ID'),
    query('building_id').optional().isUUID(),
  ],
  validateRequest,
  CollectorController.getCollectorSalaryPayments
);

router.post(
  '/admin/collectors/:id/buildings/:buildingId/salary-payment',
  authenticate,
  requireRole('admin'),
  [
    param('id').isUUID().withMessage('Invalid collector ID'),
    param('buildingId').isUUID().withMessage('Invalid building ID'),
    body('year').isInt({ min: 2000, max: 2100 }).withMessage('year must be valid'),
    body('month').isInt({ min: 1, max: 12 }).withMessage('month must be 1-12'),
    body('notes').optional().isString(),
  ],
  validateRequest,
  CollectorController.payCollectorSalary
);

router.post(
  '/admin/buildings/:id/collector-salary-payment/batch',
  authenticate,
  requireRole('admin'),
  [
    param('id').isUUID().withMessage('Invalid building ID'),
    body('year').isInt({ min: 2000, max: 2100 }).withMessage('year must be valid'),
    body('month').isInt({ min: 1, max: 12 }).withMessage('month must be 1-12'),
    body('notes').optional().isString(),
  ],
  validateRequest,
  CollectorController.payBatchCollectorSalaries
);

export default router;

