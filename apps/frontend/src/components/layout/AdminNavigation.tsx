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
  LogOut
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
      {/* Modern Glassmorphism Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 hidden lg:block">
        <div 
          className="backdrop-blur-xl border-b border-red-500/20 shadow-lg"
          style={{
            background: 'linear-gradient(135deg, rgba(20, 20, 20, 0.95) 0%, rgba(26, 26, 26, 0.9) 50%, rgba(20, 20, 20, 0.95) 100%)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(109, 22, 37, 0.3)',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(109, 22, 37, 0.1)'
          }}
        >
          <div className="max-w-7xl mx-auto px-8">
            {/* Header Content */}
            <div className="flex items-center justify-between py-2">
              {/* Arabic Company Name */}
              <div className="flex flex-col text-right flex-1">
                <span className="text-2xl font-bold text-white tracking-wide">
                  الملكية
                </span>
                <span className="text-sm text-gray-300 font-medium mt-1">
                  للأستشارات والخدمات القانونية
                </span>
              </div>
              
              {/* Centered Logo */}
              <div className="flex items-center justify-center px-8">
                <div className="relative">
                  <div className="absolute inset-0 bg-red-500/10 rounded-full blur-xl"></div>
                  <QueenLogo 
                    size={56} 
                    color="#6d1625" 
                    className="relative drop-shadow-2xl" 
                  />
                </div>
              </div>
              
              {/* English Company Name */}
              <div className="flex flex-col text-left flex-1">
                <span className="text-2xl font-bold text-white tracking-wide">
                  AL-MALAKYA
                </span>
                <span className="text-sm text-gray-300 font-medium mt-1">
                  Legal Consulting and Services Co
                </span>
              </div>
              
              {/* User Info and Logout */}
              <div className="flex items-center gap-4 ml-8">
                {user && (
                  <div className="text-right text-sm">
                    <div className="text-white font-medium">{user.name || user.email_or_phone}</div>
                    <div className="text-gray-300 text-xs">{user.role === 'admin' ? 'مدير' : user.role === 'collector' ? 'محصل' : 'مالك'}</div>
                  </div>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-200 hover:text-red-100 transition-all duration-200"
                  title="تسجيل الخروج"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden xl:inline">تسجيل الخروج</span>
                </button>
              </div>
            </div>
            
            {/* Navigation Links */}
            <div className="flex items-center justify-center space-x-1 space-x-reverse pb-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                const isDisabled = item.disabled;
                
                if (isDisabled) {
                  return (
                    <div
                      key={item.name}
                      className="relative group px-4 py-2 rounded-xl cursor-not-allowed opacity-40"
                    >
                      <div className="flex items-center space-x-3 space-x-reverse">
                        <div className={`p-2 rounded-lg bg-gradient-to-r ${item.gradient} opacity-50`}>
                          <Icon className="h-4 w-4 text-white" />
                        </div>
                        <div className="hidden xl:block">
                          <div className="text-sm font-medium text-slate-400">{item.name}</div>
                          <div className="text-xs text-slate-500">{item.name_en}</div>
                        </div>
                      </div>
                      <div className="absolute top-0 right-2 text-xs text-amber-400">
                        <Sparkles className="h-3 w-3" />
                      </div>
                    </div>
                  );
                }
                
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`relative group px-3 py-2 rounded-lg transition-all duration-300 ${
                      isActive
                        ? 'bg-red-500/20 shadow-lg shadow-red-500/30 border border-red-500/30'
                        : 'hover:bg-white/5 hover:border-white/10 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <div className={`p-1.5 rounded-md bg-gradient-to-r ${item.gradient} ${
                        isActive ? 'shadow-md' : 'group-hover:shadow-sm'
                      } transition-all duration-300`}>
                        <Icon className="h-3.5 w-3.5 text-white" />
                      </div>
                      <div className="hidden xl:block">
                        <div className={`text-sm font-medium transition-colors ${
                          isActive ? 'text-white' : 'text-gray-300 group-hover:text-white'
                        }`}>
                          {item.name}
                        </div>
                        <div className={`text-xs transition-colors ${
                          isActive ? 'text-red-300' : 'text-gray-400 group-hover:text-red-300'
                        }`}>
                          {item.name_en}
                        </div>
                      </div>
                    </div>
                    
                    {/* Badge for new features */}
                    {item.badge && (
                      <div className="absolute -top-1 -right-1 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs px-1.5 py-0.5 rounded-full shadow-lg animate-pulse">
                        {item.badge}
                      </div>
                    )}
                    
                    {/* Active Indicator */}
                    {isActive && (
                      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-3/4 h-0.5 bg-gradient-to-r from-transparent via-red-400 to-transparent rounded-full"></div>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </nav>

      {/* Modern Mobile Navigation */}
      <nav className="lg:hidden fixed top-0 left-0 right-0 z-50">
        <div 
          className="backdrop-blur-xl border-b border-red-500/20 shadow-lg"
          style={{
            background: 'linear-gradient(135deg, rgba(20, 20, 20, 0.95) 0%, rgba(26, 26, 26, 0.9) 50%, rgba(20, 20, 20, 0.95) 100%)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(109, 22, 37, 0.3)',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(109, 22, 37, 0.1)'
          }}
        >
          <div className="px-4 sm:px-6">
            {/* Mobile Header Content */}
            <div className="flex items-center justify-between py-1">
              {/* Arabic Company Name */}
              <div className="flex flex-col text-right flex-1">
                <span className="text-lg font-bold text-white tracking-wide">
                  الملكية
                </span>
                <span className="text-xs text-gray-300 font-medium">
                  للأستشارات والخدمات القانونية
                </span>
              </div>
              
              {/* Centered Mobile Logo */}
              <div className="flex items-center justify-center px-4">
                <div className="relative">
                  <div className="absolute inset-0 bg-red-500/10 rounded-full blur-lg"></div>
                  <QueenLogo 
                    size={40} 
                    color="#6d1625" 
                    className="relative drop-shadow-xl" 
                  />
                </div>
              </div>
              
              {/* English Company Name */}
              <div className="flex flex-col text-left flex-1">
                <span className="text-lg font-bold text-white tracking-wide">
                  AL-MALAKYA
                </span>
                <span className="text-xs text-gray-300 font-medium">
                  Legal Consulting and Services Co
                </span>
              </div>
            </div>
            
            {/* Mobile menu button */}
            <div className="flex justify-center pb-1">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="relative p-2 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-red-400 transition-all duration-300"
              >
                <div className="relative">
                  {isMobileMenuOpen ? (
                    <X className="h-5 w-5 transform rotate-90 transition-transform duration-300" />
                  ) : (
                    <Menu className="h-5 w-5 transition-transform duration-300" />
                  )}
                </div>
              </button>
            </div>
          </div>

          {/* Premium Mobile Menu Panel */}
          {isMobileMenuOpen && (
            <div className="sm:hidden">
              <div 
                className="px-4 py-6 space-y-3"
                style={{
                  background: 'linear-gradient(180deg, rgba(26, 26, 46, 0.9) 0%, rgba(22, 33, 62, 0.9) 100%)',
                  backdropFilter: 'blur(20px)',
                  borderTop: '1px solid rgba(255, 255, 255, 0.05)'
                }}
              >
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  const isDisabled = item.disabled;
                  
                  if (isDisabled) {
                    return (
                      <div
                        key={item.name}
                        className="relative flex items-center p-4 rounded-2xl cursor-not-allowed opacity-40"
                        style={{
                          background: 'rgba(37, 37, 71, 0.6)',
                          backdropFilter: 'blur(15px)',
                          border: '1px solid rgba(255, 255, 255, 0.1)'
                        }}
                      >
                        <div className={`p-3 rounded-xl bg-gradient-to-r ${item.gradient} opacity-50 mr-4`}>
                          <Icon className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="text-base font-medium text-slate-400">{item.name}</div>
                          <div className="text-sm text-slate-500">{item.description}</div>
                        </div>
                        <div className="text-red-400">
                          <Sparkles className="h-4 w-4" />
                        </div>
                      </div>
                    );
                  }
                  
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`relative flex items-center p-4 rounded-2xl transition-all duration-300 hover:scale-[1.02] ${
                        isActive
                          ? 'shadow-lg shadow-amber-500/20'
                          : 'hover:shadow-md'
                      }`}
                      style={{
                        background: isActive 
                          ? 'rgba(37, 37, 71, 0.8)' 
                          : 'rgba(37, 37, 71, 0.6)',
                        backdropFilter: 'blur(15px)',
                        border: isActive 
                          ? '1px solid rgba(212, 175, 55, 0.3)' 
                          : '1px solid rgba(255, 255, 255, 0.1)'
                      }}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <div className={`p-3 rounded-xl bg-gradient-to-r ${item.gradient} ${
                        isActive ? 'shadow-lg' : 'shadow-md'
                      } mr-4 transition-all duration-300`}>
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className={`text-base font-medium transition-colors ${
                          isActive ? 'text-white' : 'text-slate-300'
                        }`}>
                          {item.name}
                        </div>
                        <div className={`text-sm transition-colors ${
                          isActive ? 'text-red-400' : 'text-slate-400'
                        }`}>
                          {item.description}
                        </div>
                      </div>
                      
                      {/* Active Indicator */}
                      {isActive && (
                        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-red-400 to-red-600 rounded-r-full"></div>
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
