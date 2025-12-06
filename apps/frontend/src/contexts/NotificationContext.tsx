'use client';

import { createContext, useContext, useCallback, useEffect } from 'react';

interface NotificationContextType {
  triggerNotificationRefresh: () => void;
  onNotificationReceived: (callback: () => void) => () => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const triggerNotificationRefresh = useCallback(() => {
    // Dispatch a custom event that NotificationPanel can listen to
    const event = new CustomEvent('notification-received');
    window.dispatchEvent(event);
    console.log('[NotificationContext] Triggered notification refresh event');
  }, []);

  const onNotificationReceived = useCallback((callback: () => void) => {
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
    <NotificationContext.Provider value={{ triggerNotificationRefresh, onNotificationReceived }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotificationContext() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotificationContext must be used within NotificationProvider');
  }
  return context;
}

