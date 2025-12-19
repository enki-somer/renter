import { Router } from 'express';
import { ComplaintController } from '../controllers/complaint.controller';
import { param, body, query } from 'express-validator';
import { validateRequest } from '../middleware/validation.middleware';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

// Admin and Collector routes for managing complaints
router.get(
  '/admin/complaints',
  authenticate,
  requireRole('admin', 'collector'),
  [
    query('status').optional().isIn(['pending', 'in_progress', 'resolved', 'closed']).withMessage('Invalid status'),
  ],
  validateRequest,
  ComplaintController.getAllComplaints
);

router.put(
  '/admin/complaints/:id/resolve',
  authenticate,
  requireRole('admin', 'collector'),
  [
    param('id').isUUID().withMessage('Invalid complaint ID'),
  ],
  validateRequest,
  ComplaintController.resolveComplaint
);

router.put(
  '/admin/complaints/:id/update-status',
  authenticate,
  requireRole('admin', 'collector'),
  [
    param('id').isUUID().withMessage('Invalid complaint ID'),
    body('status').isIn(['pending', 'in_progress', 'resolved', 'closed']).withMessage('Invalid status'),
  ],
  validateRequest,
  ComplaintController.updateComplaintStatus
);

export default router;




