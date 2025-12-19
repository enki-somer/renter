import { Router, Request } from 'express';
import { TenantController } from '../controllers/tenant.controller';
import { ComplaintController } from '../controllers/complaint.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import multer from 'multer';

const router = Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images (JPEG, PNG) are allowed'));
    }
  },
});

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

// Complaints
router.post(
  '/complaints',
  upload.single('image'),
  ComplaintController.createComplaint
);

router.get(
  '/complaints',
  ComplaintController.getComplaints
);

export default router;

