'use client';

import { ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Receipt, FileText, User, LogOut, Lock, MessageSquare, FileCheck } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Button } from '../ui/button';
import { useIsMobile, useIsTablet } from '@/hooks/useMediaQuery';
import NotificationPanel from '@/components/fcm/NotificationPanel';

interface TenantLayoutProps {
  children: ReactNode;
}

export default function TenantLayout({ children }: TenantLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  // Treat tablets as mobile-friendly devices
  const isMobileOrTablet = isMobile || isTablet;

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('تم تسجيل الخروج بنجاح');
    } catch (error) {
      toast.error('فشل تسجيل الخروج');
    }
  };

  const navItems = [
    { href: '/tenant', icon: Home, label: 'الرئيسية' },
    { href: '/tenant/payments', icon: Receipt, label: 'المدفوعات' },
    { href: '/tenant/bills', icon: FileCheck, label: 'الفواتير' },
    { href: '/tenant/complaints', icon: MessageSquare, label: 'الشكاوى' },
    { href: '/tenant/rules', icon: FileText, label: 'القواعد' },
    { href: '/tenant/profile', icon: User, label: 'الملف الشخصي' },
  ];

  // Show desktop warning (only for true desktop, not tablets)
  if (!isMobileOrTablet && typeof window !== 'undefined') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">البوابة متاحة على الهاتف فقط</h2>
          <p className="text-gray-600 mb-6">
            هذه البوابة مصممة خصيصاً للهواتف الذكية. يرجى فتحها من جهازك المحمول للحصول على أفضل تجربة.
          </p>
          <Button onClick={handleLogout} variant="outline">
            <LogOut className="w-4 h-4 ml-2" />
            تسجيل الخروج
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="px-4 md:px-6 lg:px-8 py-3 md:py-4 flex items-center justify-between max-w-7xl md:mx-auto">
          <div className="flex items-center gap-3 md:gap-4">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <Lock className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
          <div>
            <h1 className="text-lg md:text-xl font-bold text-gray-900">بوابة المستأجر</h1>
            <p className="text-xs md:text-sm text-gray-500">عرض فقط</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <NotificationPanel user={user} />
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-gray-600 md:text-base"
          >
            <LogOut className="w-4 h-4 md:w-5 md:h-5 ml-1" />
            <span className="hidden md:inline">خروج</span>
          </Button>
        </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 md:px-6 lg:px-8 py-6 md:py-8 max-w-7xl md:mx-auto">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 shadow-lg">
        <div className="flex items-center justify-around px-2 md:px-4 py-2 md:py-3 max-w-2xl md:mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href === '/tenant' && pathname === '/tenant');
            return (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className={`flex flex-col items-center justify-center gap-1 px-4 md:px-6 py-2 md:py-3 rounded-xl transition-all ${
                  isActive
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className={`w-5 h-5 md:w-6 md:h-6 ${isActive ? 'text-blue-600' : ''}`} />
                <span className="text-xs md:text-sm font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

