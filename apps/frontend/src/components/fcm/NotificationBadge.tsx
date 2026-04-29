'use client';

interface NotificationBadgeProps {
  count: number;
  platform?: 'ios' | 'android' | 'web';
}

export default function NotificationBadge({ count, platform = 'web' }: NotificationBadgeProps) {
  if (count === 0) return null;

  const displayCount = count > 99 ? '99+' : count.toString();

  // iOS-style — pinned to top-trailing of the bell icon (24×24) box
  if (platform === 'ios') {
    return (
      <span className="absolute -right-px -top-px z-10 flex min-h-[17px] min-w-[17px] translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full px-1.5 text-[10px] font-bold leading-none text-white shadow-sm animate-in zoom-in-50 duration-200 [background:linear-gradient(180deg,#ff3b30,#e02d20)]">
        {displayCount}
      </span>
    );
  }

  if (platform === 'android') {
    if (count === 1) {
      return (
        <span className="absolute -right-px -top-px z-10 h-2.5 w-2.5 translate-x-1/2 -translate-y-1/2 [background:linear-gradient(180deg,#ff3b30,#e02d20)] rounded-full shadow-sm animate-in zoom-in-50 duration-200" />
      );
    }
    return (
      <span className="absolute -right-px -top-px z-10 flex h-4 min-w-[16px] translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full px-0.5 text-[9px] font-bold leading-none text-white [background:linear-gradient(180deg,#ff3b30,#e02d20)] shadow-sm animate-in zoom-in-50 duration-200">
        {displayCount}
      </span>
    );
  }

  return (
    <span className="absolute -right-px -top-px z-10 flex h-[18px] min-w-[18px] translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums leading-none text-white [background:linear-gradient(180deg,#ff3b30,#e02d20)] shadow-sm animate-in zoom-in-50 duration-200">
      {displayCount}
    </span>
  );
}

