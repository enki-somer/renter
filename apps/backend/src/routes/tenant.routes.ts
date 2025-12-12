import { Router } from 'express';
import { TenantController } from '../controllers/tenant.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

// All tenant routes require authentication and tenant role
router.use(authenticate);
router.use(requireRole('tenant'));

// Tenant dashboard
router.get('/dashboard', TenantController.getDashboard);

// Payment history
router.get('/payments', TenantController.getPaymentHistory);

// Payment receipt
router.get('/payments/:id/receipt', TenantController.getPaymentReceipt);

// Building rules
router.get('/building-rules', TenantController.getBuildingRules);

export default router;

