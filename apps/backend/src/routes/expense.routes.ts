import { Router, Request, Response, NextFunction } from 'express';
import { ExpenseController } from '../controllers/expense.controller';
import { body, param, query } from 'express-validator';
import { validateRequest } from '../middleware/validation.middleware';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import multer from 'multer';

const router = Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images (JPEG, PNG) and PDF are allowed'));
    }
  },
});

// Collector routes (require collector authentication)
router.post(
  '/collectors/me/expenses',
  authenticate,
  requireRole('collector'),
  upload.single('receipt_file'),
  [
    body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
    body('description').optional().isString().withMessage('Description must be a string'),
    body('description_ar').optional().isString().withMessage('Description (Arabic) must be a string'),
  ],
  validateRequest,
  ExpenseController.createExpense
);

router.get(
  '/collectors/me/expenses',
  authenticate,
  requireRole('collector'),
  [
    query('building_id').optional().isUUID().withMessage('building_id must be a valid UUID'),
  ],
  validateRequest,
  ExpenseController.getMyExpenses
);

// Admin routes
router.get(
  '/admin/expenses',
  authenticate,
  requireRole('admin'),
  [
    query('status').optional().isIn(['pending', 'approved', 'rejected']).withMessage('Invalid status'),
  ],
  validateRequest,
  ExpenseController.getAllExpenses
);

router.put(
  '/admin/expenses/:id/approve',
  authenticate,
  requireRole('admin'),
  [
    param('id').isUUID().withMessage('Invalid expense ID'),
    body('review_notes').optional().isString().withMessage('Review notes must be a string'),
  ],
  validateRequest,
  (req: Request, res: Response, next: NextFunction) => {
    req.body.status = 'approved';
    next();
  },
  ExpenseController.updateExpenseStatus
);

router.put(
  '/admin/expenses/:id/reject',
  authenticate,
  requireRole('admin'),
  [
    param('id').isUUID().withMessage('Invalid expense ID'),
    body('review_notes').optional().isString().withMessage('Review notes must be a string'),
  ],
  validateRequest,
  (req: Request, res: Response, next: NextFunction) => {
    req.body.status = 'rejected';
    next();
  },
  ExpenseController.updateExpenseStatus
);

export default router;

