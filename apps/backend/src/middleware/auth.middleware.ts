import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { ApiResponse } from '../types';

/**
 * Middleware to verify JWT token from httpOnly cookie or Bearer token
 */
export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Debug logging for image proxy endpoints
    const isImageRequest = req.path.startsWith('/api/images/') || req.path.startsWith('/images/');
    if (isImageRequest) {
      console.log('🔍 Image request auth check:', {
        path: req.path,
        method: req.method,
        hasCookie: !!req.cookies?.authToken,
        authHeader: req.headers.authorization ? 'present' : 'missing',
        allHeaders: Object.keys(req.headers),
        authorizationHeader: req.headers.authorization
      });
    }
    
    // Get token from cookie (for web) or Authorization header (for mobile)
    let token = req.cookies?.authToken;
    
    // If no cookie, check Authorization header for Bearer token
    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
      // Also check X-Authorization header (some proxies use this)
      if (!token) {
        const xAuthHeader = req.headers['x-authorization'] as string;
        if (xAuthHeader && xAuthHeader.startsWith('Bearer ')) {
          token = xAuthHeader.substring(7);
        }
      }
      // Fallback: check query parameter (for image requests if headers are stripped by proxy)
      if (!token && isImageRequest) {
        const queryToken = req.query.token as string;
        if (queryToken) {
          token = queryToken;
        }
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

