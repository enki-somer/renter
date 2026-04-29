'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useTransitionRouter } from 'next-view-transitions';
import { Bell, X } from 'lucide-react';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';
import { useNotificationContext } from '@/contexts/NotificationContext';
import NotificationBadge from './NotificationBadge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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

// Type-to-category mapping for filter
const TYPE_CATEGORIES: Record<string, string> = {
  expense_created: 'expenses',
  expense_approved: 'expenses',
  expense_rejected: 'expenses',
  payment_collected: 'payments',
  promotional_payment_collected: 'payments',
  prorata_collected: 'payments',
  prorata_waived: 'payments',
  insurance_collected: 'payments',
  advance_loan: 'loans',
  advance_settled: 'loans',
  salary_paid: 'salaries',
  salary_batch_paid: 'salaries',
  lease_created: 'leases',
  lease_expiring_soon: 'leases',
  insurance_deposited: 'insurance',
  complaint_created: 'complaints',
  complaint_resolved: 'complaints',
  utility_bill_uploaded: 'bills',
  utility_bill_updated: 'bills',
  bill_acknowledged: 'bills',
  rent_reminder: 'other',
};

const CATEGORY_LABELS: Record<string, string> = {
  all: 'الكل',
  expenses: 'مصروفات',
  payments: 'مدفوعات',
  loans: 'سلف',
  complaints: 'شكاوى',
  salaries: 'رواتب',
  leases: 'عقود',
  insurance: 'تأمين',
  bills: 'فواتير',
  other: 'أخرى',
};

// Fixed order: payments, expenses, loans, complaints first (admin-relevant)
const CATEGORY_ORDER = ['expenses', 'payments', 'loans', 'complaints', 'salaries', 'leases', 'insurance', 'bills', 'other'];

function normalizeBuildingId(raw: unknown): string {
  if (raw == null || String(raw).trim() === '') return '__none__';
  const s = String(raw).trim();
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)
    ? s.toLowerCase()
    : s;
}

