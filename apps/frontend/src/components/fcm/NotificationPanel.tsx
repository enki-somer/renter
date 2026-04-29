'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Bell, Check, CheckCheck, X } from 'lucide-react';
import axios from 'axios';
import { cn } from '@/lib/utils';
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
  /** Replaces default rounded bell trigger (e.g. owner mobile 44×44 bordered icon). */
  triggerButtonClassName?: string;
  triggerIconClassName?: string;
  /** Class on the outer trigger wrapper (e.g. `flex` + size for header alignment). */
  triggerClassName?: string;
}

export default function NotificationPanel({
  user,
  triggerButtonClassName,
  triggerIconClassName,
  triggerClassName,
}: NotificationPanelProps) {
  const { onNotificationReceived, notifications, setNotifications, unreadCount } = useNotificationContext();
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(false);
  const [platform, setPlatform] = useState<'ios' | 'android' | 'web'>('web');
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect platform, mobile, and mount state
  useEffect(() => {
    setMounted(true);
    const userAgent = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(userAgent)) {
      setPlatform('ios');
    } else if (/android/.test(userAgent)) {
      setPlatform('android');
    }
    
    // Check if mobile viewport
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Fetch notifications — updates context; count derived from array (like UnitNotificationIndicator)
  const fetchNotifications = async (filterOverride?: 'all' | 'unread') => {
    if (!user) return;
    try {
      const f = filterOverride ?? filter;
      if (isOpen) setLoading(true);
      const response = await axios.get(`${API_URL}/notifications`, {
        params: { unread_only: f === 'unread' },
        withCredentials: true,
      });
      if (response.data.success) {
        setNotifications((response.data.data.notifications || []) as Notification[]);
      }
    } catch (error) {
      console.error('[NotificationPanel] Error fetching notifications:', error);
    } finally {
      if (isOpen) setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchNotifications(isOpen ? undefined : 'all');
  }, [user, isOpen, filter]);

  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => fetchNotifications('all'), 30000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const cleanup = onNotificationReceived(() => {
      fetchNotifications(isOpen ? undefined : 'all');
    });
    return cleanup;
  }, [user, isOpen, onNotificationReceived]);

  const markAsRead = async (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notificationId ? { ...n, read_at: new Date().toISOString() } : n
      )
    );
    try {
      await axios.put(`${API_URL}/notifications/${notificationId}/read`, {}, { withCredentials: true });
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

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

  // Handle notification click
  const handleNotificationClick = (notification: Notification) => {
    // Mark as read
    if (!notification.read_at) {
      markAsRead(notification.id);
    }

    // Navigation disabled as per user request
    // Just mark as read for now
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
      case 'promotional_payment_collected':
        return { label: 'دفعة ترويجية', color: 'bg-amber-500/90' };
      case 'prorata_collected':
        return { label: 'دخول مبكر', color: 'bg-purple-500/90' };
      case 'prorata_waived':
        return { label: 'إعفاء دخول مبكر', color: 'bg-violet-400/90' };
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
      case 'complaint_created':
        return { label: 'شكوى', color: 'bg-red-500/90' };
      case 'complaint_resolved':
        return { label: 'تم حل الشكوى', color: 'bg-green-500/90' };
      case 'utility_bill_uploaded':
        return { label: 'فاتورة خدمات', color: 'bg-blue-500/90' };
      case 'utility_bill_updated':
        return { label: 'تحديث فاتورة', color: 'bg-indigo-500/90' };
      case 'bill_acknowledged':
        return { label: 'تأكيد فاتورة', color: 'bg-green-500/90' };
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
    const isTenant = user?.role === 'tenant';
    
    // Main action based on type
    if (notification.type === 'promotional_payment_collected') {
      // Promotional payment collection - clear message for owners
      if (isTenant) {
        // For tenants, use backend formatted message directly (already properly formatted)
        return notification.body_ar;
      }
      
      // For owners/admins, create a clear promotional payment message
      const formattedAmount = data.amount ? new Intl.NumberFormat('en-US').format(parseFloat(data.amount)) : '';
      const promotionalMonths = data.promotional_months || '';
      const formattedPromotionalAmount = data.promotional_amount ? new Intl.NumberFormat('en-US').format(parseFloat(data.promotional_amount)) : '';
      
      if (data.unit_number && data.building_name) {
        if (promotionalMonths && formattedPromotionalAmount) {
          return `تم تحصيل دفعة ترويجية للشقة ${data.unit_number} في "${data.building_name}" - المبلغ الإجمالي: ${formattedAmount} دينار (${promotionalMonths} أشهر × ${formattedPromotionalAmount} دينار/شهر)`;
        } else {
          return `تم تحصيل دفعة ترويجية للشقة ${data.unit_number} في "${data.building_name}" بقيمة ${formattedAmount} دينار`;
        }
      }
      // Fallback
      return notification.body_ar || `تم تحصيل دفعة ترويجية بقيمة ${formattedAmount} دينار`;
    } else if (notification.type === 'payment_collected') {
      // For tenants, use backend formatted message directly (already properly formatted)
      if (isTenant) {
        // Backend already formats the message correctly, use it directly
        return notification.body_ar;
      }
      
      // For owners/admins, use backend formatted message directly
      if (data.unit_number && data.building_name) {
        const formattedAmount = data.amount ? new Intl.NumberFormat('en-US').format(parseFloat(data.amount)) : '';
        return `تم تحصيل إيجار الشقة ${data.unit_number} في البناية ${data.building_name} بقيمة ${formattedAmount} دينار`;
      }
      // Fallback to old format if data is missing
      parts.push('تم تحصيل إيجار');
    } else if (notification.type === 'prorata_collected') {
      // Pro-rata (early move-in) payment collection
      if (isTenant) {
        // For tenants, use backend formatted message directly (already properly formatted)
        return notification.body_ar;
      }
      
      // For owners/admins, use backend formatted message directly
      if (data.unit_number && data.building_name && data.prorata_days) {
        const formattedAmount = data.amount ? new Intl.NumberFormat('en-US').format(parseFloat(data.amount)) : '';
        return `تم تحصيل دخول مبكر للشقة ${data.unit_number} في  بناية ${data.building_name} بقيمة ${formattedAmount} دينار (${data.prorata_days} يوم)`;
      }
      // Fallback to notification body_ar if data is missing
      return notification.body_ar || 'تم تحصيل دخول مبكر';
    } else if (notification.type === 'prorata_waived') {
      if (data.unit_number && data.building_name_ar && data.prorata_days) {
        const ref = data.would_have_been_amount
          ? new Intl.NumberFormat('en-US').format(parseFloat(data.would_have_been_amount))
          : '';
        return `إعفاء أجرة دخول مبكر: الشقة ${data.unit_number} في "${data.building_name_ar}" — ${data.prorata_days} يوم${ref ? `، مرجعي ${ref} د.ع (غير محصّل)` : ''}`;
      }
      return notification.body_ar || 'إعفاء أجرة الدخول المبكر';
    } else if (notification.type === 'insurance_collected') {
      if (isTenant) {
        // For tenants, use backend formatted message directly (already properly formatted)
        return notification.body_ar;
      }
      
      // For owners/admins, show "تم تحصيل تأمين من المؤجر"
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
    } else if (notification.type === 'complaint_created') {
      // Complaint created notification - for collectors
      // Format: "شكوى جديدة من [tenant_name] - [building_name] - [unit_number]"
      parts.push(' شكوى جديدة من المستأجر'); 
      
      // Add tenant name
      if (data.tenant_name) {
        parts.push(data.tenant_name);
      }
      
      // Add unit number
      if (data.unit_number) {
        parts.push(`- الشقة ${data.unit_number}`);
      }
      
      // Add building name
      if (data.building_name) {
        parts.push(`- ${data.building_name}`);
      }
      
    
      
      return parts.join(' ');
    } else if (notification.type === 'complaint_resolved') {
      // Complaint resolved notification - for tenants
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
    } else if (notification.type === 'utility_bill_uploaded') {
      // Utility bill uploaded notification - for tenants
      // Use backend formatted message directly (already properly formatted)
      if (isTenant) {
        return notification.body_ar;
      }
      
      // For collectors/admins (if they receive this somehow)
      parts.push('تم رفع فاتورة خدمات');
      
      // Add unit if exists
      if (data.unit_number) {
        parts.push(`للشقة ${data.unit_number}`);
      }
      
      // Add building if exists
      if (data.building_name_ar) {
        parts.push(`في ${data.building_name_ar}`);
      }
      
      // Add amount if exists
      if (data.amount) {
        const formattedAmount = new Intl.NumberFormat('en-US').format(parseFloat(data.amount));
        parts.push(`بقيمة ${formattedAmount} دينار`);
      }
      
      // Add bill type
      if (data.bill_type) {
        const billTypeText = data.bill_type === 'electric' ? 'كهرباء' : data.bill_type === 'water' ? 'مياه' : 'مشتركة';
        parts.push(`(${billTypeText})`);
      }
      
      return parts.join(' ');
    } else if (notification.type === 'utility_bill_updated') {
      // Utility bill updated notification - for tenants
      // Use backend formatted message directly (already properly formatted)
      if (isTenant) {
        return notification.body_ar;
      }
      
      // For collectors/admins (if they receive this somehow)
      parts.push('تم تحديث فاتورة خدمات');
      
      // Add unit if exists
      if (data.unit_number) {
        parts.push(`للشقة ${data.unit_number}`);
      }
      
      // Add building if exists
      if (data.building_name_ar) {
        parts.push(`في ${data.building_name_ar}`);
      }
      
      // Add amount if exists
      if (data.amount) {
        const formattedAmount = new Intl.NumberFormat('en-US').format(parseFloat(data.amount));
        parts.push(`بقيمة ${formattedAmount} دينار`);
      }
      
      // Add bill type
      if (data.bill_type) {
        const billTypeText = data.bill_type === 'electric' ? 'كهرباء' : data.bill_type === 'water' ? 'مياه' : 'مشتركة';
        parts.push(`(${billTypeText})`);
      }
      
      return parts.join(' ');
    } else if (notification.type === 'bill_acknowledged') {
      // Bill acknowledged notification - for collectors
      // Use backend formatted message directly (already properly formatted)
      if (user?.role === 'collector') {
        return notification.body_ar;
      }
      
      // For other roles (if they receive this somehow)
      parts.push('تم تأكيد فاتورة خدمات');
      
      // Add tenant name if exists
      if (data.tenant_name) {
        parts.push(`من المستأجر ${data.tenant_name}`);
      }
      
      // Add unit if exists
      if (data.unit_number) {
        parts.push(`الشقة ${data.unit_number}`);
      }
      
      // Add building if exists
      if (data.building_name_ar) {
        parts.push(`في ${data.building_name_ar}`);
      }
      
      // Add tenant response if exists
      if (data.tenant_response_ar) {
        parts.push(`- التعليق: ${data.tenant_response_ar}`);
      } else if (data.tenant_response) {
        parts.push(`- Comment: ${data.tenant_response}`);
      }
      
      return parts.join(' ');
    }
    
    // Add unit if exists (skip for insurance_collected, prorata_collected, advance_settled, advance_loan, rent_reminder, lease_expiring_soon, complaint_created, complaint_resolved, utility_bill_uploaded, utility_bill_updated, and bill_acknowledged as they're already handled above)
    if (notification.type !== 'insurance_collected' && notification.type !== 'prorata_collected' && notification.type !== 'advance_settled' && notification.type !== 'advance_loan' && notification.type !== 'rent_reminder' && notification.type !== 'lease_expiring_soon' && notification.type !== 'complaint_created' && notification.type !== 'complaint_resolved' && notification.type !== 'utility_bill_uploaded' && notification.type !== 'utility_bill_updated' && notification.type !== 'bill_acknowledged' && data.unit_number) {
      parts.push(`الشقة ${data.unit_number}`);
    }
    
    // Add building if exists (skip for insurance_collected, prorata_collected, advance_settled, advance_loan, rent_reminder, lease_expiring_soon, complaint_created, complaint_resolved, utility_bill_uploaded, utility_bill_updated, and bill_acknowledged as they're already handled above)
    if (notification.type !== 'insurance_collected' && notification.type !== 'prorata_collected' && notification.type !== 'advance_settled' && notification.type !== 'advance_loan' && notification.type !== 'rent_reminder' && notification.type !== 'lease_expiring_soon' && notification.type !== 'complaint_created' && notification.type !== 'complaint_resolved' && notification.type !== 'utility_bill_uploaded' && notification.type !== 'utility_bill_updated' && notification.type !== 'bill_acknowledged' && data.building_name) {
      parts.push(`في ${data.building_name}`);
    }
    
    // Add amount if exists (skip for insurance_collected, prorata_collected, advance_settled, advance_loan, rent_reminder, lease_expiring_soon, complaint_created, complaint_resolved, utility_bill_uploaded, utility_bill_updated, and bill_acknowledged as they're already handled above)
    if (notification.type !== 'insurance_collected' && notification.type !== 'prorata_collected' && notification.type !== 'advance_settled' && notification.type !== 'advance_loan' && notification.type !== 'rent_reminder' && notification.type !== 'lease_expiring_soon' && notification.type !== 'complaint_created' && notification.type !== 'complaint_resolved' && notification.type !== 'utility_bill_uploaded' && notification.type !== 'utility_bill_updated' && notification.type !== 'bill_acknowledged' && data.amount) {
      const formattedAmount = new Intl.NumberFormat('en-US').format(parseFloat(data.amount));
      parts.push(`بقيمة ${formattedAmount} IQD`);
    }
    
    return parts.join(' ');
  };

  if (!user) return null;

  const panelContent = (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[100]"
        onClick={() => setIsOpen(false)}
      />

      {/* Panel - iOS Native Style */}
      <div 
        className="fixed inset-4 md:inset-auto md:absolute md:left-auto md:right-0 md:top-auto md:mt-2 md:w-[420px] bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 z-[110] overflow-hidden flex flex-col"
        style={{
          animation: 'slideInWithBounce 0.3s ease-out'
        }}
      >
            <style jsx>{`
              @keyframes slideInWithBounce {
                0% {
                  opacity: 0;
                  transform: translateY(-10px) scale(0.95);
                }
                60% {
                  opacity: 1;
                  transform: translateY(2px) scale(1.01);
                }
                100% {
                  opacity: 1;
                  transform: translateY(0) scale(1);
                }
              }
            `}</style>
            
            {/* Header */}
            <div className="flex-shrink-0 px-4 py-3 border-b border-gray-200/50 dark:border-gray-700/50">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[17px] font-semibold text-gray-900 dark:text-white" style={{ letterSpacing: '-0.3px' }}>
                  الإشعارات
                </h3>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-[15px] text-blue-600 dark:text-blue-400 font-medium active:scale-95 transition-transform"
                    >
                      تعليم الكل
                    </button>
                  )}
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors active:scale-95"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
              </div>

              {/* iOS Segmented Control */}
              <div className="relative bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
                <div 
                  className="absolute top-0.5 bottom-0.5 bg-white dark:bg-gray-700 rounded-md shadow-sm transition-all duration-200 ease-out"
                  style={{
                    left: filter === 'all' ? '2px' : '50%',
                    right: filter === 'all' ? '50%' : '2px'
                  }}
                />
                <div className="relative flex gap-0.5">
                  <button
                    onClick={() => setFilter('all')}
                    className={`flex-1 px-3 py-1.5 text-[13px] font-medium rounded-md transition-colors z-10 ${
                      filter === 'all'
                        ? 'text-gray-900 dark:text-white'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    الكل
                  </button>
                  <button
                    onClick={() => setFilter('unread')}
                    className={`flex-1 px-3 py-1.5 text-[13px] font-medium rounded-md transition-colors z-10 ${
                      filter === 'unread'
                        ? 'text-gray-900 dark:text-white'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    غير المقروءة {unreadCount > 0 && `(${unreadCount})`}
                  </button>
                </div>
              </div>
            </div>

            {/* Notifications List - iOS Native Style */}
            <div className="flex-1 overflow-y-auto md:max-h-[500px]">
              {loading ? (
                <div className="p-8 text-center text-gray-500">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  <p className="mt-2 text-[15px]">جاري التحميل...</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <Bell className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 text-[15px] font-medium">
                    {filter === 'unread' ? 'لا توجد إشعارات غير مقروءة' : 'لا توجد إشعارات'}
                  </p>
                </div>
              ) : (
                <div className="px-2 py-2">
                  {notifications.map((notification, index) => {
                    const data = notification.data || {};
                    const badge = getTypeBadge(notification.type);
                    const notificationText = formatNotificationText(notification, data);
                    
                    return (
                      <div
                        key={notification.id}
                        onClick={() => handleNotificationClick(notification)}
                        className={`mb-1 rounded-xl transition-all active:scale-[0.98] cursor-pointer ${
                          !notification.read_at 
                            ? 'bg-blue-50/80 dark:bg-blue-900/20' 
                            : 'bg-gray-50/50 dark:bg-gray-800/30'
                        }`}
                        style={{
                          borderBottom: index < notifications.length - 1 ? '0.5px solid rgba(0,0,0,0.05)' : 'none'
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
  );

  return (
    <>
      <div className={cn('relative', triggerClassName)}>
        {/* Bell Icon with Badge */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'relative p-2 rounded-full transition-colors hover:bg-gray-100 dark:hover:bg-gray-800',
            triggerButtonClassName,
          )}
          aria-label="الإشعارات"
        >
          <span className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center">
            <Bell
              className={cn(
                'h-6 w-6 text-gray-700 dark:text-gray-300',
                triggerIconClassName,
              )}
            />
            <NotificationBadge count={unreadCount} platform={platform} />
          </span>
        </button>
        
        {/* Render inline for desktop */}
        {!isMobile && isOpen && panelContent}
      </div>
      
      {/* Render panel in portal for mobile only */}
      {mounted && isMobile && isOpen && typeof window !== 'undefined' && createPortal(
        panelContent,
        document.body
      )}
    </>
  );
}

