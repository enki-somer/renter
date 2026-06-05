import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { ApiResponse } from '../types';

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email_or_phone: string;
        role: string;
      };
    }
  }
}

export class AuthController {
  /**
   * Login user
   * POST /api/auth/login
   */
  static async login(req: Request, res: Response) {
    try {
      // Get values (express-validator already trimmed email_or_phone)
      const email_or_phone = req.body.email_or_phone;
      const password = req.body.password;

      // Log the incoming request for debugging
      console.log('AuthController.login - Received:', {
        email_or_phone: email_or_phone ? `${email_or_phone.substring(0, 3)}***` : 'missing',
        email_or_phone_length: email_or_phone?.length,
        email_or_phone_raw: JSON.stringify(req.body.email_or_phone),
        password: password ? '***' : 'missing',
        password_length: password?.length,
        bodyKeys: Object.keys(req.body),
      });

      if (!email_or_phone || !password) {
        const response: ApiResponse = {
          success: false,
          message: 'Email/phone and password are required',
          message_ar: 'البريد الإلكتروني/الهاتف وكلمة المرور مطلوبة',
          timestamp: new Date().toISOString(),
        };
        return res.status(400).json(response);
      }

      const { user, token } = await AuthService.login(email_or_phone, password);

      // Set httpOnly cookie with JWT token
      const isProduction = process.env.NODE_ENV === 'production';
      res.cookie('authToken', token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      });

      const response: ApiResponse = {
        success: true,
        data: { user, token },
        message: 'Login successful',
        message_ar: 'تم تسجيل الدخول بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error logging in:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Invalid credentials',
        message_ar: 'بيانات الدخول غير صحيحة',
        timestamp: new Date().toISOString(),
      };

      res.status(401).json(response);
    }
  }

  /**
   * Logout user
   * POST /api/auth/logout
   */
  static async logout(req: Request, res: Response) {
    try {
      // Clear auth cookie
      res.clearCookie('authToken');

      const response: ApiResponse = {
        success: true,
        message: 'Logout successful',
        message_ar: 'تم تسجيل الخروج بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error logging out:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to logout',
        message_ar: 'فشل في تسجيل الخروج',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get current user info
   * GET /api/auth/me
   */
  static async getMe(req: Request, res: Response) {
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

      const user = await AuthService.getUserById(req.user.id);

      if (!user) {
        const response: ApiResponse = {
          success: false,
          message: 'User not found',
          message_ar: 'المستخدم غير موجود',
          timestamp: new Date().toISOString(),
        };
        return res.status(404).json(response);
      }

      const response: ApiResponse = {
        success: true,
        data: { user },
        message: 'User retrieved successfully',
        message_ar: 'تم استرجاع معلومات المستخدم بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting user:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to get user',
        message_ar: 'فشل في استرجاع معلومات المستخدم',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }

  /**
   * Change current user's password
   * PUT /api/auth/me/password
   */
  static async changePassword(req: Request, res: Response) {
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

      const { current_password, new_password } = req.body;

      await AuthService.changePassword(req.user.id, current_password, new_password);

      const response: ApiResponse = {
        success: true,
        message: 'Password changed successfully',
        message_ar: 'تم تغيير كلمة المرور بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error changing password:', error);

      const isWrongPassword = error.message === 'Current password is incorrect';
      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: isWrongPassword ? 'Current password is incorrect' : 'Failed to change password',
        message_ar: isWrongPassword ? 'كلمة المرور الحالية غير صحيحة' : 'فشل في تغيير كلمة المرور',
        timestamp: new Date().toISOString(),
      };

      res.status(isWrongPassword ? 400 : 500).json(response);
    }
  }

  /**
   * Get user's assigned buildings
   * GET /api/auth/my-buildings
   */
  static async getMyBuildings(req: Request, res: Response) {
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

      const buildings = await AuthService.getUserBuildings(req.user.id, req.user.role);

      const response: ApiResponse = {
        success: true,
        data: buildings,
        message: 'Buildings retrieved successfully',
        message_ar: 'تم استرجاع المباني بنجاح',
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error getting buildings:', error);

      const response: ApiResponse = {
        success: false,
        error: error.message,
        message: 'Failed to get buildings',
        message_ar: 'فشل في استرجاع المباني',
        timestamp: new Date().toISOString(),
      };

      res.status(500).json(response);
    }
  }
}

