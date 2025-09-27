'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Building2, 
  Users, 
  Receipt, 
  BarChart3, 
  Home,
  Menu,
  X,
  Crown,
  Sparkles
} from 'lucide-react';
import { useState } from 'react';

const navigationItems = [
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
    name: 'المدفوعات',
    name_en: 'Payments',
    href: '/payments',
    icon: Receipt,
    description: 'تحصيل الإيجارات والمدفوعات',
    gradient: 'from-amber-500 to-orange-500'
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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      {/* Premium Glassmorphism Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 hidden lg:block">
        <div 
          className="bg-gradient-to-r from-slate-900/95 via-slate-800/95 to-slate-900/95 backdrop-blur-xl border-b border-white/10"
          style={{
            background: 'rgba(15, 15, 35, 0.95)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            height: '80px'
          }}
        >
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center justify-between h-20">
              {/* Premium Logo */}
              <div className="flex items-center space-x-4 space-x-reverse">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full blur-sm opacity-75 animate-pulse"></div>
                  <Crown className="relative h-10 w-10 text-amber-400 drop-shadow-lg" />
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-400 bg-clip-text text-transparent">
                    Crown Properties
                  </span>
                  <span className="text-xs text-slate-300 font-medium tracking-wide">
                    Reign Over Your Rentals
                  </span>
                </div>
              </div>
              
              {/* Premium Navigation Links */}
              <div className="flex items-center space-x-2 space-x-reverse">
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
                      className={`relative group px-4 py-2 rounded-xl transition-all duration-300 hover:scale-105 ${
                        isActive
                          ? 'bg-white/10 shadow-lg shadow-amber-500/20'
                          : 'hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center space-x-3 space-x-reverse">
                        <div className={`p-2 rounded-lg bg-gradient-to-r ${item.gradient} ${
                          isActive ? 'shadow-lg' : 'group-hover:shadow-md'
                        } transition-all duration-300`}>
                          <Icon className="h-4 w-4 text-white" />
                        </div>
                        <div className="hidden xl:block">
                          <div className={`text-sm font-medium transition-colors ${
                            isActive ? 'text-white' : 'text-slate-300 group-hover:text-white'
                          }`}>
                            {item.name}
                          </div>
                          <div className={`text-xs transition-colors ${
                            isActive ? 'text-amber-400' : 'text-slate-400 group-hover:text-amber-300'
                          }`}>
                            {item.name_en}
                          </div>
                        </div>
                      </div>
                      
                      {/* Active Indicator */}
                      {isActive && (
                        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1/2 h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent rounded-full"></div>
                      )}
                      
                      {/* Hover Glow Effect */}
                      <div className={`absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
                        isActive ? 'bg-gradient-to-r from-amber-500/10 to-yellow-500/10' : 'bg-white/5'
                      }`}></div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Premium Mobile Navigation */}
      <nav className="lg:hidden fixed top-0 left-0 right-0 z-50">
        <div 
          className="backdrop-blur-xl border-b border-white/10"
          style={{
            background: 'rgba(15, 15, 35, 0.95)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}
        >
          <div className="px-4 sm:px-6">
            <div className="flex justify-between items-center h-16">
              {/* Mobile Logo */}
              <div className="flex items-center space-x-3 space-x-reverse">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full blur-sm opacity-75 animate-pulse"></div>
                  <Crown className="relative h-8 w-8 text-amber-400 drop-shadow-lg" />
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-bold bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-400 bg-clip-text text-transparent">
                    Crown Properties
                  </span>
                  <span className="text-xs text-slate-300 font-medium tracking-wide">
                    Luxury Rentals
                  </span>
                </div>
              </div>
              
              {/* Mobile menu button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="relative p-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all duration-300"
              >
                <div className="relative">
                  {isMobileMenuOpen ? (
                    <X className="h-6 w-6 transform rotate-90 transition-transform duration-300" />
                  ) : (
                    <Menu className="h-6 w-6 transition-transform duration-300" />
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
                        <div className="text-amber-400">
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
                          isActive ? 'text-amber-400' : 'text-slate-400'
                        }`}>
                          {item.description}
                        </div>
                      </div>
                      
                      {/* Active Indicator */}
                      {isActive && (
                        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-gradient-to-b from-amber-400 to-yellow-500 rounded-r-full"></div>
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
