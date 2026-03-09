'use client';

import { createContext, useContext, useCallback, useState, useMemo } from 'react';

export interface ContextNotification {
  id: string;
  type: string;
  title: string;
  title_ar: string;
  body: string;
  body_ar: string;
  data: any;
  read_at: string | null;
  created_at: string;
}

interface NotificationContextType {
  triggerNotificationRefresh: () => void;
  onNotificationReceived: (callback: () => void) => () => void;
  notifications: ContextNotification[];
  setNotifications: React.Dispatch<React.SetStateAction<ContextNotification[]>>;
  unreadCount: number;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<ContextNotification[]>([]);
  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read_at).length,
    [notifications]
  );

  const triggerNotificationRefresh = useCallback(() => {
    // Only dispatch events in browser environment
    if (typeof window === 'undefined') return;
    
    // Dispatch a custom event that NotificationPanel can listen to
    const event = new CustomEvent('notification-received');
    window.dispatchEvent(event);
    console.log('[NotificationContext] Triggered notification refresh event');
  }, []);

  const onNotificationReceived = useCallback((callback: () => void) => {
    // Return no-op cleanup function during SSR
    if (typeof window === 'undefined') {
      return () => {};
    }
    
    const handler = () => {
      console.log('[NotificationContext] Notification received event handler called');
      callback();
    };
    
    window.addEventListener('notification-received', handler);
    
    // Return cleanup function
    return () => {
      window.removeEventListener('notification-received', handler);
    };
  }, []);

  return (
    <NotificationContext.Provider value={{ triggerNotificationRefresh, onNotificationReceived, notifications, setNotifications, unreadCount }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotificationContext() {
  const context = useContext(NotificationContext);
  
  // Return no-op functions during SSR or if context is not available
  if (!context) {
    // Only throw error in browser environment
    if (typeof window !== 'undefined') {
      throw new Error('useNotificationContext must be used within NotificationProvider');
    }
    // Return safe defaults for SSR
    return {
      triggerNotificationRefresh: () => {},
      onNotificationReceived: () => () => {},
      notifications: [],
      setNotifications: () => {},
      unreadCount: 0,
    };
  }
  
  return context;
}





