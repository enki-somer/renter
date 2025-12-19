import { Router } from 'express';
import { AdvanceReceiptController } from '../controllers/advance-receipt.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get receipt by ID (admin or owner self)
router.get('/:id', AdvanceReceiptController.getReceiptById);

// Get all receipts for an advance (admin or owner self)
router.get('/advance/:advanceId', AdvanceReceiptController.getReceiptsByAdvance);

// Get all receipts for an owner (admin or owner self)
router.get('/owner/:ownerId', AdvanceReceiptController.getReceiptsByOwner);

// Get all receipts created by an admin (admin only)
router.get('/admin/:adminId', requireRole('admin'), AdvanceReceiptController.getReceiptsByAdmin);

export default router;







