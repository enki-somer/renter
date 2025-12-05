import { Request, Response } from 'express';
import { FCMService } from '../services/fcm.service';
import { ApiResponse } from '../types';

export class FCMController {
  /**
   * Register FCM token for authenticated user
   * POST /api/fcm/register
   */
  static async registerToken(req: Request, res: Response) {
    try {
      console.log('[FCM Controller] Token registration request received');
      
      if (!req.user) {
        console.warn('[FCM Controller] ❌ Not authenticated');
        const response: ApiResponse = {
          success: false,
          message: 'Not authenticated',
          message_ar: 'غير مصادق عليه',
          timestamp: new Date().toISOString(),
        };
        return res.status(401).json(response);
      }

      console.log('[FCM Controller] User authenticated:', {
        userId: req.user.id,
        role: req.user.role,
        email_or_phone: req.user.email_or_phone
      });

      const { token, device_info } = req.body;

      if (!token || typeof token !== 'string') {
        console.warn('[FCM Controller] ❌ Invalid token:', { token: token ? 'provided but invalid type' : 'missing' });
        const response: ApiResponse = {
          success: false,
          message: 'FCM token is required',
          message_ar: 'رمز FCM مطلوب',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      console.log('[FCM Controller] Registering token for user:', req.user.id);
      console.log('[FCM Controller] Token preview:', token.substring(0, 20) + '...');
      console.log('[FCM Controller] Device info:', device_info);

      // Allow all authenticated users to register tokens (admin, collector, owner)
      await FCMService.registerToken(req.user.id, token, device_info);

      console.log('[FCM Controller] ✅ Token registered successfully for user:', req.user.id);

      const response: ApiResponse = {
        success: true,
        message: 'FCM token registered successfully',
        message_ar: 'تم تسجيل رمز FCM بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error: any) {
      console.error('[FCM Controller] ❌ Error registering FCM token:', error);
      console.error('[FCM Controller] Error stack:', error.stack);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to register FCM token',
        message_ar: 'فشل في تسجيل رمز FCM',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Remove FCM token
   * DELETE /api/fcm/token/:token
   */
  static async removeToken(req: Request, res: Response) {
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

      const { token } = req.params;

      if (!token) {
        const response: ApiResponse = {
          success: false,
          message: 'Token is required',
          message_ar: 'الرمز مطلوب',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      await FCMService.removeToken(token);

      const response: ApiResponse = {
        success: true,
        message: 'FCM token removed successfully',
        message_ar: 'تم حذف رمز FCM بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error: any) {
      console.error('Error removing FCM token:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to remove FCM token',
        message_ar: 'فشل في حذف رمز FCM',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }

  /**
   * Remove all tokens for current user
   * DELETE /api/fcm/tokens
   */
  static async removeUserTokens(req: Request, res: Response) {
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

      await FCMService.removeUserTokens(req.user.id);

      const response: ApiResponse = {
        success: true,
        message: 'All FCM tokens removed successfully',
        message_ar: 'تم حذف جميع رموز FCM بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.status(200).json(response);
    } catch (error: any) {
      console.error('Error removing user FCM tokens:', error);
      
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to remove FCM tokens',
        message_ar: 'فشل في حذف رموز FCM',
        timestamp: new Date().toISOString(),
      };
      
      res.status(500).json(response);
    }
  }
}