export default function NotificationPanelDesktop({ user }: NotificationPanelDesktopProps) {
  const router = useTransitionRouter();
  const { onNotificationReceived, notifications, setNotifications, unreadCount } = useNotificationContext();
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [buildingFilter, setBuildingFilter] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [platform, setPlatform] = useState<'ios' | 'android' | 'web'>('web');
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [positionAbove, setPositionAbove] = useState(false);
  const [maxHeight, setMaxHeight] = useState(500);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Detect platform and reduced motion
  useEffect(() => {
    const userAgent = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(userAgent)) setPlatform('ios');
    else if (/android/.test(userAgent)) setPlatform('android');
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handler = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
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
      const preferredPanelHeight = 500;

      let availableSpace: number;
      let shouldPositionAbove = false;

      if (spaceBelow < preferredPanelHeight && spaceAbove > spaceBelow) {
        shouldPositionAbove = true;
        availableSpace = Math.max(300, spaceAbove - 40);
      } else {
        shouldPositionAbove = false;
        availableSpace = Math.max(300, spaceBelow - 40);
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

  // Handle notification click — optimistic update; then navigate by type and role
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
    const role = user?.role || '';

    // expense_created -> admin: /collectors?collector=X&tab=expenses
    if (notification.type === 'expense_created' && role === 'admin') {
      const collectorId = data.collector_id;
      if (collectorId) {
        router.push(`/collectors?collector=${collectorId}&tab=expenses`);
        window.dispatchEvent(new CustomEvent('navigate-to-expenses', { detail: { collectorId } }));
      }
      return;
    }

    // expense_approved, expense_rejected -> collector: /collector?tab=expenses
    if (['expense_approved', 'expense_rejected'].includes(notification.type) && role === 'collector') {
      router.push('/collector?tab=expenses');
      return;
    }

    // rent_reminder -> tenant
    if (notification.type === 'rent_reminder' && role === 'tenant') {
      router.push('/tenant/payments');
      return;
    }

    // utility_bill_uploaded, utility_bill_updated -> tenant
    if (['utility_bill_uploaded', 'utility_bill_updated'].includes(notification.type) && role === 'tenant') {
      router.push('/tenant/bills');
      return;
    }

    // bill_acknowledged -> collector
    if (notification.type === 'bill_acknowledged' && role === 'collector') {
      router.push('/collector?tab=bills');
      return;
    }

    // salary_paid, salary_batch_paid -> admin/owner
    if (['salary_paid', 'salary_batch_paid'].includes(notification.type) && ['admin', 'owner'].includes(role)) {
      router.push('/employees');
      return;
    }

    // advance_loan, advance_settled -> owner/admin
    if (['advance_loan', 'advance_settled'].includes(notification.type) && ['admin', 'owner'].includes(role)) {
      const buildingId = data.building_id;
      if (buildingId) {
        router.push(`/buildings/${buildingId}`);
      } else {
        router.push('/advances');
      }
      return;
    }

    // insurance_deposited -> owner
    if (notification.type === 'insurance_deposited' && role === 'owner') {
      const buildingId = data.building_id;
      if (buildingId) router.push(`/buildings/${buildingId}`);
      else router.push('/owner');
      return;
    }

    // Building-based notifications
    const buildingId = data.building_id;
    const unitId = data.unit_id;
    const unitNumber = data.unit_number;
    const leaseId = data.lease_id;
    const renterId = data.renter_id;

    const collectionTypes = ['payment_collected', 'promotional_payment_collected', 'insurance_collected', 'prorata_collected', 'prorata_waived'];
    const isCollection = collectionTypes.includes(notification.type);
    const isLease = ['lease_expiring_soon', 'lease_created'].includes(notification.type);
    const isComplaint = ['complaint_created', 'complaint_resolved'].includes(notification.type);

    if (buildingId) {
      const params = new URLSearchParams();
      if (unitId) params.set('unitId', unitId);
      else if (unitNumber) params.set('unitNumber', unitNumber);
      if (isCollection) params.set('tab', 'payments');
      else if (isLease && renterId && leaseId) {
        params.set('showTenantProfile', '1');
        params.set('renterId', renterId);
        params.set('leaseId', leaseId);
      } else if (isLease) params.set('tab', 'payments');
      else if (isComplaint) params.set('tab', 'complaints');
      const qs = params.toString();
      router.push(`/buildings/${buildingId}${qs ? `?${qs}` : ''}`);
    }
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
      case 'salary_paid':
        return { label: 'راتب', color: 'bg-emerald-500/90' };
      case 'salary_batch_paid':
        return { label: 'رواتب', color: 'bg-emerald-600/90' };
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
    } else if (notification.type === 'prorata_waived') {
      if (data.unit_number && data.building_name_ar && data.prorata_days) {
        const ref = data.would_have_been_amount
          ? new Intl.NumberFormat('en-US').format(parseFloat(data.would_have_been_amount))
          : '';
        return `إعفاء أجرة دخول مبكر: الشقة ${data.unit_number} في "${data.building_name_ar}" — ${data.prorata_days} يوم${ref ? `، مرجعي ${ref} د.ع (غير محصّل)` : ''}`;
      }
      return notification.body_ar || 'إعفاء أجرة الدخول المبكر';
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

  // Extract unique buildings by building_id only (one entry per building, no duplicates across notification types)
  const buildingOptions = useMemo(() => {
    const map = new Map<string, { id: string; name: string; count: number }>();
    for (const n of notifications) {
      const data = n.data || {};
      const bid = normalizeBuildingId(data.building_id);
      if (!map.has(bid)) {
        const name = bid === '__none__'
          ? 'غير مرتبط بمبنى'
          : (data.building_name_ar || data.building_name || 'مبنى').trim() || 'مبنى';
        map.set(bid, { id: bid, name, count: 0 });
      }
      map.get(bid)!.count++;
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [notifications]);

  // Type categories: always show expenses, payments, loans, complaints for admin filtering
  const typeCategoriesPresent = useMemo(() => {
    const set = new Set<string>();
    for (const n of notifications) {
      const cat = TYPE_CATEGORIES[n.type] || 'other';
      set.add(cat);
    }
    const adminAlways = ['expenses', 'payments', 'loans', 'complaints'];
    adminAlways.forEach((c) => set.add(c));
    return CATEGORY_ORDER.filter((c) => set.has(c));
  }, [notifications]);

  // Filter pipeline
  const displayedNotifications = useMemo(() => {
    let list = filter === 'all' ? notifications
      : filter === 'unread' ? notifications.filter((n) => !n.read_at)
      : notifications.filter((n) => n.read_at);
    if (typeFilter !== 'all') {
      list = list.filter((n) => (TYPE_CATEGORIES[n.type] || 'other') === typeFilter);
    }
    if (buildingFilter !== 'all') {
      list = list.filter((n) => normalizeBuildingId((n.data || {}).building_id) === buildingFilter);
    }
    return list;
  }, [notifications, filter, typeFilter, buildingFilter]);

  if (!user) return null;

  return (
    <div className="relative">
      {/* Bell Icon with Badge */}
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg transition-colors duration-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        aria-label="الإشعارات"
      >
        <span className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center">
          <Bell className="h-5 w-5 text-slate-700 dark:text-slate-300" />
          <NotificationBadge count={unreadCount} platform={platform} />
        </span>
      </button>

      {/* Dropdown Panel - Desktop Only */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.05 : 0.2 }}
              className="fixed inset-0 z-[100]"
              onClick={() => setIsOpen(false)}
            />

            {/* Panel - Desktop Style (UX: 0.35s ease, solid bg, clean hierarchy) */}
            <motion.div
              ref={panelRef}
              className={`absolute flex flex-col w-[380px] max-h-[calc(100vh-3rem)] bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 z-[110] overflow-hidden ${
                positionAbove ? 'bottom-full mb-2 right-0' : 'top-full mt-2 right-0'
              }`}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97, y: positionAbove ? 6 : -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
              transition={prefersReducedMotion ? { duration: 0.05 } : { duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
            >
              {/* Header */}
              <div className="shrink-0 px-5 pt-4 pb-3 border-b border-slate-200/80 dark:border-slate-700/80">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                    الإشعارات
                  </h3>
                  <div className="flex items-center gap-1">
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-sm text-blue-600 dark:text-blue-400 font-medium hover:underline transition-all duration-200"
                      >
                        تعليم الكل
                      </button>
                    )}
                    <button
                      onClick={() => setIsOpen(false)}
                      className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200"
                    >
                      <X className="w-4 h-4 text-slate-500" />
                    </button>
                  </div>
                </div>

                {/* Status tabs */}
                <div className="flex gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 mb-3">
                  {[
                    { key: 'all' as const, label: 'الكل', count: notifications.length },
                    { key: 'unread' as const, label: 'غير مقروءة', count: unreadCount },
                    { key: 'read' as const, label: 'مقروءة', count: readCount },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setFilter(tab.key)}
                      className={`flex-1 min-w-0 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 flex items-center justify-center gap-1.5 ${
                        filter === tab.key
                          ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-300'
                      }`}
                    >
                      {tab.label}
                      {tab.count > 0 && (
                        <span className={`text-xs font-bold ${filter === tab.key ? 'text-slate-600 dark:text-slate-300' : 'text-slate-400'}`}>
                          {tab.count > 99 ? '99+' : tab.count}
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                {/* Filters: Type + Building dropdowns (Radix Select) */}
                <div className="flex gap-2">
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="h-9 text-sm rounded-lg border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 w-[140px] text-slate-800 dark:text-slate-200 [&_[data-placeholder]]:text-slate-600 [&_[data-placeholder]]:dark:text-slate-400">
                      <SelectValue placeholder="النوع" />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg z-[200] max-h-[min(18rem,calc(100vh-6rem))]">
                      <SelectItem value="all">كل الأنواع</SelectItem>
                      {typeCategoriesPresent.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {CATEGORY_LABELS[cat] || cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={buildingFilter} onValueChange={setBuildingFilter}>
                    <SelectTrigger className="h-9 text-sm rounded-lg border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 flex-1 min-w-0 text-slate-800 dark:text-slate-200 [&_[data-placeholder]]:text-slate-600 [&_[data-placeholder]]:dark:text-slate-400">
                      <SelectValue placeholder="المبنى" />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg z-[200] max-h-[min(18rem,calc(100vh-6rem))]">
                      <SelectItem value="all">كل المباني</SelectItem>
                      {buildingOptions.map((b) => (
                        <SelectItem key={b.id} value={b.id}>
                          {`${b.name} (${b.count})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

            {/* Notifications List */}
            <div
              className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin"
              style={{ maxHeight: `${maxHeight}px` }}
            >
              {loading ? (
                <div className="py-10 px-6 text-center text-slate-500">
                  <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-blue-500" />
                  <p className="mt-3 text-sm font-medium">جاري التحميل...</p>
                </div>
              ) : displayedNotifications.length === 0 ? (
                <div className="py-12 px-6 text-center">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                    <Bell className="h-7 w-7 text-slate-400" />
                  </div>
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    {filter === 'unread' ? 'لا توجد إشعارات غير مقروءة'
                      : filter === 'read' ? 'لا توجد إشعارات مقروءة'
                      : typeFilter !== 'all' || buildingFilter !== 'all'
                        ? 'لا توجد إشعارات تطابق الفلتر'
                        : 'لا توجد إشعارات'}
                  </p>
                </div>
              ) : (
                <div className="px-3 py-2">
                  {displayedNotifications.map((notification, index) => {
                    const data = notification.data || {};
                    const badge = getTypeBadge(notification.type);
                    const notificationText = formatNotificationText(notification, data);
                    return (
                      <motion.div
                        key={notification.id}
                        onClick={() => handleNotificationClick(notification)}
                        whileTap={prefersReducedMotion ? {} : { scale: 0.99 }}
                        transition={{ duration: 0.2 }}
                        className={`mb-1.5 rounded-lg cursor-pointer transition-colors duration-200 ${
                          !notification.read_at
                            ? 'bg-blue-50/60 dark:bg-blue-900/15 hover:bg-blue-50/80 dark:hover:bg-blue-900/25'
                            : 'bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                        } ${
                          index < displayedNotifications.length - 1
                            ? 'border-b border-slate-200/60 dark:border-slate-700/50'
                            : ''
                        }`}
                      >
                        <div className="px-4 py-3 flex items-start gap-3">
                          {/* Unread Indicator */}
                          {!notification.read_at ? (
                            <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                          ) : (
                            <div className="w-2 h-2 mt-1.5 shrink-0" />
                          )}
                          
                          {/* Content */}
                          <div className="flex-1 min-w-0 overflow-hidden">
                            <div className="mb-1.5">
                              <span className={`${badge.color} inline-block rounded px-2 py-0.5 text-[11px] font-semibold text-white`}>
                                {badge.label}
                              </span>
                            </div>
                            <p
                              className="text-sm text-slate-900 dark:text-slate-50 font-medium mb-1.5 leading-snug break-words"
                              dangerouslySetInnerHTML={{
                                __html: notificationText
                                  .replace(
                                    /(\d[\d,]*)/g,
                                    '<span style="font-weight: 700; letter-spacing: -0.3px; white-space: nowrap;">$1</span>'
                                  )
                                  .replace(
                                    /\{\{OWNER:([^}]+)\}\}/g,
                                    '<span style="font-weight: 700; color: #059669;">$1</span>'
                                  )
                              }}
                            />
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                              {data.collector_name && (
                                <>
                                  <span className="font-medium">{data.collector_name}</span>
                                  <span>•</span>
                                </>
                              )}
                              <span>
                                {formatDistanceToNow(new Date(notification.created_at), {
                                  addSuffix: true,
                                  locale: ar,
                                })}
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
      </AnimatePresence>
    </div>
  );
}

