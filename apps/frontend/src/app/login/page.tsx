'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import LegalDocumentModal, { type LegalDocKind } from '@/components/login/LegalDocumentModal';

export default function LoginPage() {
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ emailOrPhone?: string; password?: string }>({});
  const [legalOpen, setLegalOpen] = useState<LegalDocKind | null>(null);
  const { login, isLoading } = useAuth();

  const validate = () => {
    const newErrors: { emailOrPhone?: string; password?: string } = {};
    
    if (!emailOrPhone.trim()) {
      newErrors.emailOrPhone = 'البريد الإلكتروني أو الهاتف مطلوب';
    }
    
    if (!password) {
      newErrors.password = 'كلمة المرور مطلوبة';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }

    try {
      await login(emailOrPhone, password);
      toast.success('تم تسجيل الدخول بنجاح', {
        description: 'مرحباً بك في الملكية',
      });
    } catch (error: any) {
      toast.error('فشل تسجيل الدخول', {
        description: error.response?.data?.message_ar || error.message || 'بيانات الدخول غير صحيحة',
      });
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 md:p-8 lg:p-12"
      dir="rtl"
      style={{
        background: 'linear-gradient(135deg, #0F0F23 0%, #1A1A2E 50%, #16213E 100%)',
      }}
    >
      <Card className="w-full max-w-md md:max-w-lg lg:max-w-xl shadow-2xl">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto mb-4">
            <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary/70 rounded-full flex items-center justify-center shadow-lg">
              <svg
                className="w-12 h-12 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
          </div>
          <CardTitle className="text-3xl font-bold text-gray-900">
            تسجيل الدخول
          </CardTitle>
          <CardDescription className="text-base text-gray-600">
            الملكية
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Input
                type="text"
                labelAr="البريد الإلكتروني أو الهاتف"
                placeholder="أدخل البريد الإلكتروني أو رقم الهاتف"
                value={emailOrPhone}
                onChange={(e) => {
                  setEmailOrPhone(e.target.value);
                  if (errors.emailOrPhone) {
                    setErrors({ ...errors, emailOrPhone: undefined });
                  }
                }}
                error={errors.emailOrPhone}
                autoComplete="username"
                disabled={isLoading}
              />
            </div>

            <div>
              <Input
                type="password"
                labelAr="كلمة المرور"
                placeholder="أدخل كلمة المرور"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) {
                    setErrors({ ...errors, password: undefined });
                  }
                }}
                error={errors.password}
                autoComplete="current-password"
                disabled={isLoading}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              loading={isLoading}
              disabled={isLoading}
            >
              {isLoading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center leading-relaxed mb-3">
              بالمتابعة، تؤكد أنك اطلعت على{' '}
              <button
                type="button"
                onClick={() => setLegalOpen('privacy')}
                className="text-primary font-semibold underline-offset-2 hover:underline"
              >
                سياسة الخصوصية
              </button>{' '}
              و
              <button
                type="button"
                onClick={() => setLegalOpen('terms')}
                className="text-primary font-semibold underline-offset-2 hover:underline mr-1"
              >
                شروط الاستخدام
              </button>
              <span className="block mt-1 text-[11px] text-gray-400" dir="ltr">
                Privacy Policy · Terms of Use
              </span>
            </p>
          </div>

          {/*<div className="mt-6 pt-6 border-t border-gray-200">
            <div className="text-sm text-gray-600 text-center space-y-2">
              <p className="font-semibold">حسابات تجريبية:</p>
              <div className="space-y-1 text-right">
                <p><strong>المدير:</strong> admin / 112233</p>
                <p className="text-xs text-gray-500">يتم إنشاء حساب المدير تلقائياً عند أول محاولة تسجيل دخول</p>
              </div>
            </div>
          </div>
          */}
        </CardContent>
      </Card>

      {legalOpen ? (
        <LegalDocumentModal
          open
          document={legalOpen}
          onClose={() => setLegalOpen(null)}
        />
      ) : null}
    </div>
  );
}

