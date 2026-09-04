'use client';

import { ReactNode } from 'react';
import AdminNavigation from './AdminNavigation';

interface AdminLayoutProps {
  children: ReactNode;
  compact?: boolean;
}

export default function AdminLayout({ children, compact }: AdminLayoutProps) {
  return (
    <div 
      className="min-h-screen flex bg-slate-50" 
      dir="rtl"
      style={{
        background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 55%, #eef2ff 100%)'
      }}
    >
      <AdminNavigation compact={compact} />
      <main className={`flex min-h-screen flex-1 flex-col overflow-x-hidden ${compact ? 'lg:mr-16' : 'lg:mr-80'}`}>
        <div className="flex min-h-screen flex-1 flex-col">
          {children}
        </div>
      </main>
    </div>
  );
}
