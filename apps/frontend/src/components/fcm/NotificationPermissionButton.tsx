'use client';

import { Bell } from 'lucide-react';
import { Button } from '../ui/button';
import { useFCM } from '../../hooks/useFCM';

export default function NotificationPermissionButton() {
  const { isSupported, permission } = useFCM();

  // Don't show button if not supported or permission is granted
  if (!isSupported || permission === 'granted') {
    return null;
  }

  // Don't show if permission was explicitly denied
  if (permission === 'denied') {
    return null;
  }

  const handleClick = async () => {
    if (typeof window !== 'undefined' && (window as any).requestNotificationPermission) {
      await (window as any).requestNotificationPermission();
    }
  };

  return (
    <Button
      onClick={handleClick}
      variant="outline"
      size="sm"
      className="gap-1.5 sm:gap-2 border-blue-500/30 text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 hover:border-blue-500/50 hover:text-blue-300 w-full sm:w-auto"
    >
      <Bell className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      <span className="text-xs sm:text-sm hidden sm:inline">تفعيل الإشعارات</span>
      <span className="text-xs sm:hidden">تفعيل</span>
    </Button>
  );
}

