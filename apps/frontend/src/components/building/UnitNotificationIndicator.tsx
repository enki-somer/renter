'use client';

import React from 'react';
import { Bell } from 'lucide-react';
import { Unit } from '../../types';
import type { UnitNotification } from '../../hooks/useUnitNotifications';

interface UnitNotificationIndicatorProps {
  unit: Unit;
  notifications: UnitNotification[];
  onOpenModal: (e: React.MouseEvent) => void;
}

export default function UnitNotificationIndicator({
  unit,
  notifications,
  onOpenModal,
}: UnitNotificationIndicatorProps) {
  const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;
  if (!notifications || notifications.length === 0) return null;

  const hasUnread = unreadCount > 0;

  return (
    <button
      type="button"
      onClick={onOpenModal}
      className={`relative flex items-center justify-center rounded-full transition-all duration-200 hover:scale-110 flex-shrink-0 ${
        hasUnread ? 'animate-pulse' : ''
      }`}
      style={{
        width: 28,
        height: 28,
        background: hasUnread ? '#dc2626' : '#94a3b8',
        color: '#fff',
        boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
      }}
      title={hasUnread ? `${unreadCount} إشعار غير مقروء` : 'إشعارات الوحدة'}
      aria-label={hasUnread ? `${unreadCount} إشعار غير مقروء` : 'إشعارات الوحدة'}
    >
      <Bell className="w-3.5 h-3.5 relative z-10" />
      {hasUnread && (
        <span
          className="absolute -top-0.5 -right-0.5 min-w-[14px] h-3.5 px-1 rounded-full flex items-center justify-center text-[10px] font-bold"
          style={{
            background: '#fff',
            color: '#dc2626',
            border: '1px solid rgba(0,0,0,0.08)',
          }}
        >
          {unreadCount}
        </span>
      )}
    </button>
  );
}
