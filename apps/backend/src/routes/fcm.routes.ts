import { Router } from 'express';
import { FCMController } from '../controllers/fcm.controller';
import { body, param } from 'express-validator';
import { validateRequest } from '../middleware/validation.middleware';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Register FCM token
router.post(
  '/fcm/register',
  authenticate,
  [
    body('token').notEmpty().withMessage('FCM token is required'),
    body('device_info').optional().isObject().withMessage('Device info must be an object'),
  ],
  validateRequest,
  FCMController.registerToken
);

// Remove specific FCM token
router.delete(
  '/fcm/token/:token',
  authenticate,
  [
    param('token').notEmpty().withMessage('Token is required'),
  ],
  validateRequest,
  FCMController.removeToken
);

// Remove all tokens for current user
router.delete(
  '/fcm/tokens',
  authenticate,
  FCMController.removeUserTokens
);

export default router;






