import { Router } from 'express';
import { PaymentController } from '../controllers/payment.controller';
import { body, param, query } from 'express-validator';
import { validateRequest } from '../middleware/validation.middleware';

const router = Router();

// ===========================================
// PAYMENT GENERATION ROUTES
// ===========================================

/**
 * Generate monthly payments for all active leases
 * POST /api/payments/generate
 */
router.post(
  '/payments/generate',
  [
    body('month')
      .optional()
      .isInt({ min: 1, max: 12 })
      .withMessage('Month must be between 1 and 12'),
    body('year')
      .optional()
      .isInt({ min: 2020, max: 2030 })
      .withMessage('Year must be between 2020 and 2030'),
  ],
  validateRequest,
  PaymentController.generateMonthlyPayments
);

/**
 * Generate all payments for a specific lease
 * POST /api/payments/generate-lease/:leaseId
 */
router.post(
  '/payments/generate-lease/:leaseId',
  [
    param('leaseId')
      .isUUID()
      .withMessage('Invalid lease ID format'),
  ],
  validateRequest,
  PaymentController.generateAllLeasePayments
);

// ===========================================
// CASH COLLECTION ROUTES
// ===========================================

/**
 * Collect cash payment (full or partial)
 * POST /api/payments/collect
 */
router.post(
  '/payments/collect',
  [
    body('payment_id')
      .isUUID()
      .withMessage('Invalid payment ID format'),
    body('amount_paid')
      .isFloat({ min: 0.01 })
      .withMessage('Payment amount must be greater than 0'),
    body('collector_name')
      .trim()
      .isLength({ min: 1, max: 255 })
      .withMessage('Collector name is required and must be less than 255 characters'),
    body('notes')
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Notes must be less than 1000 characters'),
  ],
  validateRequest,
  PaymentController.collectCashPayment
);

// ===========================================
// PAYMENT QUERY ROUTES
// ===========================================

/**
 * Get payments grouped by lease (for cleaner table display)
 * GET /api/payments/grouped
 */
router.get(
  '/payments/grouped',
  [
    query('status')
      .optional()
      .isIn(['pending', 'paid', 'partial', 'overdue'])
      .withMessage('Status must be pending, paid, partial, or overdue'),
    query('month')
      .optional()
      .isInt({ min: 1, max: 12 })
      .withMessage('Month must be between 1 and 12'),
    query('year')
      .optional()
      .isInt({ min: 2020, max: 2030 })
      .withMessage('Year must be between 2020 and 2030'),
    query('building_id')
      .optional()
      .isUUID()
      .withMessage('Invalid building ID format'),
  ],
  validateRequest,
  PaymentController.getGroupedPayments
);

/**
 * Get all payments with filtering
 * GET /api/payments
 */
router.get(
  '/payments',
  [
    query('status')
      .optional()
      .isIn(['pending', 'paid', 'partial', 'overdue'])
      .withMessage('Status must be pending, paid, partial, or overdue'),
    query('month')
      .optional()
      .isInt({ min: 1, max: 12 })
      .withMessage('Month must be between 1 and 12'),
    query('year')
      .optional()
      .isInt({ min: 2020, max: 2030 })
      .withMessage('Year must be between 2020 and 2030'),
    query('building_id')
      .optional()
      .isUUID()
      .withMessage('Invalid building ID format'),
  ],
  validateRequest,
  PaymentController.getAllPayments
);

/**
 * Get payments due this month
 * GET /api/payments/due
 */
router.get(
  '/payments/due',
  [
    query('month')
      .optional()
      .isInt({ min: 1, max: 12 })
      .withMessage('Month must be between 1 and 12'),
    query('year')
      .optional()
      .isInt({ min: 2020, max: 2030 })
      .withMessage('Year must be between 2020 and 2030'),
  ],
  validateRequest,
  PaymentController.getPaymentsDue
);

/**
 * Get overdue payments
 * GET /api/payments/overdue
 */
router.get('/payments/overdue', PaymentController.getOverduePayments);

/**
 * Get payment statistics
 * GET /api/payments/stats
 */
router.get(
  '/payments/stats',
  [
    query('month')
      .optional()
      .isInt({ min: 1, max: 12 })
      .withMessage('Month must be between 1 and 12'),
    query('year')
      .optional()
      .isInt({ min: 2020, max: 2030 })
      .withMessage('Year must be between 2020 and 2030'),
  ],
  validateRequest,
  PaymentController.getPaymentStats
);

/**
 * Get payment dashboard data
 * GET /api/payments/dashboard
 */
router.get(
  '/payments/dashboard',
  [
    query('month')
      .optional()
      .isInt({ min: 1, max: 12 })
      .withMessage('Month must be between 1 and 12'),
    query('year')
      .optional()
      .isInt({ min: 2020, max: 2030 })
      .withMessage('Year must be between 2020 and 2030'),
  ],
  validateRequest,
  PaymentController.getPaymentDashboard
);

// ===========================================
// RECEIPT ROUTES
// ===========================================

/**
 * Get receipt by ID
 * GET /api/receipts/:id
 */
router.get(
  '/receipts/:id',
  [
    param('id')
      .isUUID()
      .withMessage('Invalid receipt ID format'),
  ],
  validateRequest,
  PaymentController.getReceiptById
);

// ===========================================
// CARRYOVER SYSTEM ROUTES
// ===========================================

/**
 * Collect carryover payment using FIFO logic
 * POST /api/payments/collect-carryover
 */
router.post(
  '/payments/collect-carryover',
  [
    body('leaseId')
      .isUUID()
      .withMessage('Invalid lease ID format'),
    body('amountPaid')
      .isFloat({ min: 0.01 })
      .withMessage('Payment amount must be greater than 0'),
    body('collectorName')
      .isString()
      .isLength({ min: 1, max: 255 })
      .withMessage('Collector name is required and must be less than 255 characters'),
    body('notes')
      .optional()
      .isString()
      .isLength({ max: 1000 })
      .withMessage('Notes must be less than 1000 characters'),
  ],
  validateRequest,
  PaymentController.collectCarryoverPayment
);

/**
 * Get carryover breakdown for a specific payment
 * GET /api/payments/:paymentId/carryover-breakdown
 */
router.get(
  '/payments/:paymentId/carryover-breakdown',
  [
    param('paymentId')
      .isUUID()
      .withMessage('Invalid payment ID format'),
  ],
  validateRequest,
  PaymentController.getCarryoverBreakdown
);

/**
 * Get carryover history for a payment
 * GET /api/payments/:paymentId/carryover-history
 */
router.get(
  '/payments/:paymentId/carryover-history',
  [
    param('paymentId')
      .isUUID()
      .withMessage('Invalid payment ID format'),
  ],
  validateRequest,
  PaymentController.getCarryoverHistory
);

/**
 * Get lease summary with carryover information
 * GET /api/payments/lease/:leaseId/summary
 */
router.get(
  '/payments/lease/:leaseId/summary',
  [
    param('leaseId')
      .isUUID()
      .withMessage('Invalid lease ID format'),
  ],
  validateRequest,
  PaymentController.getLeaseSummary
);

export default router;

