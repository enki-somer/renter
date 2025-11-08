'use client';

import { ReactNode } from 'react';
import AdminNavigation from './AdminNavigation';

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div 
      className="min-h-screen" 
      dir="rtl"
      style={{
        background: 'linear-gradient(135deg, #0F0F23 0%, #1A1A2E 50%, #16213E 100%)'
      }}
    >
      <AdminNavigation />
      <main className="pt-15 lg:pt-[160px]">
        <div className="min-h-screen">
          {children}
        </div>
      </main>
    </div>
  );
}
