import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { ApiResponse } from '../types';

const VALIDATION_MESSAGES_AR: Record<string, string> = {
  'Name is required': 'الاسم مطلوب',
  'Username is required': 'اسم المستخدم مطلوب',
  'Username cannot be empty': 'اسم المستخدم لا يمكن أن يكون فارغاً',
  'Password must be at least 6 characters': 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
  'New password must be at least 6 characters': 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل',
  'New password must be at least 8 characters': 'كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل',
  'Current password is required': 'كلمة المرور الحالية مطلوبة',
  'Invalid phone number': 'رقم الهاتف غير صحيح',
  'building_ids must be an array': 'قائمة المباني يجب أن تكون مصفوفة',
  'All building IDs must be valid UUIDs': 'جميع معرفات المباني يجب أن تكون صحيحة',
  'Month must be between 1 and 12': 'الشهر يجب أن يكون بين 1 و 12',
  'Year must be a valid year': 'السنة غير صحيحة',
  'building_id must be a valid UUID': 'معرف المبنى غير صحيح',
  'lease_id must be a valid UUID': 'معرف العقد غير صحيح',
  'amount must be a positive number': 'المبلغ يجب أن يكون رقماً موجباً',
  'Amount must be a positive number': 'المبلغ يجب أن يكون رقماً موجباً',
  'payment_method must be cash, bank_transfer, or check': 'طريقة الدفع غير صحيحة',
  'period_month must be between 1 and 12': 'شهر الفترة يجب أن يكون بين 1 و 12',
  'period_year must be a valid year': 'سنة الفترة غير صحيحة',
  'notes must be a string': 'الملاحظات يجب أن تكون نصاً',
  'Invalid lease ID': 'معرف العقد غير صحيح',
  'Invalid lease ID format': 'معرف العقد غير صحيح',
  'Invalid collector ID': 'معرف المحصل غير صحيح',
  'Invalid building ID': 'معرف المبنى غير صحيح',
  'Invalid expense ID': 'معرف المصروف غير صحيح',
  'Invalid complaint ID': 'معرف الشكوى غير صحيح',
  'Name cannot be empty': 'الاسم لا يمكن أن يكون فارغاً',
  'Email or phone is required': 'البريد الإلكتروني أو الهاتف مطلوب',
  'Password is required': 'كلمة المرور مطلوبة',
  'Email/phone and password are required': 'البريد الإلكتروني/الهاتف وكلمة المرور مطلوبة',
  'Status must be active or inactive': 'الحالة يجب أن تكون نشط أو غير نشط',
  'Invalid status': 'الحالة غير صحيحة',
  'Description must be a string': 'الوصف يجب أن يكون نصاً',
};

function getMessageAr(msg: string | undefined): string {
  if (!msg) return 'بيانات الإدخال غير صحيحة';
  return VALIDATION_MESSAGES_AR[msg] ?? 'بيانات الإدخال غير صحيحة';
}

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
    const errList = errors.array();
    console.log('Validation errors:', errList);
    const first = errList[0] as { path?: string; msg?: string };
    const response: ApiResponse = {
      success: false,
      error: 'Validation failed',
      message: first?.msg ?? 'Invalid input data',
      message_ar: getMessageAr(first?.msg),
      data: errList,
      timestamp: new Date().toISOString(),
    };

    return res.status(400).json(response);
  }

  next();
};
