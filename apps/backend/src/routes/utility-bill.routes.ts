import { Router, Request } from 'express';
import { UtilityBillController } from '../controllers/utility-bill.controller';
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

// Collector routes
router.post(
  '/collectors/me/bills',
  authenticate,
  requireRole('collector'),
  upload.single('bill_image'),
  UtilityBillController.createBill
);

router.get(
  '/collectors/me/bills',
  authenticate,
  requireRole('collector'),
  UtilityBillController.getCollectorBills
);

router.get(
  '/collectors/me/bills/recipients',
  authenticate,
  requireRole('collector'),
  UtilityBillController.getAvailableRecipients
);

router.put(
  '/collectors/me/bills/:id',
  authenticate,
  requireRole('collector'),
  upload.single('bill_image'), // Optional file upload for image replacement
  UtilityBillController.updateBill
);

router.delete(
  '/collectors/me/bills/:id',
  authenticate,
  requireRole('collector'),
  UtilityBillController.deleteBill
);

// Tenant routes
router.get(
  '/tenants/me/bills',
  authenticate,
  requireRole('tenant'),
  UtilityBillController.getTenantBills
);

router.patch(
  '/tenants/me/bills/:billId/acknowledge',
  authenticate,
  requireRole('tenant'),
  UtilityBillController.acknowledgeBill
);

export default router;

