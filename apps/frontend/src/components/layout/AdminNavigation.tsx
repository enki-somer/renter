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
  ChevronRight,
  Briefcase,
} from 'lucide-react';
import QueenLogo from '../ui/queen-logo';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import NotificationPanel from '../fcm/NotificationPanel';
import NotificationPanelDesktop from '../fcm/NotificationPanelDesktop';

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
    name: 'الموظفون',
    name_en: 'Employees',
    href: '/employees',
    icon: Briefcase,
    description: 'إدارة موظفي المباني والرواتب',
    gradient: 'from-blue-500 to-indigo-500'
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

interface AdminNavigationProps {
  compact?: boolean;
}

export default function AdminNavigation({ compact }: AdminNavigationProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isHomeScreen = pathname === '/';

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
      <aside className={`fixed right-0 top-0 bottom-0 z-50 hidden lg:flex flex-col pt-4 pb-4 ${
        compact ? 'w-16 pr-2' : 'w-80 pr-4'
      }`}>
        <div 
          className={`h-full flex flex-col rounded-2xl shadow-2xl ${compact ? 'mx-1' : 'ml-4'} ${
            isHomeScreen ? 'border border-white/10' : 'border border-black/5'
          }`}
          style={{
            background: isHomeScreen ? 'rgba(15, 15, 23, 0.98)' : 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow: isHomeScreen 
              ? '0 8px 32px rgba(0, 0, 0, 0.4), inset -1px 0 0 0 rgba(255, 255, 255, 0.05)'
              : '0 8px 32px rgba(0, 0, 0, 0.1), inset -1px 0 0 0 rgba(0, 0, 0, 0.05)'
          }}
        >
          {/* Logo Section */}
          <div className={`flex items-center border-b ${
            compact ? 'justify-center px-2 py-4' : 'gap-3 px-6 py-5'
          } ${isHomeScreen ? 'border-white/5' : 'border-black/5'}`}>
            <div className="relative flex-shrink-0">
              <QueenLogo 
                size={compact ? 28 : 32}
                color="#6d1625" 
                className="drop-shadow-lg" 
              />
            </div>
            {!compact && (
              <div className="flex flex-col">
                <span className={`text-sm font-semibold leading-tight ${
                  isHomeScreen ? 'text-white' : 'text-black'
                }`}>الملكية</span>
                <span className={`text-[10px] leading-tight ${
                  isHomeScreen ? 'text-gray-400' : 'text-black/60'
                }`}>AL-MALAKYA</span>
              </div>
            )}
          </div>

          {/* Navigation Items */}
          <nav className={`flex-1 overflow-y-auto py-4 ${compact ? 'px-1' : 'px-4'}`}>
            <div className="flex flex-col gap-1.5">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                const isDisabled = item.disabled;
                
                if (isDisabled) {
                  return (
                    <div
                      key={item.name}
                      className={`flex items-center rounded-xl cursor-not-allowed opacity-40 ${
                        compact ? 'justify-center p-3' : 'gap-3 px-4 py-3'
                      }`}
                      title={item.description}
                    >
                      <Icon className={`h-5 w-5 flex-shrink-0 ${
                        isHomeScreen ? 'text-gray-400' : 'text-black/40'
                      }`} />
                      {!compact && (
                        <>
                          <span className={`text-base ${
                            isHomeScreen ? 'text-gray-400' : 'text-black/40'
                          }`}>{item.name}</span>
                          <Sparkles className="h-3 w-3 text-amber-400 mr-auto" />
                        </>
                      )}
                    </div>
                  );
                }
                
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`group relative flex items-center rounded-xl transition-all duration-200 ${
                      compact ? 'justify-center p-3' : 'gap-3 px-4 py-3'
                    } ${
                      isActive
                        ? isHomeScreen 
                          ? 'bg-white/10 text-white'
                          : 'bg-black/10 text-black'
                        : isHomeScreen
                          ? 'text-gray-400 hover:text-white hover:bg-white/5'
                          : 'text-black/70 hover:text-black hover:bg-black/5'
                    }`}
                    title={compact ? item.name : item.description}
                  >
                    {/* Active Indicator */}
                    {isActive && (
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-blue-500 via-purple-500 to-pink-500 rounded-l-full" />
                    )}
                    
                    <Icon className={`h-5 w-5 flex-shrink-0 transition-colors ${
                      isActive 
                        ? isHomeScreen ? 'text-white' : 'text-black'
                        : isHomeScreen 
                          ? 'text-gray-400 group-hover:text-white'
                          : 'text-black/70 group-hover:text-black'
                    }`} />
                    {!compact && (
                      <span className={`text-base font-medium transition-colors ${
                        isActive 
                          ? isHomeScreen ? 'text-white' : 'text-black'
                          : isHomeScreen 
                            ? 'text-gray-400 group-hover:text-white'
                            : 'text-black/70 group-hover:text-black'
                      }`}>
                        {item.name}
                      </span>
                    )}
                    
                    {/* Hover Background */}
                    {!isActive && (
                      <div className={`absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${
                        isHomeScreen ? 'bg-white/5' : 'bg-black/5'
                      }`} />
                    )}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Bottom Actions */}
          <div className={`border-t space-y-1 ${
            compact ? 'p-1' : 'p-4 space-y-2'
          } ${isHomeScreen ? 'border-white/5' : 'border-black/5'}`}>
            {/* Notification Bell */}
            {!compact && (
              <div className="px-4 py-2">
                <NotificationPanelDesktop user={user} />
              </div>
            )}
            
            <button
              onClick={handleLogout}
              className={`flex items-center rounded-xl transition-all duration-200 ${
                compact ? 'w-full justify-center p-3' : 'w-full gap-3 px-4 py-3'
              } ${
                isHomeScreen
                  ? 'text-gray-400 hover:text-red-400 hover:bg-red-500/10'
                  : 'text-black/70 hover:text-red-600 hover:bg-red-500/10'
              }`}
              title="تسجيل الخروج"
            >
              <LogOut className="h-5 w-5" />
              {!compact && <span className="text-base font-medium">تسجيل الخروج</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Navigation - Compact System Style */}
      <nav className="lg:hidden fixed top-0 left-0 right-0 z-50">
        <div 
          className={`h-12 border-b ml-4 ${
            isHomeScreen ? 'border-white/5' : 'border-black/5'
          }`}
          style={{
            background: isHomeScreen ? 'rgba(15, 15, 23, 0.98)' : 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow: isHomeScreen
              ? '0 1px 0 0 rgba(255, 255, 255, 0.05) inset, 0 1px 3px rgba(0, 0, 0, 0.3)'
              : '0 1px 0 0 rgba(0, 0, 0, 0.05) inset, 0 1px 3px rgba(0, 0, 0, 0.1)'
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
              <span className={`text-sm font-semibold ${
                isHomeScreen ? 'text-white' : 'text-black'
              }`}>الملكية</span>
            </div>
            
            {/* Right: Actions */}
            <div className="flex items-center gap-1 flex-shrink-0">
              <NotificationPanel user={user} />
              <button
                onClick={handleLogout}
                className={`p-1.5 rounded-md transition-all ${
                  isHomeScreen
                    ? 'text-gray-400 hover:text-red-400 hover:bg-red-500/10'
                    : 'text-black/70 hover:text-red-600 hover:bg-red-500/10'
                }`}
                title="تسجيل الخروج"
              >
                <LogOut className="h-4 w-4" />
              </button>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`p-1.5 rounded-md transition-all ${
                  isHomeScreen
                    ? 'text-gray-400 hover:text-white hover:bg-white/5'
                    : 'text-black/70 hover:text-black hover:bg-black/5'
                }`}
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
              className={`border-t ${
                isHomeScreen ? 'border-white/5' : 'border-black/5'
              }`}
              style={{
                background: isHomeScreen ? 'rgba(15, 15, 23, 0.98)' : 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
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
                        <Icon className={`h-4 w-4 ${
                          isHomeScreen ? 'text-gray-400' : 'text-black/40'
                        }`} />
                        <span className={`text-sm ${
                          isHomeScreen ? 'text-gray-400' : 'text-black/40'
                        }`}>{item.name}</span>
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
                          ? isHomeScreen
                            ? 'bg-white/10 text-white'
                            : 'bg-black/10 text-black'
                          : isHomeScreen
                            ? 'text-gray-400 hover:text-white hover:bg-white/5'
                            : 'text-black/70 hover:text-black hover:bg-black/5'
                      }`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Icon className={`h-4 w-4 ${
                        isActive 
                          ? isHomeScreen ? 'text-white' : 'text-black'
                          : isHomeScreen ? 'text-gray-400' : 'text-black/70'
                      }`} />
                      <span className={`text-sm font-medium ${
                        isActive 
                          ? isHomeScreen ? 'text-white' : 'text-black'
                          : isHomeScreen ? 'text-gray-400' : 'text-black/70'
                      }`}>
                        {item.name}
                      </span>
                      {isActive && (
                        <ChevronRight className={`h-4 w-4 ml-auto ${
                          isHomeScreen ? 'text-white' : 'text-black'
                        }`} />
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
