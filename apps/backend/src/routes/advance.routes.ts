import { Router } from 'express';
import { AdvanceController } from '../controllers/advance.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get advances summary
router.get('/summary', AdvanceController.getAdvancesSummary);

// Create new advance (admin only)
router.post('/', requireRole('admin'), AdvanceController.createAdvance);

// Get all advances with filters (admin only)
router.get('/', requireRole('admin'), AdvanceController.getAdvances);


// Get advances for a specific owner (admin or owner self)
router.get('/owner/:ownerId', AdvanceController.getOwnerAdvances);

// Get advance by ID (admin or owner self)
router.get('/:id', AdvanceController.getAdvanceById);

// Update advance (admin only)
router.patch('/:id', requireRole('admin'), AdvanceController.updateAdvance);

// Settle advance (admin only)
router.post('/:id/settle', requireRole('admin'), AdvanceController.settleAdvance);

// Get settlement history (admin or owner self)
router.get('/:id/settlements', AdvanceController.getSettlementHistory);

// Delete advance (admin only)
router.delete('/:id', requireRole('admin'), AdvanceController.deleteAdvance);

export default router;







