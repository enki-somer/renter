import { Router, Request } from 'express';
import { TenantController } from '../controllers/tenant.controller';
import { ComplaintController } from '../controllers/complaint.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { body } from 'express-validator';
import { validateRequest } from '../middleware/validation.middleware';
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
  upload.array('images', 5),
  ComplaintController.createComplaint
);

router.get(
  '/complaints',
  ComplaintController.getComplaints
);

router.put(
  '/complaints/:id/approve',
  ComplaintController.approveComplaint
);

router.put(
  '/complaints/:id/reopen',
  upload.fields([{ name: 'images', maxCount: 5 }]),
  ComplaintController.reopenComplaint
);

// Profile management
router.get('/profile', TenantController.getProfile);

router.put(
  '/profile',
  upload.single('profile_picture'),
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 1 })
      .withMessage('Name cannot be empty'),
    body('phone')
      .optional()
      .isMobilePhone('any')
      .withMessage('Invalid phone number'),
    body('email')
      .optional()
      .isEmail()
      .withMessage('Invalid email address'),
  ],
  validateRequest,
  TenantController.updateProfile
);

router.put(
  '/password',
  [
    body('current_password')
      .notEmpty()
      .withMessage('Current password is required'),
    body('new_password')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters'),
  ],
  validateRequest,
  TenantController.changePassword
);

export default router;

