'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, X, CheckCircle, AlertCircle, Clock, XCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { useFCM } from '../../hooks/useFCM';

interface Notification {
  id: string;
  title: string;
  body: string;
  type: 'expense_pending' | 'expense_approved' | 'expense_rejected' | 'other';
  data?: Record<string, string>;
  timestamp: Date;
  read: boolean;
}

export default function NotificationPanel() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { permission } = useFCM();

  // Load notifications from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('fcm_notifications');
    if (stored) {
      try {
        const parsed = JSON.parse(stored).map((n: any) => ({
          ...n,
          timestamp: new Date(n.timestamp),
        }));
        setNotifications(parsed);
      } catch (error) {
        console.error('Error loading notifications:', error);
      }
    }
  }, []);

  // Listen for new notifications
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleNotification = (event: MessageEvent) => {
      if (event.data && event.data.type === 'FCM_MESSAGE') {
        const payload = event.data.payload;
        const notification: Notification = {
          id: `notif-${Date.now()}-${Math.random()}`,
          title: payload.notification?.title || 'إشعار جديد',
          body: payload.notification?.body || '',
          type: (payload.data?.type as any) || 'other',
          data: payload.data,
          timestamp: new Date(),
          read: false,
        };

        setNotifications((prev) => {
          const updated = [notification, ...prev].slice(0, 50); // Keep last 50
          localStorage.setItem('fcm_notifications', JSON.stringify(updated));
          return updated;
        });
      }
    };

    // Listen for service worker messages
    navigator.serviceWorker?.addEventListener('message', handleNotification);

    return () => {
      navigator.serviceWorker?.removeEventListener('message', handleNotification);
    };
  }, []);

  // Also listen for foreground messages from Firebase
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleForegroundMessage = (event: CustomEvent) => {
      const payload = event.detail;
      const notification: Notification = {
        id: `notif-${Date.now()}-${Math.random()}`,
        title: payload.notification?.title || 'إشعار جديد',
        body: payload.notification?.body || '',
        type: (payload.data?.type as any) || 'other',
        data: payload.data,
        timestamp: new Date(),
        read: false,
      };

      setNotifications((prev) => {
        const updated = [notification, ...prev].slice(0, 50);
        localStorage.setItem('fcm_notifications', JSON.stringify(updated));
        return updated;
      });
    };

    window.addEventListener('fcm-message' as any, handleForegroundMessage);

    return () => {
      window.removeEventListener('fcm-message' as any, handleForegroundMessage);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) => {
      const updated = prev.map((n) =>
        n.id === id ? { ...n, read: true } : n
      );
      localStorage.setItem('fcm_notifications', JSON.stringify(updated));
      return updated;
    });
  };

  const markAllAsRead = () => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }));
      localStorage.setItem('fcm_notifications', JSON.stringify(updated));
      return updated;
    });
  };

  const clearAll = () => {
    setNotifications([]);
    localStorage.removeItem('fcm_notifications');
  };

  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id);
    
    // Handle expense notifications - navigate to collector expenses tab
    if (notification.data?.type === 'expense_approved' || notification.data?.type === 'expense_rejected') {
      // Navigate to collector page expenses tab
      router.push('/collector?tab=expenses');
      setIsOpen(false);
      return;
    }
    
    if (notification.data?.url) {
      router.push(notification.data.url);
      
      // Dispatch custom event to navigate to expenses tab (for admin collectors page)
      if (notification.data?.type === 'expense_pending') {
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('navigate-to-expenses', {
            detail: {
              collectorId: notification.data?.collectorId,
            }
          }));
        }, 100); // Small delay to ensure page is loaded
      }
    }
    setIsOpen(false);
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'الآن';
    if (minutes < 60) return `منذ ${minutes} دقيقة`;
    if (hours < 24) return `منذ ${hours} ساعة`;
    if (days < 7) return `منذ ${days} يوم`;
    return date.toLocaleDateString('ar-EG');
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'expense_pending':
        return AlertCircle;
      case 'expense_approved':
        return CheckCircle;
      case 'expense_rejected':
        return XCircle;
      default:
        return Bell;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'expense_pending':
        return 'text-amber-600 bg-amber-50';
      case 'expense_approved':
        return 'text-green-600 bg-green-50';
      case 'expense_rejected':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-blue-600 bg-blue-50';
    }
  };

  return (
    <div className="relative" dir="rtl">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 text-blue-200 hover:text-blue-100 transition-all duration-200 hover:scale-105 active:scale-95 h-11 w-11 flex items-center justify-center touch-target"
        title="الإشعارات"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center border-2 border-gray-900 animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setIsOpen(false)}
          />
          <div className="fixed top-16 right-4 md:right-6 z-50 w-[calc(100vw-2rem)] md:w-[420px] max-h-[calc(100vh-5rem)] animate-in slide-in-from-top-4 fade-in duration-300">
            <Card className="overflow-hidden shadow-2xl border-0 bg-white rounded-2xl" dir="rtl">
              {/* Header */}
              <div className="bg-gradient-to-l from-blue-600 to-blue-500 px-5 py-4 border-b border-blue-400/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                      <Bell className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold text-white">
                        الإشعارات
                      </CardTitle>
                      {unreadCount > 0 && (
                        <p className="text-xs text-blue-100 mt-0.5">
                          {unreadCount} إشعار غير مقروء
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          markAllAsRead();
                        }}
                        className="h-8 px-3 text-xs text-white hover:bg-white/20 border border-white/30"
                      >
                        تعليم الكل
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsOpen(false)}
                      className="h-8 w-8 p-0 text-white hover:bg-white/20"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="overflow-y-auto max-h-[calc(100vh-12rem)] bg-gray-50/50">
                {notifications.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 mb-4">
                      <Bell className="h-10 w-10 text-gray-300" />
                    </div>
                    <h3 className="text-base font-semibold text-gray-700 mb-2">
                      لا توجد إشعارات
                    </h3>
                    {permission !== 'granted' ? (
                      <p className="text-sm text-gray-500 mb-4">
                        قم بتفعيل الإشعارات لاستلام التحديثات الفورية
                      </p>
                    ) : (
                      <p className="text-sm text-gray-500">
                        سيتم عرض الإشعارات هنا عند وصولها
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {notifications.map((notification, index) => {
                      const Icon = getNotificationIcon(notification.type);
                      const colorClass = getNotificationColor(notification.type);
                      return (
                        <div
                          key={notification.id}
                          onClick={() => handleNotificationClick(notification)}
                          className={`group relative p-4 hover:bg-white cursor-pointer transition-all duration-200 ${
                            !notification.read ? 'bg-blue-50/70 border-r-4 border-r-blue-500' : 'bg-white'
                          }`}
                          style={{
                            animationDelay: `${index * 50}ms`,
                          }}
                        >
                          <div className="flex items-start gap-4">
                            <div
                              className={`p-2.5 rounded-xl ${colorClass} flex-shrink-0 shadow-sm group-hover:scale-110 transition-transform duration-200`}
                            >
                              <Icon className="h-5 w-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 mb-1.5">
                                <h4
                                  className={`text-sm font-semibold text-gray-900 leading-snug ${
                                    !notification.read ? 'font-bold' : ''
                                  }`}
                                >
                                  {notification.title}
                                </h4>
                                {!notification.read && (
                                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500 flex-shrink-0 mt-1 animate-pulse" />
                                )}
                              </div>
                              <p className="text-xs text-gray-600 mb-2.5 line-clamp-2 leading-relaxed">
                                {notification.body}
                              </p>
                              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                                <Clock className="h-3.5 w-3.5" />
                                <span>{formatTime(notification.timestamp)}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Footer */}
              {notifications.length > 0 && (
                <div className="px-4 py-3 bg-white border-t border-gray-100">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      clearAll();
                    }}
                    className="w-full text-xs text-gray-500 hover:text-red-600 hover:bg-red-50"
                  >
                    حذف جميع الإشعارات
                  </Button>
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

