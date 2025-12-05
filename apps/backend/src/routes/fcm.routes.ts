import { Router } from 'express';
import { FCMController } from '../controllers/fcm.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Register/unregister FCM tokens
router.post('/fcm/register', authenticate, FCMController.registerToken);
router.delete('/fcm/unregister', authenticate, FCMController.unregisterToken);

// Notification management
router.get('/notifications', authenticate, FCMController.getNotifications);
router.get('/notifications/unread-count', authenticate, FCMController.getUnreadCount);
router.put('/notifications/:id/read', authenticate, FCMController.markAsRead);
router.put('/notifications/read-all', authenticate, FCMController.markAllAsRead);

export default router;

