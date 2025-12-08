'use client';

import { useEffect } from 'react';
import { Button } from '../components/ui/button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white p-4">
      <div className="text-center space-y-6 max-w-md">
        <h1 className="text-6xl font-bold text-[#6d1625]">خطأ</h1>
        <h2 className="text-2xl font-semibold">حدث خطأ غير متوقع</h2>
        <p className="text-gray-400">عذراً، حدث خطأ أثناء معالجة طلبك</p>
        <Button 
          onClick={reset}
          className="bg-[#6d1625] hover:bg-[#8b1d31]"
        >
          حاول مرة أخرى
        </Button>
      </div>
    </div>
  );
}

