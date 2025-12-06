'use client';

import { useState, useEffect } from 'react';
import { Bell, Check, CheckCheck, X } from 'lucide-react';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale';
import { useNotificationContext } from '@/contexts/NotificationContext';
import NotificationBadge from './NotificationBadge';

const API_URL = '/api';

interface Notification {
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

interface NotificationPanelProps {
  user: { id: string; role: string } | null;
}

export default function NotificationPanel({ user }: NotificationPanelProps) {
  const { onNotificationReceived } = useNotificationContext();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(false);
  const [platform, setPlatform] = useState<'ios' | 'android' | 'web'>('web');

  // Detect platform
  useEffect(() => {
    const userAgent = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(userAgent)) {
      setPlatform('ios');
    } else if (/android/.test(userAgent)) {
      setPlatform('android');
    }
  }, []);

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!user) {
      console.log('[NotificationPanel] No user, skipping fetch');
      return;
    }

    try {
      console.log('[NotificationPanel] Fetching notifications...', { filter });
      setLoading(true);
      const response = await axios.get(`${API_URL}/notifications`, {
        params: {
          unread_only: filter === 'unread',
        },
        withCredentials: true,
      });

      console.log('[NotificationPanel] Fetch response:', response.data);

      if (response.data.success) {
        setNotifications(response.data.data.notifications);
        setUnreadCount(response.data.data.unread_count);
        console.log('[NotificationPanel] Notifications updated:', {
          count: response.data.data.notifications.length,
          unread: response.data.data.unread_count
        });
      }
    } catch (error) {
      console.error('[NotificationPanel] Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount and when filter changes
  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, filter, user]);

  // Fetch unread count function
  const fetchUnreadCount = async () => {
    if (!user) return;
    
    try {
      console.log('[NotificationPanel] Fetching unread count...');
      const response = await axios.get(`${API_URL}/notifications/unread-count`, {
        withCredentials: true,
      });

      console.log('[NotificationPanel] Unread count response:', response.data);

      if (response.data.success) {
        setUnreadCount(response.data.data.count);
      }
    } catch (error) {
      console.error('[NotificationPanel] Error fetching unread count:', error);
    }
  };

  // Poll for new notifications every 30 seconds
  useEffect(() => {
    if (!user) {
      console.log('[NotificationPanel] No user for polling');
      return;
    }

    console.log('[NotificationPanel] Starting polling for user:', user.id);
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);

    return () => {
      console.log('[NotificationPanel] Stopping polling');
      clearInterval(interval);
    };
  }, [user]);

  // Listen for real-time notification updates
  useEffect(() => {
    if (!user) return;

    console.log('[NotificationPanel] Setting up real-time notification listener');
    
    const cleanup = onNotificationReceived(() => {
      console.log('[NotificationPanel] Received notification event, refreshing...');
      // Refresh unread count
      fetchUnreadCount();
      // If panel is open, refresh notifications list
      if (isOpen) {
        fetchNotifications();
      }
    });

    return cleanup;
  }, [user, isOpen, onNotificationReceived]);

  // Mark notification as read
  const markAsRead = async (notificationId: string) => {
    try {
      await axios.put(
        `${API_URL}/notifications/${notificationId}/read`,
        {},
        { withCredentials: true }
      );

      // Update local state
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId ? { ...n, read_at: new Date().toISOString() } : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      await axios.put(`${API_URL}/notifications/read-all`, {}, { withCredentials: true });

      // Update local state
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read_at: new Date().toISOString() }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  // Handle notification click
  const handleNotificationClick = (notification: Notification) => {
    // Mark as read
    if (!notification.read_at) {
      markAsRead(notification.id);
    }

    // Navigation disabled as per user request
    // Just mark as read for now
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'expense_created':
      case 'expense_approved':
      case 'expense_rejected':
        return '💰';
      case 'payment_collected':
        return '💵';
      case 'insurance_deposited':
        return '🔒';
      case 'lease_created':
        return '📄';
      default:
        return '🔔';
    }
  };

  if (!user) return null;

  return (
    <div className="relative">
      {/* Bell Icon with Badge */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        aria-label="الإشعارات"
      >
        <Bell className="w-6 h-6 text-gray-700 dark:text-gray-300" />
        <NotificationBadge count={unreadCount} platform={platform} />
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Panel */}
          <div className="absolute left-0 mt-2 w-96 max-w-[calc(100vw-2rem)] bg-white dark:bg-gray-800 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 z-50 animate-in slide-in-from-top-2 duration-200">
            {/* Header */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  الإشعارات
                </h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Filters */}
              <div className="flex gap-2">
                <button
                  onClick={() => setFilter('all')}
                  className={`flex-1 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    filter === 'all'
                      ? 'bg-[#6d1625] text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  الكل
                </button>
                <button
                  onClick={() => setFilter('unread')}
                  className={`flex-1 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    filter === 'unread'
                      ? 'bg-[#6d1625] text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  غير المقروءة ({unreadCount})
                </button>
              </div>

              {/* Mark all as read */}
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="mt-2 w-full flex items-center justify-center gap-2 px-3 py-1.5 text-sm text-[#6d1625] hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                >
                  <CheckCheck className="w-4 h-4" />
                  <span>تعليم الكل كمقروء</span>
                </button>
              )}
            </div>

            {/* Notifications List */}
            <div className="max-h-[500px] overflow-y-auto">
              {loading ? (
                <div className="p-8 text-center text-gray-500">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#6d1625]"></div>
                  <p className="mt-2">جاري التحميل...</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="text-5xl mb-3">📭</div>
                  <p className="text-gray-500 dark:text-gray-400 font-medium">
                    {filter === 'unread' ? 'لا توجد إشعارات غير مقروءة' : 'لا توجد إشعارات'}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {notifications.map((notification) => {
                    const data = notification.data || {};
                    return (
                      <div
                        key={notification.id}
                        className={`p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
                          !notification.read_at ? 'bg-blue-50/50 dark:bg-blue-900/10 border-r-4 border-[#6d1625]' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-3xl flex-shrink-0">{getNotificationIcon(notification.type)}</span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <h4 className="font-bold text-gray-900 dark:text-white text-base leading-tight">
                                {notification.title_ar}
                              </h4>
                              {!notification.read_at && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    markAsRead(notification.id);
                                  }}
                                  className="p-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex-shrink-0"
                                  aria-label="تعليم كمقروء"
                                >
                                  <Check className="w-4 h-4 text-blue-600" />
                                </button>
                              )}
                            </div>
                            
                            <p className="text-sm text-gray-700 dark:text-gray-300 mb-2 leading-relaxed">
                              {notification.body_ar}
                            </p>

                            {/* Additional Details */}
                            {(data.building_name || data.collector_name || data.amount || data.unit_number) && (
                              <div className="mb-2 p-2.5 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-lg text-xs space-y-1.5 border border-gray-200 dark:border-gray-600">
                                {data.collector_name && (
                                  <div className="flex items-center gap-2">
                                    <span className="text-base">👤</span>
                                    <span className="text-gray-700 dark:text-gray-300 font-medium">{data.collector_name}</span>
                                  </div>
                                )}
                                {data.building_name && (
                                  <div className="flex items-center gap-2">
                                    <span className="text-base">🏢</span>
                                    <span className="text-gray-700 dark:text-gray-300 font-medium">{data.building_name}</span>
                                  </div>
                                )}
                                {data.unit_number && (
                                  <div className="flex items-center gap-2">
                                    <span className="text-base">🚪</span>
                                    <span className="text-gray-700 dark:text-gray-300 font-medium">شقة {data.unit_number}</span>
                                  </div>
                                )}
                                {data.amount && (
                                  <div className="flex items-center gap-2">
                                    <span className="text-base">💰</span>
                                    <span className="text-[#6d1625] dark:text-yellow-400 font-bold text-sm">
                                      {new Intl.NumberFormat('ar-IQ').format(parseFloat(data.amount))} دينار
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                            
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-gray-500">
                                {formatDistanceToNow(new Date(notification.created_at), {
                                  addSuffix: true,
                                  locale: ar,
                                })}
                              </span>
                              {notification.read_at && (
                                <span className="text-green-600 dark:text-green-400 flex items-center gap-1">
                                  <Check className="w-3 h-3" />
                                  مقروء
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

