'use client';

import { useState, useEffect } from 'react';
import { Bell, X, CheckCircle, Chrome, Globe, Monitor } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface NotificationPermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRequestPermission: () => Promise<void>;
  permission: NotificationPermission | null;
}

export default function NotificationPermissionModal({
  isOpen,
  onClose,
  onRequestPermission,
  permission,
}: NotificationPermissionModalProps) {
  const [isRequesting, setIsRequesting] = useState(false);
  const [browser, setBrowser] = useState<'chrome' | 'firefox' | 'safari' | 'edge' | 'other'>('other');

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const userAgent = navigator.userAgent.toLowerCase();
    if (userAgent.includes('chrome') && !userAgent.includes('edg')) {
      setBrowser('chrome');
    } else if (userAgent.includes('firefox')) {
      setBrowser('firefox');
    } else if (userAgent.includes('safari') && !userAgent.includes('chrome')) {
      setBrowser('safari');
    } else if (userAgent.includes('edg')) {
      setBrowser('edge');
    }
  }, []);

  const [showSuccess, setShowSuccess] = useState(false);

  const handleRequestPermission = async () => {
    setIsRequesting(true);
    try {
      await onRequestPermission();
      // Check if permission was granted
      setTimeout(() => {
        if (Notification.permission === 'granted') {
          setShowSuccess(true);
          // Auto-close after 2 seconds
          setTimeout(() => {
            onClose();
            setShowSuccess(false);
          }, 2000);
        }
        setIsRequesting(false);
      }, 500);
    } catch (error) {
      setIsRequesting(false);
    }
  };

  const getBrowserInstructions = () => {
    switch (browser) {
      case 'chrome':
      case 'edge':
        return {
          icon: Chrome,
          steps: [
            '1. انقر على أيقونة القفل 🔒 أو المعلومات (i) في شريط العنوان',
            '2. ابحث عن "الإشعارات" (Notifications)',
            '3. اختر "السماح" (Allow)',
            '4. أعد تحميل الصفحة',
          ],
        };
      case 'firefox':
        return {
          icon: Globe,
          steps: [
            '1. انقر على أيقونة القفل 🔒 في شريط العنوان',
            '2. ابحث عن "الإشعارات" (Notifications)',
            '3. اختر "السماح" (Allow)',
            '4. أعد تحميل الصفحة',
          ],
        };
      case 'safari':
        return {
          icon: Monitor,
          steps: [
            '1. افتح قائمة Safari',
            '2. اختر "الإعدادات" (Preferences)',
            '3. انتقل إلى "المواقع" (Websites)',
            '4. اختر "الإشعارات" (Notifications)',
            '5. ابحث عن موقعنا واختر "السماح" (Allow)',
          ],
        };
      default:
        return {
          icon: Globe,
          steps: [
            '1. ابحث عن أيقونة القفل 🔒 أو المعلومات في شريط العنوان',
            '2. ابحث عن "الإشعارات" (Notifications)',
            '3. اختر "السماح" (Allow)',
            '4. أعد تحميل الصفحة',
          ],
        };
    }
  };

  if (!isOpen) return null;

  const instructions = getBrowserInstructions();
  const BrowserIcon = instructions.icon;
  const isGranted = permission === 'granted';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      style={{
        background: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      }}
    >
      <Card className="w-full max-w-2xl mx-4 shadow-2xl border-0 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 bg-white max-h-[90vh] overflow-y-auto">
        <CardHeader className="pb-4 pt-6 px-6 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-blue-100 shadow-lg">
                <Bell className="h-6 w-6 text-blue-600" />
              </div>
              <CardTitle className="text-xl font-bold text-gray-900">
                تفعيل الإشعارات
              </CardTitle>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-9 w-9 p-0 hover:bg-gray-100 rounded-lg"
            >
              <X className="h-5 w-5 text-gray-500" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="px-6 pb-6 pt-6 space-y-6">
          {isGranted || showSuccess ? (
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4 animate-in zoom-in duration-300">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                تم تفعيل الإشعارات بنجاح! ✅
              </h3>
              <p className="text-gray-600">
                ستصلك إشعارات فورية عند وجود مصروفات جديدة تحتاج للموافقة
              </p>
            </div>
          ) : (
            <>
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                <p className="text-sm text-gray-700 leading-relaxed">
                  لاستلام الإشعارات الفورية عند وجود مصروفات جديدة، يرجى السماح بالإشعارات من المتصفح.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <BrowserIcon className="h-5 w-5 text-gray-600" />
                  <h3 className="font-semibold text-gray-900">
                    خطوات التفعيل في {browser === 'chrome' ? 'Chrome' : browser === 'firefox' ? 'Firefox' : browser === 'safari' ? 'Safari' : browser === 'edge' ? 'Edge' : 'المتصفح'}
                  </h3>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 space-y-2 border border-gray-200">
                  {instructions.steps.map((step, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <span className="text-blue-600 font-semibold min-w-[24px]">
                        {step.split('.')[0]}.
                      </span>
                      <span className="text-sm text-gray-700 flex-1">
                        {step.split('.').slice(1).join('.').trim()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="flex-1 h-11 font-semibold border-2 hover:bg-gray-50"
                  disabled={isRequesting}
                >
                  لاحقاً
                </Button>
                <Button
                  onClick={handleRequestPermission}
                  className="flex-1 h-11 font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl"
                  loading={isRequesting}
                  disabled={isRequesting}
                >
                  {isRequesting ? 'جاري الطلب...' : 'تفعيل الإشعارات الآن'}
                </Button>
              </div>

              <div className="text-xs text-gray-500 text-center pt-2 border-t">
                <p>
                  💡 نصيحة: إذا لم تظهر نافذة طلب الإذن، اتبع الخطوات أعلاه لتفعيل الإشعارات يدوياً من إعدادات المتصفح
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

