import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { ApiResponse } from '../types';

export const validateRequest = (req: Request, res: Response, next: NextFunction) => {
  // Log request body for debugging
  if (req.path.includes('/auth/login')) {
    console.log('Validation middleware - Request body:', {
      email_or_phone: req.body.email_or_phone ? `${req.body.email_or_phone.substring(0, 3)}***` : 'missing',
      password: req.body.password ? '***' : 'missing',
      bodyKeys: Object.keys(req.body),
    });
  }

  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    console.log('Validation errors:', errors.array());
    const response: ApiResponse = {
      success: false,
      error: 'Validation failed',
      message: 'Invalid input data',
      message_ar: 'بيانات الإدخال غير صحيحة',
      data: errors.array(),
      timestamp: new Date().toISOString(),
    };
    
    return res.status(400).json(response);
  }
  
  next();
};
