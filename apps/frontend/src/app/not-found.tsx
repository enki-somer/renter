'use client';

import Link from 'next/link';
import { Button } from '../components/ui/button';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white p-4">
      <div className="text-center space-y-6">
        <h1 className="text-8xl font-bold text-[#6d1625]">404</h1>
        <h2 className="text-3xl font-semibold">الصفحة غير موجودة</h2>
        <p className="text-gray-400">عذراً، الصفحة التي تبحث عنها غير موجودة</p>
        <Link href="/">
          <Button className="bg-[#6d1625] hover:bg-[#8b1d31]">
            العودة للرئيسية
          </Button>
        </Link>
      </div>
    </div>
  );
}

