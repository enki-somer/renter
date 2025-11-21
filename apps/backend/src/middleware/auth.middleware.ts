import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { ApiResponse } from '../types';

/**
 * Middleware to verify JWT token from httpOnly cookie or Bearer token
 */
export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Get token from cookie (for web) or Authorization header (for mobile)
    let token = req.cookies?.authToken;
    
    // If no cookie, check Authorization header for Bearer token
    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    if (!token) {
      const response: ApiResponse = {
        success: false,
        message: 'Authentication required',
        message_ar: 'يجب تسجيل الدخول',
        timestamp: new Date().toISOString(),
      };
      return res.status(401).json(response);
    }

    // Verify token
    const decoded = AuthService.verifyToken(token);

    // Attach user info to request
    req.user = {
      id: decoded.id,
      email_or_phone: decoded.email_or_phone,
      role: decoded.role,
    };

    next();
  } catch (error: any) {
    const response: ApiResponse = {
      success: false,
      error: error.message,
      message: 'Invalid or expired token',
      message_ar: 'رمز غير صالح أو منتهي الصلاحية',
      timestamp: new Date().toISOString(),
    };
    return res.status(401).json(response);
  }
};

/**
 * Middleware to check if user has required role
 */
export const requireRole = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      const response: ApiResponse = {
        success: false,
        message: 'Authentication required',
        message_ar: 'يجب تسجيل الدخول',
        timestamp: new Date().toISOString(),
      };
      return res.status(401).json(response);
    }

    if (!roles.includes(req.user.role)) {
      const response: ApiResponse = {
        success: false,
        message: 'Insufficient permissions',
        message_ar: 'ليس لديك الصلاحيات الكافية',
        timestamp: new Date().toISOString(),
      };
      return res.status(403).json(response);
    }

    next();
  };
};

