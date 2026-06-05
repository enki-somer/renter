import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { body } from 'express-validator';
import { validateRequest } from '../middleware/validation.middleware';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Public routes
router.post(
  '/auth/login',
  [
    body('email_or_phone').notEmpty().withMessage('Email or phone is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validateRequest,
  AuthController.login
);

router.post('/auth/logout', AuthController.logout);

// Protected routes
router.get('/auth/me', authenticate, AuthController.getMe);
router.get('/auth/my-buildings', authenticate, AuthController.getMyBuildings);
router.put(
  '/auth/me/password',
  authenticate,
  [
    body('current_password').notEmpty().withMessage('Current password is required'),
    body('new_password').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  ],
  validateRequest,
  AuthController.changePassword
);

export default router;







