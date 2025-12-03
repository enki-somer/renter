'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Building2, 
  Users, 
  BarChart3, 
  Home,
  Menu,
  X,
  Sparkles,
  LogOut,
  Bell,
  ChevronRight
} from 'lucide-react';
import QueenLogo from '../ui/queen-logo';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface NavigationItem {
  name: string;
  name_en: string;
  href: string;
  icon: any;
  description: string;
  gradient: string;
  disabled?: boolean;
  badge?: string;
}

const navigationItems: NavigationItem[] = [
  {
    name: 'الرئيسية',
    name_en: 'Dashboard',
    href: '/',
    icon: Home,
    description: 'لوحة التحكم الرئيسية',
    gradient: 'from-blue-500 to-cyan-500'
  },
  {
    name: 'المباني',
    name_en: 'Properties',
    href: '/buildings',
    icon: Building2,
    description: 'إدارة المباني والوحدات',
    gradient: 'from-emerald-500 to-teal-500'
  },
  {
    name: 'المستأجرون',
    name_en: 'Tenants',
    href: '/renters',
    icon: Users,
    description: 'إدارة المستأجرين والعقود',
    gradient: 'from-violet-500 to-purple-500'
  },
  {
    name: 'المحصلين',
    name_en: 'Collectors',
    href: '/collectors',
    icon: Users,
    description: 'إدارة المحصلين',
    gradient: 'from-violet-500 to-purple-500'
  },
  {
    name: 'الملاك',
    name_en: 'Owners',
    href: '/owners',
    icon: Users,
    description: 'إدارة الملاك',
    gradient: 'from-emerald-500 to-teal-500'
  },
  {
    name: 'التأمينات',
    name_en: 'Insurances',
    href: '/insurances',
    icon: Building2,
    description: 'إدارة تأمينات الوحدات',
    gradient: 'from-indigo-500 to-blue-500'
  },
  {
    name: 'التقارير',
    name_en: 'Analytics',
    href: '/reports',
    icon: BarChart3,
    description: 'التقارير والإحصائيات',
    gradient: 'from-rose-500 to-pink-500',
    disabled: true
  }
];

export default function AdminNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('تم تسجيل الخروج بنجاح');
    } catch (error) {
      toast.error('فشل تسجيل الخروج');
    }
  };

  return (
    <>
      {/* Desktop Sidebar Navigation */}
      <aside className="fixed right-0 top-0 bottom-0 w-80 z-50 hidden lg:flex flex-col pr-4 pt-4 pb-4">
        <div 
          className="h-full flex flex-col rounded-2xl border border-white/10 shadow-2xl"
          style={{
            background: 'rgba(15, 15, 23, 0.98)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset -1px 0 0 0 rgba(255, 255, 255, 0.05)'
          }}
        >
          {/* Logo Section */}
          <div className="flex items-center gap-3 px-6 py-5 border-b border-white/5">
            <div className="relative">
              <QueenLogo 
                size={32}
                color="#6d1625" 
                className="drop-shadow-lg" 
              />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-white leading-tight">الملكية</span>
              <span className="text-[10px] text-gray-400 leading-tight">AL-MALAKYA</span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 overflow-y-auto px-4 py-4">
            <div className="flex flex-col gap-1.5">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                const isDisabled = item.disabled;
                
                if (isDisabled) {
                  return (
                    <div
                      key={item.name}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl cursor-not-allowed opacity-40"
                      title={item.description}
                    >
                      <Icon className="h-5 w-5 text-gray-400 flex-shrink-0" />
                      <span className="text-base text-gray-400">{item.name}</span>
                      <Sparkles className="h-3 w-3 text-amber-400 mr-auto" />
                    </div>
                  );
                }
                
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`group relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                      isActive
                        ? 'bg-white/10 text-white'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                    title={item.description}
                  >
                    {/* Active Indicator */}
                    {isActive && (
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-blue-500 via-purple-500 to-pink-500 rounded-l-full" />
                    )}
                    
                    <Icon className={`h-5 w-5 flex-shrink-0 transition-colors ${
                      isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                    }`} />
                    <span className={`text-base font-medium transition-colors ${
                      isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                    }`}>
                      {item.name}
                    </span>
                    
                    {/* Hover Background */}
                    {!isActive && (
                      <div className="absolute inset-0 bg-white/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                    )}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Bottom Actions */}
          <div className="border-t border-white/5 p-4 space-y-2">
            <button
              onClick={() => {
                if (typeof window !== 'undefined' && (window as any).showNotificationPermissionModal) {
                  (window as any).showNotificationPermissionModal();
                }
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all duration-200"
              title="الإشعارات"
            >
              <Bell className="h-5 w-5" />
              <span className="text-base font-medium">الإشعارات</span>
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
              title="تسجيل الخروج"
            >
              <LogOut className="h-5 w-5" />
              <span className="text-base font-medium">تسجيل الخروج</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Navigation - Compact System Style */}
      <nav className="lg:hidden fixed top-0 left-0 right-0 z-50">
        <div 
          className="h-12 border-b border-white/5"
          style={{
            background: 'rgba(15, 15, 23, 0.98)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow: '0 1px 0 0 rgba(255, 255, 255, 0.05) inset, 0 1px 3px rgba(0, 0, 0, 0.3)'
          }}
        >
          <div className="h-full flex items-center justify-between px-3">
            {/* Left: Logo + App Name */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <QueenLogo 
                size={24}
                color="#6d1625" 
                className="drop-shadow-lg" 
              />
              <span className="text-sm font-semibold text-white">الملكية</span>
            </div>
            
            {/* Right: Actions */}
            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                onClick={() => {
                  if (typeof window !== 'undefined' && (window as any).showNotificationPermissionModal) {
                    (window as any).showNotificationPermissionModal();
                  }
                }}
                className="p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-white/5 transition-all"
                title="الإشعارات"
              >
                <Bell className="h-4 w-4" />
              </button>
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-md text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
                title="تسجيل الخروج"
              >
                <LogOut className="h-4 w-4" />
              </button>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-1.5 rounded-md text-gray-400 hover:text-white hover:bg-white/5 transition-all"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Menu Panel */}
          {isMobileMenuOpen && (
            <div 
              className="border-t border-white/5"
              style={{
                background: 'rgba(15, 15, 23, 0.98)',
                backdropFilter: 'blur(20px)',
              }}
            >
              <div className="px-2 py-2 flex flex-col gap-1">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  const isDisabled = item.disabled;
                  
                  if (isDisabled) {
                    return (
                      <div
                        key={item.name}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-md cursor-not-allowed opacity-40"
                      >
                        <Icon className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-400">{item.name}</span>
                        <Sparkles className="h-3 w-3 text-amber-400 ml-auto" />
                      </div>
                    );
                  }
                  
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-all duration-200 ${
                        isActive
                          ? 'bg-white/10 text-white'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Icon className={`h-4 w-4 ${
                        isActive ? 'text-white' : 'text-gray-400'
                      }`} />
                      <span className={`text-sm font-medium ${
                        isActive ? 'text-white' : 'text-gray-400'
                      }`}>
                        {item.name}
                      </span>
                      {isActive && (
                        <ChevronRight className="h-4 w-4 text-white ml-auto" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </nav>
    </>
  );
}
