'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, Check, CheckCheck, X } from 'lucide-react';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale';
import { useNotificationContext } from '@/contexts/NotificationContext';
import NotificationBadge from './NotificationBadge';

const API_URL = '/api';
const HOURS_72_MS = 72 * 60 * 60 * 1000;

function isWithin72h(dateStr: string | null): boolean {
  if (!dateStr) return true;
  const d = new Date(dateStr).getTime();
  return Date.now() - d < HOURS_72_MS;
}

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

interface NotificationPanelDesktopProps {
  user: { id: string; role: string } | null;
}

export default function NotificationPanelDesktop({ user }: NotificationPanelDesktopProps) {
  const router = useRouter();
  const { onNotificationReceived, notifications, setNotifications, unreadCount } = useNotificationContext();
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [loading, setLoading] = useState(false);
  const [platform, setPlatform] = useState<'ios' | 'android' | 'web'>('web');
  const [positionAbove, setPositionAbove] = useState(false);
  const [maxHeight, setMaxHeight] = useState(500);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Detect platform
  useEffect(() => {
    const userAgent = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(userAgent)) {
      setPlatform('ios');
    } else if (/android/.test(userAgent)) {
      setPlatform('android');
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      if (isOpen) setLoading(true);
      const response = await axios.get(`${API_URL}/notifications`, {
        params: { unread_only: false },
        withCredentials: true,
      });
      if (response.data.success) {
        const raw = (response.data.data.notifications || []) as Notification[];
        const filtered = raw.filter(
          (n) => !n.read_at || isWithin72h(n.read_at)
        );
        setNotifications(filtered);
      }
    } catch (error) {
      console.error('[NotificationPanelDesktop] Error fetching notifications:', error);
    } finally {
      if (isOpen) setLoading(false);
    }
  }, [user, isOpen]);

  useEffect(() => {
    if (!user) return;
    fetchNotifications();
  }, [user, isOpen, fetchNotifications]);

  useEffect(() => {
    if (!user) return;
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user, fetchNotifications]);

  useEffect(() => {
    if (!user) return;
    const cleanup = onNotificationReceived(fetchNotifications);
    return cleanup;
  }, [user, onNotificationReceived, fetchNotifications]);

  // Calculate dropdown position when opening
  useEffect(() => {
    if (!isOpen || !buttonRef.current) return;

    const calculatePosition = () => {
      if (!buttonRef.current) return;

      const buttonRect = buttonRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - buttonRect.bottom;
      const spaceAbove = buttonRect.top;
      const preferredPanelHeight = 500; // Preferred max height of the panel

      // Calculate available space
      let availableSpace: number;
      let shouldPositionAbove = false;

      if (spaceBelow < preferredPanelHeight && spaceAbove > spaceBelow) {
        // Position above if there's more space above
        shouldPositionAbove = true;
        availableSpace = Math.max(300, spaceAbove - 40); // Leave 40px margin
      } else {
        // Position below
        shouldPositionAbove = false;
        availableSpace = Math.max(300, spaceBelow - 40); // Leave 40px margin
      }

      setPositionAbove(shouldPositionAbove);
      setMaxHeight(Math.min(preferredPanelHeight, availableSpace));
    };

    // Small delay to ensure DOM is ready
    const timeoutId = setTimeout(calculatePosition, 0);
    calculatePosition();
    
    // Recalculate on window resize and scroll
    window.addEventListener('resize', calculatePosition);
    window.addEventListener('scroll', calculatePosition, true);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', calculatePosition);
      window.removeEventListener('scroll', calculatePosition, true);
    };
  }, [isOpen]);

  // Mark notification as read — optimistic update on array; count derived
  const markAsRead = async (notificationId: string, skipStateUpdate?: boolean) => {
    try {
      await axios.put(
        `${API_URL}/notifications/${notificationId}/read`,
        {},
        { withCredentials: true }
      );
      if (!skipStateUpdate) {
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notificationId ? { ...n, read_at: new Date().toISOString() } : n
          )
        );
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all as read — optimistic update on array; count derived
  const markAllAsRead = async () => {
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, read_at: new Date().toISOString() }))
    );
    try {
      await axios.put(`${API_URL}/notifications/read-all`, {}, { withCredentials: true });
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  // Handle notification click — optimistic update on array (count derived); then navigate
  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.read_at) {
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notification.id ? { ...n, read_at: new Date().toISOString() } : n
        )
      );
      await markAsRead(notification.id, true);
    }
    setIsOpen(false);

    const data = notification.data || {};
    const buildingId = data.building_id;
    if (!buildingId) return;

    const unitId = data.unit_id;
    const unitNumber = data.unit_number;
    const leaseId = data.lease_id;
    const renterId = data.renter_id;

    const collectionTypes = ['payment_collected', 'promotional_payment_collected', 'insurance_collected', 'prorata_collected'];
    const isCollection = collectionTypes.includes(notification.type);
    const isLease = ['lease_expiring_soon', 'lease_created'].includes(notification.type);

    const params = new URLSearchParams();
    if (unitId) params.set('unitId', unitId);
    else if (unitNumber) params.set('unitNumber', unitNumber);
    if (isCollection) params.set('tab', 'payments');
    else if (isLease && renterId && leaseId) {
      params.set('showTenantProfile', '1');
      params.set('renterId', renterId);
      params.set('leaseId', leaseId);
    } else if (isLease) params.set('tab', 'payments');

    const qs = params.toString();
    router.push(`/buildings/${buildingId}${qs ? `?${qs}` : ''}`);
  };

  // Get type badge configuration
  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'expense_created':
        return { label: 'مصروف', color: 'bg-orange-500/90' };
      case 'expense_approved':
        return { label: 'مصروف معتمد', color: 'bg-green-500/90' };
      case 'expense_rejected':
        return { label: 'مصروف مرفوض', color: 'bg-red-500/90' };
      case 'payment_collected':
        return { label: 'إيجار', color: 'bg-blue-500/90' };
      case 'prorata_collected':
        return { label: 'دخول مبكر', color: 'bg-purple-500/90' };
      case 'insurance_collected':
        return { label: 'تحصيل تأمين', color: 'bg-teal-500/90' };
      case 'insurance_deposited':
        return { label: 'إيداع تأمين', color: 'bg-emerald-500/90' };
      case 'lease_created':
        return { label: 'عقد', color: 'bg-purple-500/90' };
      case 'advance_settled':
        return { label: 'خصم سلفة', color: 'bg-indigo-500/90' };
      case 'advance_loan':
        return { label: 'سلفة', color: 'bg-indigo-500/90' };
      case 'rent_reminder':
        return { label: 'تذكير إيجار', color: 'bg-amber-500/90' };
      case 'lease_expiring_soon':
        return { label: 'انتهاء عقد', color: 'bg-orange-500/90' };
      case 'salary_paid':
        return { label: 'راتب', color: 'bg-emerald-500/90' };
      case 'salary_batch_paid':
        return { label: 'رواتب', color: 'bg-emerald-600/90' };
      default:
        return { label: 'إشعار', color: 'bg-gray-500/90' };
    }
  };

  // Format notification text in Arabic with English numbers
  const formatNotificationText = (notification: Notification, data: any) => {
    const parts = [];
    
    // Main action based on type
    if (notification.type === 'payment_collected') {
      // Use backend formatted message directly
      if (data.unit_number && data.building_name) {
        const formattedAmount = data.amount ? new Intl.NumberFormat('en-US').format(parseFloat(data.amount)) : '';
        return `تم تحصيل إيجار الشقة ${data.unit_number} في "${data.building_name}" بقيمة ${formattedAmount} دينار`;
      }
      // Fallback to old format if data is missing
      parts.push('تم تحصيل إيجار');
    } else if (notification.type === 'prorata_collected') {
      // Pro-rata (early move-in) payment collection
      // Use backend formatted message directly
      if (data.unit_number && data.building_name && data.prorata_days) {
        const formattedAmount = data.amount ? new Intl.NumberFormat('en-US').format(parseFloat(data.amount)) : '';
        return `تم تحصيل دخول مبكر للشقة ${data.unit_number} في "${data.building_name}" بقيمة ${formattedAmount} دينار (${data.prorata_days} يوم)`;
      }
      // Fallback to notification body_ar if data is missing
      return notification.body_ar || 'تم تحصيل دخول مبكر';
    } else if (notification.type === 'insurance_collected') {
      // Insurance collection from renter by collector
      if (data.renter_name) {
        parts.push(`تم تحصيل تأمين من المؤجر ${data.renter_name}`);
      } else {
        parts.push('تم تحصيل تأمين من المؤجر');
      }
      
      // Add unit if exists
      if (data.unit_number) {
        parts.push(`الشقة ${data.unit_number}`);
      }
      
      // Add building if exists
      if (data.building_name) {
        parts.push(`في ${data.building_name}`);
      }
      
      // Add amount if exists
      if (data.amount) {
        const formattedAmount = new Intl.NumberFormat('en-US').format(parseFloat(data.amount));
        parts.push(`بقيمة ${formattedAmount} IQD`);
      }
      
      return parts.join(' ');
    } else if (notification.type === 'rent_reminder') {
      // Rent reminder notification - use the formatted message from backend
      // Backend already provides clear Arabic message with amount and balance
      // Add additional context if available
      let message = notification.body_ar;
      
      // Add due date if available
      if (data.due_date) {
        const dueDate = new Date(data.due_date);
        const formattedDate = `${dueDate.getDate()}/${dueDate.getMonth() + 1}/${dueDate.getFullYear()}`;
        message += ` (تاريخ الاستحقاق: ${formattedDate})`;
      }
      
      return message;
    } else if (notification.type === 'lease_expiring_soon') {
      // Lease expiration notification - format with tenant name, unit, building, and days remaining
      parts.push('عقد إيجار المستأجر');
      
      // Add tenant name
      if (data.renter_name) {
        parts.push(data.renter_name);
      }
      
      // Add unit number
      if (data.unit_number) {
        parts.push(`في الشقة ${data.unit_number}`);
      }
      
      // Add building name
      if (data.building_name_ar) {
        parts.push(`(${data.building_name_ar})`);
      }
      
      // Add days remaining
      if (data.days_remaining) {
        const days = parseInt(data.days_remaining);
        if (days === 0) {
          parts.push('ينتهي اليوم');
        } else if (days === 1) {
          parts.push('سينتهي غداً');
        } else {
          parts.push(`سينتهي خلال ${days} أيام`);
        }
      } else {
        parts.push('سينتهي قريباً');
      }
      
      return parts.join(' ');
    } else if (notification.type === 'insurance_deposited') {
      // Insurance deposit to owner by admin
      const isDepositOwner = data.owner_id && user?.id && data.owner_id === user.id;
      
      if (isDepositOwner) {
        // For the owner who received the deposit
        parts.push('تم إيداع تأمين');
      } else {
        // For other stakeholders, show who received it
        // Build comprehensive deposit message
        parts.push('تم إيداع تأمين');
        
        // Add unit
        if (data.unit_number) {
          parts.push(`الوحدة ${data.unit_number}`);
        }
        
        // Add floor
        if (data.floor_number) {
          parts.push(`الطابق ${data.floor_number}`);
        }
        
        // Add building
        if (data.building_name) {
          parts.push(`البناية ${data.building_name}`);
        }
        
        // Add owner name with special marker for styling
        if (data.owner_name) {
          parts.push(`إلى السيد {{OWNER:${data.owner_name}}}`);
        }
        
        // Add amount
        if (data.amount) {
          const formattedAmount = new Intl.NumberFormat('en-US').format(parseFloat(data.amount));
          parts.push(`بقيمة ${formattedAmount} IQD`);
        }
        
        return parts.join(' ');
      }
    } else if (notification.type === 'expense_created') {
      // Use backend formatted message directly
      if (data.building_name && data.amount) {
        const formattedAmount = new Intl.NumberFormat('en-US').format(parseFloat(data.amount));
        return `مصروف جديد في "${data.building_name}" بقيمة ${formattedAmount} دينار`;
      }
      // Fallback
      parts.push('مصروف جديد');
    } else if (notification.type === 'expense_approved') {
      parts.push('تمت الموافقة على المصروف');
    } else if (notification.type === 'expense_rejected') {
      parts.push('تم رفض المصروف');
    } else if (notification.type === 'lease_created') {
      parts.push('عقد جديد');
    } else if (notification.type === 'salary_paid') {
      return notification.body_ar || (data.employee_name || data.collector_name
        ? `تم صرف راتب ${data.employee_name || data.collector_name} في "${data.building_name_ar || ''}" بقيمة ${data.amount ? new Intl.NumberFormat('en-US').format(parseFloat(data.amount)) : ''} دينار. حصتك: ${data.owner_share ? new Intl.NumberFormat('en-US').format(parseFloat(data.owner_share)) : ''} دينار`
        : `تم صرف راتب بقيمة ${data.amount ? new Intl.NumberFormat('en-US').format(parseFloat(data.amount)) : ''} دينار. حصتك: ${data.owner_share ? new Intl.NumberFormat('en-US').format(parseFloat(data.owner_share)) : ''} دينار`);
    } else if (notification.type === 'salary_batch_paid') {
      return notification.body_ar || `تم صرف إجمالي رواتب بقيمة ${data.amount ? new Intl.NumberFormat('en-US').format(parseFloat(data.amount)) : ''} دينار. حصتك: ${data.owner_share ? new Intl.NumberFormat('en-US').format(parseFloat(data.owner_share)) : ''} دينار. راجع المدفوعات الفردية للتفاصيل.`;
    } else if (notification.type === 'advance_loan') {
      // Use backend formatted message directly (already properly formatted)
      return notification.body_ar;
    } else if (notification.type === 'advance_settled') {
      // For owner notifications, use body_ar directly from backend (already properly formatted)
      // For admin notifications, format it
      const isOwnerNotification = user?.role === 'owner';
      
      if (isOwnerNotification) {
        // Use backend formatted message directly
        return notification.body_ar;
      }
      
      // Admin notification formatting
      const settlementTypeText = data.settlement_type === 'auto' ? 'تلقائي' : 'يدوي';
      const isFullySettled = data.is_fully_settled;
      
      if (isFullySettled) {
        parts.push(`تم تسوية سلفة كاملة (${settlementTypeText})`);
      } else {
        parts.push(`تم تسوية جزء من سلفة (${settlementTypeText})`);
      }
      
      // Add owner name
      if (data.owner_name) {
        parts.push(`من ${data.owner_name}`);
      }
      
      // Add building if exists
      if (data.building_name) {
        parts.push(`في ${data.building_name}`);
      }
      
      // Add settled amount
      if (data.settled_amount) {
        const formattedAmount = new Intl.NumberFormat('en-US').format(parseFloat(data.settled_amount));
        parts.push(`بقيمة ${formattedAmount} IQD`);
      }
      
      // Add remaining balance if partially settled
      if (!isFullySettled && data.remaining_balance) {
        const formattedBalance = new Intl.NumberFormat('en-US').format(parseFloat(data.remaining_balance));
        parts.push(`المتبقي: ${formattedBalance} IQD`);
      }
      
      return parts.join(' ');
    }
    
    // Add unit if exists (skip for insurance_collected, prorata_collected, advance_settled, advance_loan, rent_reminder, and lease_expiring_soon as they're already handled above)
    if (notification.type !== 'insurance_collected' && notification.type !== 'prorata_collected' && notification.type !== 'advance_settled' && notification.type !== 'advance_loan' && notification.type !== 'rent_reminder' && notification.type !== 'lease_expiring_soon' && data.unit_number) {
      parts.push(`الشقة ${data.unit_number}`);
    }
    
    // Add building if exists (skip for insurance_collected, prorata_collected, advance_settled, advance_loan, rent_reminder, and lease_expiring_soon as they're already handled above)
    if (notification.type !== 'insurance_collected' && notification.type !== 'prorata_collected' && notification.type !== 'advance_settled' && notification.type !== 'advance_loan' && notification.type !== 'rent_reminder' && notification.type !== 'lease_expiring_soon' && data.building_name) {
      parts.push(`في ${data.building_name}`);
    }
    
    // Add amount if exists (skip for insurance_collected, prorata_collected, advance_settled, advance_loan, rent_reminder, and lease_expiring_soon as they're already handled above)
    if (notification.type !== 'insurance_collected' && notification.type !== 'prorata_collected' && notification.type !== 'advance_settled' && notification.type !== 'advance_loan' && notification.type !== 'rent_reminder' && notification.type !== 'lease_expiring_soon' && data.amount) {
      const formattedAmount = new Intl.NumberFormat('en-US').format(parseFloat(data.amount));
      parts.push(`بقيمة ${formattedAmount} IQD`);
    }
    
    return parts.join(' ');
  };

  const readCount = notifications.filter((n) => n.read_at).length;
  const displayedNotifications =
    filter === 'all'
      ? notifications
      : filter === 'unread'
        ? notifications.filter((n) => !n.read_at)
        : notifications.filter((n) => n.read_at);

  if (!user) return null;

  return (
    <div className="relative">
      {/* Bell Icon with Badge */}
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        aria-label="الإشعارات"
      >
        <Bell className="w-6 h-6 text-gray-700 dark:text-gray-300" />
        <NotificationBadge count={unreadCount} platform={platform} />
      </button>

      {/* Dropdown Panel - Desktop Only */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-[100]"
            onClick={() => setIsOpen(false)}
          />

          {/* Panel - Desktop Style */}
          <div 
            ref={panelRef}
            className={`absolute w-[420px] bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 z-[110] overflow-hidden ${
              positionAbove ? 'bottom-full mb-2 right-0' : 'top-full mt-2 right-0'
            }`}
            style={{
              animation: 'slideInWithBounce 0.3s ease-out'
            }}
          >
            <style jsx>{`
              @keyframes slideInWithBounce {
                0% {
                  opacity: 0;
                  transform: translateY(${positionAbove ? '10px' : '-10px'}) scale(0.95);
                }
                60% {
                  opacity: 1;
                  transform: translateY(${positionAbove ? '-2px' : '2px'}) scale(1.01);
                }
                100% {
                  opacity: 1;
                  transform: translateY(0) scale(1);
                }
              }
            `}</style>
            
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-200/50 dark:border-gray-700/50">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[17px] font-semibold text-gray-900 dark:text-white" style={{ letterSpacing: '-0.3px' }}>
                  الإشعارات
                </h3>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-[15px] text-blue-600 dark:text-blue-400 font-medium hover:scale-95 transition-transform"
                    >
                      تعليم الكل
                    </button>
                  )}
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors hover:scale-95"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
              </div>

              {/* Tabs: All | Unread | Read */}
              <div className="flex gap-1 p-1 rounded-xl bg-gray-100/80 dark:bg-gray-800/80">
                {[
                  { key: 'all' as const, label: 'الكل', count: notifications.length },
                  { key: 'unread' as const, label: 'غير مقروءة', count: unreadCount },
                  { key: 'read' as const, label: 'مقروءة', count: readCount },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setFilter(tab.key)}
                    className={`flex-1 min-w-0 px-3 py-2 rounded-lg transition-all duration-200 z-10 flex items-center justify-center gap-1.5 ${
                      filter === tab.key
                        ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300'
                    }`}
                    style={tab.key === 'unread' && tab.count > 0 ? { animation: 'redPulse 2s ease-in-out infinite' } : undefined}
                  >
                    <span className="text-[13px] font-medium">{tab.label}</span>
                    {tab.count > 0 && (
                      <span
                        className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold ${
                          filter === tab.key
                            ? tab.key === 'unread'
                              ? 'bg-red-500/20 text-red-600 dark:text-red-400'
                              : 'bg-gray-200/80 dark:bg-gray-600/80 text-gray-700 dark:text-gray-300'
                            : 'bg-gray-200/60 dark:bg-gray-700/60 text-gray-600 dark:text-gray-400'
                        }`}
                      >
                        {tab.count > 99 ? '99+' : tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Notifications List */}
            <div 
              className="overflow-y-auto"
              style={{
                maxHeight: `${maxHeight}px`
              }}
            >
              {loading ? (
                <div className="p-8 text-center text-gray-500">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  <p className="mt-2 text-[15px]">جاري التحميل...</p>
                </div>
              ) : displayedNotifications.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <Bell className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 text-[15px] font-medium">
                    {filter === 'unread' ? 'لا توجد إشعارات غير مقروءة' : filter === 'read' ? 'لا توجد إشعارات مقروءة' : 'لا توجد إشعارات'}
                  </p>
                </div>
              ) : (
                <div className="px-2 py-2">
                  {displayedNotifications.map((notification, index) => {
                    const data = notification.data || {};
                    const badge = getTypeBadge(notification.type);
                    const notificationText = formatNotificationText(notification, data);
                    
                    return (
                      <div
                        key={notification.id}
                        onClick={() => handleNotificationClick(notification)}
                        className={`mb-1 rounded-xl transition-all hover:scale-[0.98] cursor-pointer ${
                          !notification.read_at 
                            ? 'bg-blue-50/80 dark:bg-blue-900/20' 
                            : 'bg-gray-50/50 dark:bg-gray-800/30'
                        }`}
                        style={{
                          borderBottom: index < displayedNotifications.length - 1 ? '0.5px solid rgba(0,0,0,0.05)' : 'none'
                        }}
                      >
                        <div className="px-4 py-3 flex items-start gap-2.5">
                          {/* Unread Indicator */}
                          {!notification.read_at ? (
                            <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                          ) : (
                            <div className="w-2 h-2 mt-1.5 flex-shrink-0" />
                          )}
                          
                          {/* Content */}
                          <div className="flex-1 min-w-0 overflow-hidden">
                            {/* Badge */}
                            <div className="mb-2">
                              <span 
                                className={`${badge.color} text-white text-[11px] font-bold px-2.5 py-1 rounded-md inline-block`}
                              >
                                {badge.label}
                              </span>
                            </div>
                            
                            {/* Main notification text */}
                            <p 
                              className="text-[15px] text-gray-900 dark:text-gray-100 font-medium mb-2"
                              style={{ 
                                lineHeight: '1.5',
                                wordBreak: 'break-word',
                                overflowWrap: 'break-word',
                                hyphens: 'auto'
                              }}
                            >
                              <span dangerouslySetInnerHTML={{ 
                                __html: notificationText
                                  // First, style numbers
                                  .replace(
                                    /(\d[\d,]*)/g, 
                                    '<span style="font-family: -apple-system, BlinkMacSystemFont, SF Pro Display, system-ui, sans-serif; font-weight: 700; letter-spacing: -0.5px; font-size: 15px; white-space: nowrap;">$1</span>'
                                  )
                                  // Then, style owner name (emerald-600 for light, emerald-400 for dark)
                                  .replace(
                                    /\{\{OWNER:([^}]+)\}\}/g,
                                    '<span style="font-weight: 700; color: #059669;">$1</span>'
                                  )
                              }} />
                            </p>
                            
                            {/* Collector name and timestamp */}
                            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-[13px]">
                              {data.collector_name && (
                                <>
                                  <span className="text-gray-600 dark:text-gray-400 font-medium">
                                    {data.collector_name}
                                  </span>
                                  <span className="text-gray-400">•</span>
                                </>
                              )}
                              <span className="text-gray-500 dark:text-gray-500">
                                {formatDistanceToNow(new Date(notification.created_at), {
                                  addSuffix: true,
                                  locale: ar,
                                })}
                              </span>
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

