'use client';

import { useState, useEffect } from 'react';
import { Bell, X } from 'lucide-react';

interface NotificationPermissionModalProps {
  onRequestPermission: () => Promise<boolean>;
  onDismiss: () => void;
}

export default function NotificationPermissionModal({
  onRequestPermission,
  onDismiss,
}: NotificationPermissionModalProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Show modal after a short delay for better UX
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const handleEnable = async () => {
    setIsLoading(true);
    try {
      const granted = await onRequestPermission();
      if (granted) {
        // Close modal on success
        setIsVisible(false);
        setTimeout(onDismiss, 300);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(onDismiss, 300);
  };

  if (!isVisible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      onClick={handleDismiss}
    >
      <div
        className={`relative w-full max-w-md mx-4 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl transform transition-all duration-300 ${
          isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={handleDismiss}
          className="absolute top-4 left-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label="إغلاق"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>

        <div className="p-8 text-center">
          {/* Icon */}
          <div className="mb-6 flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-[#6d1625]/20 rounded-full blur-xl animate-pulse"></div>
              <div className="relative bg-gradient-to-br from-[#6d1625] to-[#8b1e31] rounded-full p-4 shadow-lg">
                <Bell className="w-12 h-12 text-white" />
              </div>
            </div>
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
            فعّل الإشعارات
          </h2>

          {/* Description */}
          <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
            احصل على إشعارات فورية عن:
          </p>

          {/* Benefits list */}
          <ul className="text-right space-y-3 mb-8 text-gray-700 dark:text-gray-300">
            <li className="flex items-start">
              <span className="inline-block w-2 h-2 bg-[#6d1625] rounded-full mt-2 ml-3"></span>
              <span>تحديثات المصروفات والموافقات</span>
            </li>
            <li className="flex items-start">
              <span className="inline-block w-2 h-2 bg-[#6d1625] rounded-full mt-2 ml-3"></span>
              <span>إشعارات الدفعات والتحصيلات</span>
            </li>
            <li className="flex items-start">
              <span className="inline-block w-2 h-2 bg-[#6d1625] rounded-full mt-2 ml-3"></span>
              <span>التأمينات والعقود الجديدة</span>
            </li>
          </ul>

          {/* Platform-specific hint */}
          <div className="mb-6 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              💡 ستظهر نافذة متصفحك لطلب الإذن
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={handleDismiss}
              className="flex-1 px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              disabled={isLoading}
            >
              لاحقاً
            </button>
            <button
              onClick={handleEnable}
              disabled={isLoading}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-[#6d1625] to-[#8b1e31] text-white rounded-lg font-medium hover:from-[#8b1e31] hover:to-[#6d1625] transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin h-5 w-5 ml-2"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  جاري التفعيل...
                </span>
              ) : (
                'تفعيل الإشعارات'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}





