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
      .isNumeric({ no_symbols: false })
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

export default router;

