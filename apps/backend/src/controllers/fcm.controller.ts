import { Request, Response } from 'express';
import { FCMService } from '../services/fcm.service';
import { ApiResponse } from '../types';

export class FCMController {
  /**
   * Register FCM token
   * POST /api/fcm/register
   */
  static async registerToken(req: Request, res: Response) {
    try {
      if (!req.user) {
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated',
          message_ar: 'غير مصادق عليه',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      const { token, device_type, device_name, platform } = req.body;

      if (!token) {
        const response: ApiResponse = {
          success: false,
          message: 'FCM token is required',
          message_ar: 'رمز FCM مطلوب',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      await FCMService.registerToken(req.user.id, token, {
        device_type,
        device_name,
        platform,
      });

      const response: ApiResponse = {
        success: true,
        message: 'FCM token registered successfully',
        message_ar: 'تم تسجيل رمز الإشعارات بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error registering FCM token:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to register FCM token',
        message_ar: 'فشل في تسجيل رمز الإشعارات',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Unregister FCM token
   * DELETE /api/fcm/unregister
   */
  static async unregisterToken(req: Request, res: Response) {
    try {
      const { token } = req.body;

      if (!token) {
        const response: ApiResponse = {
          success: false,
          message: 'FCM token is required',
          message_ar: 'رمز FCM مطلوب',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      await FCMService.deleteToken(token);

      const response: ApiResponse = {
        success: true,
        message: 'FCM token unregistered successfully',
        message_ar: 'تم إلغاء تسجيل رمز الإشعارات بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error unregistering FCM token:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to unregister FCM token',
        message_ar: 'فشل في إلغاء تسجيل رمز الإشعارات',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get user notifications
   * GET /api/notifications?limit=50&offset=0&unread_only=false
   */
  static async getNotifications(req: Request, res: Response) {
    try {
      if (!req.user) {
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated',
          message_ar: 'غير مصادق عليه',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const unreadOnly = req.query.unread_only === 'true';

      const notifications = await FCMService.getUserNotifications(
        req.user.id,
        limit,
        offset,
        unreadOnly
      );

      const unreadCount = await FCMService.getUnreadCount(req.user.id);

      const response: ApiResponse = {
        success: true,
        data: {
          notifications,
          unread_count: unreadCount,
          total: notifications.length,
        },
        message: 'Notifications retrieved successfully',
        message_ar: 'تم استرجاع الإشعارات بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting notifications:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve notifications',
        message_ar: 'فشل في استرجاع الإشعارات',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get unread notification count
   * GET /api/notifications/unread-count
   */
  static async getUnreadCount(req: Request, res: Response) {
    try {
      if (!req.user) {
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated',
          message_ar: 'غير مصادق عليه',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      const count = await FCMService.getUnreadCount(req.user.id);

      const response: ApiResponse = {
        success: true,
        data: { count },
        message: 'Unread count retrieved successfully',
        message_ar: 'تم استرجاع عدد الإشعارات غير المقروءة بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting unread count:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to retrieve unread count',
        message_ar: 'فشل في استرجاع عدد الإشعارات غير المقروءة',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Mark notification as read
   * PUT /api/notifications/:id/read
   */
  static async markAsRead(req: Request, res: Response) {
    try {
      if (!req.user) {
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated',
          message_ar: 'غير مصادق عليه',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      const { id } = req.params;

      await FCMService.markAsRead(id, req.user.id);

      const response: ApiResponse = {
        success: true,
        message: 'Notification marked as read',
        message_ar: 'تم تعليم الإشعار كمقروء',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error marking notification as read:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to mark notification as read',
        message_ar: 'فشل في تعليم الإشعار كمقروء',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Mark all notifications as read
   * PUT /api/notifications/read-all
   */
  static async markAllAsRead(req: Request, res: Response) {
    try {
      if (!req.user) {
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated',
          message_ar: 'غير مصادق عليه',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      await FCMService.markAllAsRead(req.user.id);

      const response: ApiResponse = {
        success: true,
        message: 'All notifications marked as read',
        message_ar: 'تم تعليم جميع الإشعارات كمقروءة',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error marking all notifications as read:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to mark all notifications as read',
        message_ar: 'فشل في تعليم جميع الإشعارات كمقروءة',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }
}





