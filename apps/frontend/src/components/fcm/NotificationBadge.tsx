'use client';

interface NotificationBadgeProps {
  count: number;
  platform?: 'ios' | 'android' | 'web';
}

export default function NotificationBadge({ count, platform = 'web' }: NotificationBadgeProps) {
  if (count === 0) return null;

  const displayCount = count > 99 ? '99+' : count.toString();

  // iOS-style badge (bubble with shadow)
  if (platform === 'ios') {
    return (
      <span className="absolute -top-1 -left-1 flex items-center justify-center min-w-[20px] h-5 px-1.5 bg-gradient-to-br from-red-500 to-red-600 text-white text-xs font-bold rounded-full shadow-lg border-2 border-white dark:border-gray-900 animate-in zoom-in-50 duration-200 animate-pulse">
        {displayCount}
      </span>
    );
  }

  // Android-style badge (dot for single, number for multiple)
  if (platform === 'android') {
    if (count === 1) {
      return (
        <span className="absolute -top-0.5 -left-0.5 w-3 h-3 bg-gradient-to-br from-red-500 to-red-600 rounded-full border-2 border-white dark:border-gray-900 animate-in zoom-in-50 duration-200 animate-pulse"></span>
      );
    }
    return (
      <span className="absolute -top-1 -left-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 bg-gradient-to-br from-red-500 to-red-600 text-white text-[10px] font-bold rounded-full border-2 border-white dark:border-gray-900 animate-in zoom-in-50 duration-200 animate-pulse">
        {displayCount}
      </span>
    );
  }

  // Web/default style (simple badge)
  return (
    <span className="absolute -top-1 -left-1 flex items-center justify-center min-w-[22px] h-[22px] px-1.5 bg-gradient-to-br from-[#6d1625] to-red-700 text-white text-xs font-bold rounded-full shadow-lg border-2 border-white dark:border-gray-900 animate-in zoom-in-50 duration-200 animate-pulse">
      {displayCount}
    </span>
  );
}

