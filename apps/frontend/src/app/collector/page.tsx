'use client';

import { useState, useMemo, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { collectorApi } from '@/lib/api';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { CollectorDashboardResponse, UnitWithRenter, PaymentReceipt } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FullPageLoading } from '@/components/ui/UnifiedLoadingSystem';
import { DollarSign, TrendingUp, TrendingDown, Package, Search, Filter, Calendar, LogOut, Receipt, Upload, AlertCircle, ChevronDown, ChevronUp, Phone, X, Home, User, Building2, ArrowRight, FileText } from 'lucide-react';
import { toast } from 'sonner';
import CollectionModal from '@/components/collector/CollectionModal';
import { useAuth } from '@/hooks/useAuth';
import ReceiptsModal from '@/components/collector/ReceiptsModal';
import ExpenseUploadModal from '@/components/collector/ExpenseUploadModal';
import ExpenseList from '@/components/collector/ExpenseList';
import ReceiptPrint from '@/components/collector/ReceiptPrint';
import { useSocket } from '@/hooks/useSocket';
import NotificationPanel from '@/components/fcm/NotificationPanel';
import TenantsPortalTab from '@/components/collector/TenantsPortalTab';
import CollectorBillsTab from '@/components/collector/CollectorBillsTab';

const formatCurrency = (amount: number | undefined): string => {
  if (amount === undefined || amount === null) return '0';
  return amount.toLocaleString('en-US', { 
    minimumFractionDigits: 0,
    maximumFractionDigits: 0 
  });
};

// Profile Picture Avatar Component with Fallback
const ProfileAvatar = ({ renter, size = 48 }: { renter?: { name?: string; profile_picture?: string; profile_picture_mime_type?: string } | null; size?: number }) => {
  const getInitials = (name?: string) => {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const getColorFromName = (name?: string) => {
    if (!name) return 'bg-gray-600';
    const colors = [
      'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500',
      'bg-red-500', 'bg-yellow-500', 'bg-indigo-500', 'bg-teal-500'
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  if (renter?.profile_picture) {
    const imageSrc = renter.profile_picture.startsWith('data:') 
      ? renter.profile_picture 
      : `data:${renter.profile_picture_mime_type || 'image/jpeg'};base64,${renter.profile_picture}`;
    
    return (
      <img
        src={imageSrc}
        alt={renter.name || 'Tenant'}
        className={`rounded-full object-cover flex-shrink-0`}
        style={{ width: size, height: size }}
        onError={(e) => {
          // Fallback to initials on error
          const target = e.target as HTMLImageElement;
          target.style.display = 'none';
          const parent = target.parentElement;
          if (parent) {
            const fallback = document.createElement('div');
            fallback.className = `rounded-full ${getColorFromName(renter.name)} flex items-center justify-center text-white font-semibold flex-shrink-0`;
            fallback.style.width = `${size}px`;
            fallback.style.height = `${size}px`;
            fallback.textContent = getInitials(renter.name);
            parent.appendChild(fallback);
          }
        }}
      />
    );
  }

  return (
    <div
      className={`rounded-full ${getColorFromName(renter?.name)} flex items-center justify-center text-white font-semibold flex-shrink-0`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {getInitials(renter?.name)}
    </div>
  );
};

const getStatusBadge = (status: 'paid' | 'paid_advance' | 'partial' | 'unpaid' | null | undefined, advanceInfo?: any, isPromotional?: boolean) => {
  switch (status) {
    case 'paid':
      if (isPromotional) {
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30">✓ مدفوع (ترويجي)</span>;
      }
      return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-500/20 text-green-400 border border-green-500/30">✓ مدفوع</span>;
    case 'paid_advance':
      return (
        <div className="flex flex-col items-center gap-1">
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
            ✓ مدفوع مسبقاً
          </span>
          {advanceInfo?.advance_period_months && (
            <span className="text-xs text-blue-300">
              لـ {advanceInfo.advance_period_months} {advanceInfo.advance_period_months === 1 ? 'شهر' : 'أشهر'}
            </span>
          )}
        </div>
      );
    case 'partial':
      return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">⚠ جزئي</span>;
    case 'unpaid':
      return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-red-500/20 text-red-400 border border-red-500/30">✗ غير مدفوع</span>;
    default:
      return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-500/20 text-gray-400 border border-gray-500/30">- لا يوجد</span>;
  }
};

function CollectorCollectionPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { logout, user } = useAuth();
  const { socket, isConnected, on } = useSocket();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'partial' | 'unpaid'>('all');
  const [buildingFilter, setBuildingFilter] = useState<string>('all');
  const [selectedUnit, setSelectedUnit] = useState<UnitWithRenter | null>(null);
  const [selectedLeaseForReceipts, setSelectedLeaseForReceipts] = useState<{ leaseId: string; unitNumber: string; renterName?: string; buildingName?: string; rentAmount?: number } | null>(null);
  const [selectedReceipt, setSelectedReceipt] = useState<{ receipt: PaymentReceipt; unit: UnitWithRenter } | null>(null);
  const [showExpenseUpload, setShowExpenseUpload] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'payments' | 'expenses' | 'tenants-portal' | 'bills'>('dashboard');

  // Sync tab from URL (?tab=expenses)
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'expenses' || tab === 'payments' || tab === 'dashboard' || tab === 'tenants-portal' || tab === 'bills') {
      setActiveTab(tab);
    }
  }, [searchParams]);

  // Update URL when tab changes (keeps /collector?tab=expenses in sync)
  const switchTab = useCallback((tab: 'dashboard' | 'payments' | 'expenses' | 'tenants-portal' | 'bills') => {
    setActiveTab(tab);
    const url = tab === 'dashboard' ? '/collector' : `/collector?tab=${tab}`;
    router.replace(url, { scroll: false });
  }, [router]);
  const [swipeState, setSwipeState] = useState<{ [key: string]: { startX: number; currentX: number } }>({});
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);

  const { data: dashboardData, isLoading, error } = useQuery<CollectorDashboardResponse>({
    queryKey: ['collector-dashboard', selectedMonth, selectedYear],
    queryFn: () => collectorApi.getMyDashboard(selectedMonth, selectedYear),
    refetchOnWindowFocus: true,
  });

  // Set up socket listeners for real-time updates
  useEffect(() => {
    if (!socket || !isConnected) return;

    // Payment recorded event
    const unsubscribePayment = on('payment_recorded', (data: any) => {
      console.log('Payment recorded:', data);
      // Invalidate collector dashboard queries
      queryClient.invalidateQueries({ queryKey: ['collector-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['collector-receipts'] });
      queryClient.invalidateQueries({ queryKey: ['collector-building-stats'] });
      queryClient.invalidateQueries({ queryKey: ['collector-activities'] });
    });

    // Expense created event
    const unsubscribeExpenseCreated = on('expense_created', (data: any) => {
      console.log('Expense created:', data);
      // Invalidate expense-related queries
      queryClient.invalidateQueries({ queryKey: ['collector-expenses'] });
      queryClient.invalidateQueries({ queryKey: ['collector-building-stats'] });
      queryClient.invalidateQueries({ queryKey: ['collector-activities'] });
    });

    // Expense approved event
    const unsubscribeExpenseApproved = on('expense_approved', (data: any) => {
      console.log('Expense approved:', data);
      // Invalidate expense-related queries
      queryClient.invalidateQueries({ queryKey: ['collector-expenses'] });
      queryClient.invalidateQueries({ queryKey: ['collector-building-stats'] });
      queryClient.invalidateQueries({ queryKey: ['collector-activities'] });
    });

    // Expense rejected event
    const unsubscribeExpenseRejected = on('expense_rejected', (data: any) => {
      console.log('Expense rejected:', data);
      // Invalidate expense-related queries
      queryClient.invalidateQueries({ queryKey: ['collector-expenses'] });
      queryClient.invalidateQueries({ queryKey: ['collector-activities'] });
    });

    // Lease created event - invalidate dashboard to show new tenant
    const unsubscribeLeaseCreated = on('lease_created', (data: any) => {
      console.log('Lease created:', data);
      // Check if this lease is for a building managed by this collector
      // The event includes collector_ids array, but we'll invalidate for all collectors
      // since we don't have the current collector ID in this component context
      // The query will filter appropriately on the backend
      queryClient.invalidateQueries({ queryKey: ['collector-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['collector-building-stats'] });
    });

    return () => {
      unsubscribePayment();
      unsubscribeExpenseCreated();
      unsubscribeExpenseApproved();
      unsubscribeExpenseRejected();
      unsubscribeLeaseCreated();
    };
  }, [socket, isConnected, on, queryClient, user]);

  // Get unique buildings for filter
  const buildings = useMemo(() => {
    if (!dashboardData?.units) return [];
    const uniqueBuildings = new Set<string>();
    dashboardData.units.forEach(unit => {
      if (unit.building_name_ar) {
        uniqueBuildings.add(unit.building_name_ar);
      }
    });
    return Array.from(uniqueBuildings).sort();
  }, [dashboardData]);

  // Group units by building for building cards
  const buildingsWithStats = useMemo(() => {
    if (!dashboardData?.units) return [];
    
    const buildingMap = new Map<string, {
      building_id: string;
      building_name_ar: string;
      units: UnitWithRenter[];
      totalUnits: number;
      paidCount: number;
      unpaidCount: number;
      partialCount: number;
      paidAdvanceCount: number;
      totalExpected: number;
      totalCollected: number;
      collectionRate: number;
    }>();

    dashboardData.units.forEach(unit => {
      // Only include units with renters
      if (!unit.renter || !unit.lease) return;

      const buildingId = unit.building_id || unit.building_name_ar || 'unknown';
      const buildingName = unit.building_name_ar || 'غير محدد';

      if (!buildingMap.has(buildingId)) {
        buildingMap.set(buildingId, {
          building_id: buildingId,
          building_name_ar: buildingName,
          units: [],
          totalUnits: 0,
          paidCount: 0,
          unpaidCount: 0,
          partialCount: 0,
          paidAdvanceCount: 0,
          totalExpected: 0,
          totalCollected: 0,
          collectionRate: 0,
        });
      }

      const building = buildingMap.get(buildingId)!;
      building.units.push(unit);
      building.totalUnits++;

      // Count payment statuses
      if (unit.payment_status === 'paid') {
        building.paidCount++;
      } else if (unit.payment_status === 'unpaid') {
        building.unpaidCount++;
      } else if (unit.payment_status === 'partial') {
        building.partialCount++;
      } else if (unit.payment_status === 'paid_advance') {
        building.paidAdvanceCount++;
      }

      // Calculate expected and collected amounts (including services_fee)
      const servicesFee = unit.lease.services_fee || 0;
      const totalAmount = (unit.lease.rent_amount || 0) + servicesFee;
      building.totalExpected += totalAmount;
      if (unit.payment_status === 'paid' || unit.payment_status === 'paid_advance') {
        building.totalCollected += totalAmount;
      } else if (unit.payment_status === 'partial' && unit.payment_details) {
        building.totalCollected += unit.payment_details.paid_amount || 0;
      }
    });

    // Calculate collection rate for each building
    buildingMap.forEach(building => {
      building.collectionRate = building.totalExpected > 0
        ? (building.totalCollected / building.totalExpected) * 100
        : 0;
    });

    return Array.from(buildingMap.values()).sort((a, b) => 
      a.building_name_ar.localeCompare(b.building_name_ar)
    );
  }, [dashboardData]);

  // Get units for selected building
  const selectedBuildingUnits = useMemo(() => {
    if (!selectedBuildingId || !dashboardData?.units) return [];
    return dashboardData.units.filter(unit => 
      (unit.building_id === selectedBuildingId || unit.building_name_ar === selectedBuildingId) &&
      unit.renter &&
      unit.lease
    );
  }, [selectedBuildingId, dashboardData]);

  // Filter units - only show units with renters (tenants)
  const filteredUnits = useMemo(() => {
    if (!dashboardData?.units) return [];
    const filtered = dashboardData.units.filter(unit => {
      // Only show units with renters (tenants)
      if (!unit.renter || !unit.lease) {
        return false;
      }

      // Search filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = 
          unit.renter?.name?.toLowerCase().includes(searchLower) ||
          unit.renter?.phone?.includes(searchTerm) ||
          unit.unit_number?.toLowerCase().includes(searchLower) ||
          unit.building_name_ar?.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }

      // Status filter
      if (statusFilter !== 'all' && unit.payment_status !== statusFilter) {
        // Also filter paid_advance when filtering for 'paid'
        if (statusFilter === 'paid' && unit.payment_status === 'paid_advance') {
          // Include paid_advance when filtering for paid
        } else {
          return false;
        }
      }

      // Building filter
      if (buildingFilter !== 'all' && unit.building_name_ar !== buildingFilter) {
        return false;
      }

      return true;
    });
    
    // Deduplicate by unit.id to prevent duplicate keys
    const seen = new Set<string>();
    return filtered.filter(unit => {
      if (seen.has(unit.id)) {
        return false;
      }
      seen.add(unit.id);
      return true;
    });
  }, [dashboardData, searchTerm, statusFilter, buildingFilter]);

  const handleCollectionSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['collector-dashboard'] });
    queryClient.refetchQueries({ queryKey: ['collector-dashboard', selectedMonth, selectedYear] });
    setSelectedUnit(null);
    toast.success('تم تسجيل التحصيل بنجاح');
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('تم تسجيل الخروج بنجاح');
    } catch (error) {
      toast.error('فشل تسجيل الخروج');
    }
  };

  // Get unpaid units count for FAB - Must be before early returns
  const unpaidUnitsCount = useMemo(() => {
    return filteredUnits.filter(u => u.payment_status === 'unpaid' || u.payment_status === 'partial').length;
  }, [filteredUnits]);

  // Get first unpaid unit for quick collection - Must be before early returns
  const firstUnpaidUnit = useMemo(() => {
    return filteredUnits.find(u => (u.payment_status === 'unpaid' || u.payment_status === 'partial') && u.lease && u.renter) || null;
  }, [filteredUnits]);

  if (isLoading) {
    return (
      <ProtectedRoute allowedRoles={['collector']}>
        <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8 min-h-screen">
          <FullPageLoading text="جاري تحميل لوحة التحكم..." />
        </div>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute allowedRoles={['collector']}>
        <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8 min-h-screen">
          <Card className="max-w-4xl mx-auto bg-red-50 border-red-200">
            <CardContent className="pt-6">
              <div className="text-center text-red-800">
                <p className="text-lg font-semibold">حدث خطأ في تحميل البيانات</p>
                <p className="text-sm mt-2">يرجى المحاولة مرة أخرى</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </ProtectedRoute>
    );
  }

  const stats = dashboardData?.stats || {
    total_expected_collection: 0,
    total_collected_amount: 0,
    remaining_amount: 0,
    collection_count: 0,
  };

  // Swipe gesture handlers
  const handleTouchStart = (e: React.TouchEvent, unitId: string) => {
    const touch = e.touches[0];
    setSwipeState(prev => ({
      ...prev,
      [unitId]: { startX: touch.clientX, currentX: touch.clientX }
    }));
  };

  const handleTouchMove = (e: React.TouchEvent, unitId: string) => {
    const touch = e.touches[0];
    setSwipeState(prev => ({
      ...prev,
      [unitId]: { ...prev[unitId], currentX: touch.clientX }
    }));
  };

  const handleTouchEnd = (unit: UnitWithRenter, unitId: string) => {
    const swipe = swipeState[unitId];
    if (!swipe) return;

    const deltaX = swipe.currentX - swipe.startX;
    const threshold = 50;

    if (Math.abs(deltaX) > threshold) {
      if (deltaX > 0) {
        // Swipe right - Collect
        if (unit.lease && unit.renter && unit.payment_status !== 'paid' && unit.payment_status !== 'paid_advance') {
          setSelectedUnit(unit);
        }
      } else {
        // Swipe left - Receipts
        if (unit.lease) {
          setSelectedLeaseForReceipts({
            leaseId: unit.lease.id,
            unitNumber: unit.unit_number,
            renterName: unit.renter?.name,
            buildingName: unit.building_name_ar,
            rentAmount: unit.lease.rent_amount
          });
        }
      }
    }

    // Reset swipe state
    setSwipeState(prev => {
      const newState = { ...prev };
      delete newState[unitId];
      return newState;
    });
  };

  return (
    <ProtectedRoute allowedRoles={['collector']}>
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 min-h-screen ios-safe-area flex flex-col pb-20 md:pb-24">
        {/* Top Header - Compact */}
        <div className="sticky top-0 z-40 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700/50 ios-safe-area">
          <div className="px-3 py-3">
            <div className="flex items-center justify-between gap-2">
              <h1 className="text-lg font-bold text-white">المحصل</h1>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    className="text-xs bg-gray-800 text-white border border-gray-600 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary touch-action-manipulation min-h-[44px]"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                      <option key={month} value={month}>{month}</option>
                    ))}
                  </select>
                  <span className="text-gray-400 text-xs">/</span>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="text-xs bg-gray-800 text-white border border-gray-600 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary touch-action-manipulation min-h-[44px]"
                  >
                    {Array.from({ length: 10 }, (_, i) => now.getFullYear() - 5 + i).map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
                <NotificationPanel user={user} />
                <Button
                  onClick={handleLogout}
                  variant="ghost"
                  size="sm"
                  className="h-10 w-10 p-0 text-gray-400 hover:text-white hover:bg-gray-700/50 touch-target"
                  title="تسجيل الخروج"
                >
                  <LogOut className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto mobile-scroll">
          {activeTab === 'dashboard' && (
            <>
              {!selectedBuildingId ? (
                // Building Cards View
                <div className="p-4 space-y-4">
                  {/* Stats Cards */}
                  <div className="grid grid-cols-2 gap-3">
                    <Card className="bg-gray-800/60 border-gray-700/50">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-gray-400 mb-1">المحصل</p>
                            <p className="text-lg font-bold text-green-400">{formatCurrency(stats.total_collected_amount)}</p>
                            <p className="text-xs text-gray-500 mt-1">د.ع</p>
                          </div>
                          <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-green-400" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="bg-gray-800/60 border-gray-700/50">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-gray-400 mb-1">المتوقع</p>
                            <p className="text-lg font-bold text-white">{formatCurrency(stats.total_expected_collection)}</p>
                            <p className="text-xs text-gray-500 mt-1">د.ع</p>
                          </div>
                          <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-blue-400" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="bg-gray-800/60 border-gray-700/50">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-gray-400 mb-1">المتبقي</p>
                            <p className="text-lg font-bold text-yellow-400">{formatCurrency(stats.remaining_amount)}</p>
                            <p className="text-xs text-gray-500 mt-1">د.ع</p>
                          </div>
                          <div className="w-12 h-12 rounded-full bg-yellow-500/20 flex items-center justify-center">
                            <TrendingDown className="w-6 h-6 text-yellow-400" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="bg-gray-800/60 border-gray-700/50">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-gray-400 mb-1">العدد</p>
                            <p className="text-lg font-bold text-white">{formatCurrency(stats.collection_count)}</p>
                            <p className="text-xs text-gray-500 mt-1">تحصيل</p>
                          </div>
                          <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                            <Package className="w-6 h-6 text-purple-400" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Quick Actions */}
                  <div className="space-y-2">
                    <Button
                      onClick={() => {
                        switchTab('payments');
                        setSelectedBuildingId(null);
                      }}
                      className="w-full bg-primary hover:bg-primary/90 text-white h-12 text-base font-semibold touch-target"
                    >
                      <DollarSign className="w-5 h-5 ml-2" />
                      عرض قائمة المدفوعات
                    </Button>
                    <Button
                      onClick={() => {
                        switchTab('expenses');
                        setSelectedBuildingId(null);
                      }}
                      variant="outline"
                      className="w-full border-gray-600 text-white hover:bg-gray-700/50 h-12 text-base font-semibold touch-target"
                    >
                      <Receipt className="w-5 h-5 ml-2" />
                      عرض المصروفات
                    </Button>
                    <Button
                      onClick={() => {
                        switchTab('bills');
                        setSelectedBuildingId(null);
                      }}
                      variant="outline"
                      className="w-full border-gray-600 text-white hover:bg-gray-700/50 h-12 text-base font-semibold touch-target"
                    >
                      <FileText className="w-5 h-5 ml-2" />
                      فواتير الخدمات
                    </Button>
                  </div>

                  {/* Building Cards */}
                  <div className="space-y-3">
                    <h2 className="text-lg font-bold text-white">المباني المخصصة</h2>
                    {buildingsWithStats.length === 0 ? (
                      <Card className="bg-gray-800/60 border-gray-700/50">
                        <CardContent className="p-8 text-center">
                          <Building2 className="w-16 h-16 mx-auto mb-4 text-gray-500" />
                          <p className="text-base font-medium text-white">لا توجد مباني</p>
                          <p className="text-sm text-gray-400 mt-2">لا توجد مباني مخصصة لك</p>
                        </CardContent>
                      </Card>
                    ) : (
                      buildingsWithStats.map((building) => (
                        <Card
                          key={building.building_id}
                          onClick={() => setSelectedBuildingId(building.building_id)}
                          className="bg-gray-800/60 border-gray-700/50 hover:bg-gray-800/80 cursor-pointer transition-all touch-target active:scale-[0.98]"
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3 mb-3">
                              <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                <Building2 className="w-6 h-6 text-primary" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="text-base font-bold text-white mb-1">{building.building_name_ar}</h3>
                                <p className="text-sm text-gray-400">{building.totalUnits} وحدة</p>
                              </div>
                              <ArrowRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                            </div>

                            <div className="grid grid-cols-2 gap-2 mt-3">
                              <div className="bg-green-500/10 rounded-lg p-2">
                                <p className="text-xs text-gray-400 mb-1">مدفوع</p>
                                <p className="text-sm font-bold text-green-400">{building.paidCount + building.paidAdvanceCount}</p>
                              </div>
                              <div className="bg-red-500/10 rounded-lg p-2">
                                <p className="text-xs text-gray-400 mb-1">غير مدفوع</p>
                                <p className="text-sm font-bold text-red-400">{building.unpaidCount}</p>
                              </div>
                              <div className="bg-yellow-500/10 rounded-lg p-2">
                                <p className="text-xs text-gray-400 mb-1">جزئي</p>
                                <p className="text-sm font-bold text-yellow-400">{building.partialCount}</p>
                              </div>
                              <div className="bg-blue-500/10 rounded-lg p-2">
                                <p className="text-xs text-gray-400 mb-1">نسبة التحصيل</p>
                                <p className={`text-sm font-bold ${
                                  building.collectionRate >= 100
                                    ? 'text-green-400'
                                    : building.collectionRate >= 80
                                    ? 'text-yellow-400'
                                    : 'text-red-400'
                                }`}>
                                  {building.collectionRate.toFixed(1)}%
                                </p>
                              </div>
                            </div>

                            <div className="mt-3 pt-3 border-t border-gray-700/50">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-gray-400">المحصّل</span>
                                <span className="font-semibold text-green-400">{formatCurrency(building.totalCollected)} د.ع</span>
                              </div>
                              <div className="flex items-center justify-between text-xs mt-1">
                                <span className="text-gray-400">المتوقع</span>
                                <span className="font-semibold text-white">{formatCurrency(building.totalExpected)} د.ع</span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                // Building Detail View - Show Tenants
                <div className="pb-4">
                  {/* Header with Back Button */}
                  <div className="sticky top-0 z-30 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700/50 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setSelectedBuildingId(null)}
                        className="h-10 w-10 flex items-center justify-center text-gray-300 hover:text-white hover:bg-gray-700/60 rounded-xl touch-target transition-all duration-300"
                      >
                        <ArrowRight className="w-5 h-5" />
                      </button>
                      <div className="flex-1">
                        <h2 className="text-lg font-bold text-white">
                          {buildingsWithStats.find(b => b.building_id === selectedBuildingId)?.building_name_ar || 'المبنى'}
                        </h2>
                        <p className="text-xs text-gray-400 mt-1">
                          {selectedBuildingUnits.length} مستأجر
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Tenant List */}
                  <div className="px-3 pt-4 space-y-2">
                    {selectedBuildingUnits.length === 0 ? (
                      <div className="text-center text-gray-400 py-12">
                        <User className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                        <p className="text-base font-medium">لا توجد وحدات</p>
                        <p className="text-sm text-gray-500 mt-2">لا توجد وحدات مستأجرة في هذا المبنى</p>
                      </div>
                    ) : (
                      selectedBuildingUnits.map((unit, index) => {
                        const unitId = `${unit.id}-${unit.lease?.id || 'no-lease'}-${index}`;
                        const swipe = swipeState[unitId];
                        const swipeOffset = swipe ? swipe.currentX - swipe.startX : 0;
                        const maxSwipe = 80;
                        const clampedOffset = Math.max(-maxSwipe, Math.min(maxSwipe, swipeOffset));

                        return (
                          <div
                            key={unitId}
                            onTouchStart={(e) => handleTouchStart(e, unitId)}
                            onTouchMove={(e) => handleTouchMove(e, unitId)}
                            onTouchEnd={() => handleTouchEnd(unit, unitId)}
                            className="bg-gray-800/60 border border-gray-700/50 rounded-xl p-4 card-press ios-smooth hover:bg-gray-800/80 transition-all relative overflow-hidden touch-target"
                            style={{
                              transform: swipeOffset !== 0 ? `translateX(${clampedOffset}px)` : undefined,
                              transition: swipeOffset === 0 ? 'transform 0.2s ease-out' : 'none'
                            }}
                          >
                            {/* Swipe indicator */}
                            {swipeOffset > 30 && unit.lease && unit.renter && unit.payment_status !== 'paid' && unit.payment_status !== 'paid_advance' && (
                              <div className="absolute right-0 top-0 bottom-0 w-20 bg-green-500/20 flex items-center justify-center text-green-400">
                                <DollarSign className="w-6 h-6" />
                              </div>
                            )}
                            {swipeOffset < -30 && unit.lease && (
                              <div className="absolute left-0 top-0 bottom-0 w-20 bg-blue-500/20 flex items-center justify-center text-blue-400">
                                <Receipt className="w-6 h-6" />
                              </div>
                            )}

                            <div className="flex items-start gap-3">
                              {/* Profile Picture */}
                              <ProfileAvatar renter={unit.renter} size={56} />

                              {/* Tenant Info */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2 mb-2">
                                  <div className="flex-1 min-w-0">
                                    <h3 className="text-base font-bold text-white mb-1 truncate">
                                      {unit.renter?.name || 'لا يوجد مستأجر'}
                                    </h3>
                                    <div className="flex items-center gap-2 flex-wrap">
                                      {unit.floor_number !== undefined && (
                                        <>
                                          <span className="text-sm text-gray-300">طابق {unit.floor_number}</span>
                                          <span className="text-gray-500">-</span>
                                        </>
                                      )}
                                      <span className="text-sm text-gray-300 font-medium">{unit.unit_number}</span>
                                    </div>
                                  </div>
                                  {getStatusBadge(
                                    unit.payment_status, 
                                    unit.advance_payment_info,
                                    !!(unit.lease?.payment_type === 'promotional' && 
                                    unit.lease?.promotional_period_months && 
                                    unit.lease?.lease_start_date && 
                                    (() => {
                                      const now = new Date();
                                      const currentMonth = now.getMonth() + 1;
                                      const currentYear = now.getFullYear();
                                      const leaseStartDate = new Date(unit.lease.lease_start_date);
                                      const leaseStartMonth = leaseStartDate.getMonth() + 1;
                                      const leaseStartYear = leaseStartDate.getFullYear();
                                      const monthsFromStart = (currentYear - leaseStartYear) * 12 + (currentMonth - leaseStartMonth);
                                      return monthsFromStart >= 0 && monthsFromStart < unit.lease.promotional_period_months;
                                    })())
                                  )}
                                </div>

                                {/* Amount and Details */}
                                {unit.lease && (
                                  <div className="flex items-center justify-between mt-3">
                                    <div>
                                      <div>
                                        <p className="text-lg font-bold text-white">
                                          {formatCurrency(unit.lease.rent_amount)} <span className="text-sm text-gray-400 font-normal">د.ع</span>
                                        </p>
                                        {unit.lease.services_fee && unit.lease.services_fee > 0 && (
                                          <p className="text-sm text-gray-300">
                                            + رسوم الخدمات: {formatCurrency(unit.lease.services_fee)} د.ع
                                          </p>
                                        )}
                                        {(unit.lease.services_fee && unit.lease.services_fee > 0) && (
                                          <p className="text-base font-semibold text-primary mt-0.5">
                                            الإجمالي: {formatCurrency((unit.lease.rent_amount || 0) + (unit.lease.services_fee || 0))} د.ع
                                          </p>
                                        )}
                                      </div>
                                      {unit.payment_status === 'partial' && unit.payment_details && (() => {
                                        // Always calculate total from rent + service_fee (not from payment_details.total_amount which might be wrong)
                                        const rentAmount = unit.lease?.rent_amount || 0;
                                        const servicesFee = unit.lease?.services_fee || 0;
                                        const totalAmount = rentAmount + servicesFee;
                                        const paidAmount = unit.payment_details.paid_amount || 0;
                                        // Calculate remaining balance: total (rent + service_fee) - paid
                                        const remainingBalance = Math.max(0, totalAmount - paidAmount);
                                        
                                        return (
                                          <div className="mt-1 space-y-0.5 text-xs">
                                            <p className="text-yellow-400">
                                              مدفوع: {formatCurrency(paidAmount)} د.ع
                                            </p>
                                            <p className="text-red-400">
                                              المتبقي: {formatCurrency(remainingBalance)} د.ع
                                            </p>
                                          </div>
                                        );
                                      })()}
                                      {unit.renter?.phone && (
                                        <a href={`tel:${unit.renter.phone}`} className="text-sm text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1 mt-1 transition-colors">
                                          <Phone className="w-4 h-4" />
                                          {unit.renter.phone}
                                        </a>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {unit.lease && (
                                        <Button
                                          onClick={() => {
                                            if (unit.lease) {
                                              setSelectedLeaseForReceipts({
                                                leaseId: unit.lease.id,
                                                unitNumber: unit.unit_number,
                                                renterName: unit.renter?.name,
                                                buildingName: unit.building_name_ar,
                                                rentAmount: unit.lease.rent_amount
                                              });
                                            }
                                          }}
                                          variant="ghost"
                                          size="sm"
                                          className="h-10 w-10 p-0 text-gray-400 hover:text-primary hover:bg-primary/10 touch-target"
                                          title="الإيصالات"
                                        >
                                          <Receipt className="w-5 h-5" />
                                        </Button>
                                      )}
                                      {unit.lease && unit.renter && unit.payment_status !== 'paid' && unit.payment_status !== 'paid_advance' && (
                                        <Button
                                          onClick={() => setSelectedUnit(unit)}
                                          size="sm"
                                          className="h-10 px-4 bg-primary hover:bg-primary/90 text-white text-sm font-semibold touch-target"
                                        >
                                          تحصيل
                                        </Button>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'payments' && (
            <div className="pb-4">
              {/* Search and Filters */}
              <div className="sticky top-0 z-30 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700/50 px-3 py-3 space-y-3">
                {/* Search Bar */}
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="بحث بالاسم، رقم الهاتف، أو رقم الوحدة..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pr-10 h-12 text-sm bg-gray-800 text-white border-gray-600 focus:border-primary touch-target"
                  />
                </div>

                {/* Filter Chips */}
                <div className="w-full overflow-x-auto pb-1 -mx-3 px-3 scrollbar-hide">
                  <div className="flex items-center gap-2 min-w-max">
                    <button
                      onClick={() => setStatusFilter('all')}
                      className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors touch-target min-h-[44px] flex-shrink-0 ${
                        statusFilter === 'all'
                          ? 'bg-primary text-white'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      الكل ({filteredUnits.length})
                    </button>
                    <button
                      onClick={() => setStatusFilter('unpaid')}
                      className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors touch-target min-h-[44px] flex-shrink-0 ${
                        statusFilter === 'unpaid'
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      غير مدفوع
                    </button>
                    <button
                      onClick={() => setStatusFilter('partial')}
                      className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors touch-target min-h-[44px] flex-shrink-0 ${
                        statusFilter === 'partial'
                          ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      جزئي
                    </button>
                    <button
                      onClick={() => setStatusFilter('paid')}
                      className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors touch-target min-h-[44px] flex-shrink-0 ${
                        statusFilter === 'paid'
                          ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      مدفوع
                    </button>
                    {buildings.length > 0 && (
                      <select
                        value={buildingFilter}
                        onChange={(e) => setBuildingFilter(e.target.value)}
                        className="px-4 py-2 rounded-full text-sm bg-gray-800 text-gray-300 border border-gray-600 focus:outline-none focus:ring-1 focus:ring-primary touch-action-manipulation min-h-[44px] flex-shrink-0 appearance-none"
                      >
                        <option value="all">جميع المباني</option>
                        {buildings.map(building => (
                          <option key={building} value={building}>{building}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              </div>

              {/* Tenant List */}
              <div className="px-3 pt-4 space-y-2">
                {filteredUnits.length === 0 ? (
                  <div className="text-center text-gray-400 py-12">
                    <Package className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                    <p className="text-base font-medium">لا توجد وحدات</p>
                    <p className="text-sm text-gray-500 mt-2">جرب تغيير الفلتر أو البحث</p>
                  </div>
                ) : (
                  filteredUnits.map((unit, index) => {
                    const unitId = `${unit.id}-${unit.lease?.id || 'no-lease'}-${index}`;
                    const swipe = swipeState[unitId];
                    const swipeOffset = swipe ? swipe.currentX - swipe.startX : 0;
                    const maxSwipe = 80;
                    const clampedOffset = Math.max(-maxSwipe, Math.min(maxSwipe, swipeOffset));

                    return (
                      <div
                        key={unitId}
                        onTouchStart={(e) => handleTouchStart(e, unitId)}
                        onTouchMove={(e) => handleTouchMove(e, unitId)}
                        onTouchEnd={() => handleTouchEnd(unit, unitId)}
                        className="bg-gray-800/60 border border-gray-700/50 rounded-xl p-4 card-press ios-smooth hover:bg-gray-800/80 transition-all relative overflow-hidden touch-target"
                        style={{
                          transform: swipeOffset !== 0 ? `translateX(${clampedOffset}px)` : undefined,
                          transition: swipeOffset === 0 ? 'transform 0.2s ease-out' : 'none'
                        }}
                      >
                        {/* Swipe indicator */}
                        {swipeOffset > 30 && unit.lease && unit.renter && unit.payment_status !== 'paid' && unit.payment_status !== 'paid_advance' && (
                          <div className="absolute right-0 top-0 bottom-0 w-20 bg-green-500/20 flex items-center justify-center text-green-400">
                            <DollarSign className="w-6 h-6" />
                          </div>
                        )}
                        {swipeOffset < -30 && unit.lease && (
                          <div className="absolute left-0 top-0 bottom-0 w-20 bg-blue-500/20 flex items-center justify-center text-blue-400">
                            <Receipt className="w-6 h-6" />
                          </div>
                        )}

                        <div className="flex items-start gap-3">
                          {/* Profile Picture */}
                          <ProfileAvatar renter={unit.renter} size={56} />

                          {/* Tenant Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div className="flex-1 min-w-0">
                                <h3 className="text-base font-bold text-white mb-1 truncate">
                                  {unit.renter?.name || 'لا يوجد مستأجر'}
                                </h3>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-sm text-gray-300">{unit.building_name_ar || 'غير محدد'}</span>
                                  <span className="text-gray-500">-</span>
                                  {unit.floor_number !== undefined && (
                                    <>
                                      <span className="text-sm text-gray-300">طابق {unit.floor_number}</span>
                                      <span className="text-gray-500">-</span>
                                    </>
                                  )}
                                  <span className="text-sm text-gray-300 font-medium">{unit.unit_number}</span>
                                </div>
                              </div>
                              {getStatusBadge(
                                unit.payment_status, 
                                unit.advance_payment_info,
                                !!(unit.lease?.payment_type === 'promotional' && 
                                unit.lease?.promotional_period_months && 
                                unit.lease?.lease_start_date && 
                                (() => {
                                  const now = new Date();
                                  const currentMonth = now.getMonth() + 1;
                                  const currentYear = now.getFullYear();
                                  const leaseStartDate = new Date(unit.lease.lease_start_date);
                                  const leaseStartMonth = leaseStartDate.getMonth() + 1;
                                  const leaseStartYear = leaseStartDate.getFullYear();
                                  const monthsFromStart = (currentYear - leaseStartYear) * 12 + (currentMonth - leaseStartMonth);
                                  return monthsFromStart >= 0 && monthsFromStart < unit.lease.promotional_period_months;
                                })())
                              )}
                            </div>

                            {/* Amount and Details */}
                            {unit.lease && (
                              <div className="flex items-center justify-between mt-3">
                                <div>
                                  <div>
                                    <p className="text-lg font-bold text-white">
                                      {formatCurrency(unit.lease.rent_amount)} <span className="text-sm text-gray-400 font-normal">د.ع</span>
                                    </p>
                                    {unit.lease.services_fee && unit.lease.services_fee > 0 && (
                                      <p className="text-sm text-gray-300">
                                        + رسوم الخدمات: {formatCurrency(unit.lease.services_fee)} د.ع
                                      </p>
                                    )}
                                    {(unit.lease.services_fee && unit.lease.services_fee > 0) && (
                                      <p className="text-base font-semibold text-primary mt-0.5">
                                        الإجمالي: {formatCurrency((unit.lease.rent_amount || 0) + (unit.lease.services_fee || 0))} د.ع
                                      </p>
                                    )}
                                  </div>
                                  {unit.payment_status === 'partial' && unit.payment_details && (() => {
                                    // Always calculate total from rent + service_fee (not from payment_details.total_amount which might be wrong)
                                    const rentAmount = unit.lease?.rent_amount || 0;
                                    const servicesFee = unit.lease?.services_fee || 0;
                                    const totalAmount = rentAmount + servicesFee;
                                    const paidAmount = unit.payment_details.paid_amount || 0;
                                    // Calculate remaining balance: total (rent + service_fee) - paid
                                    const remainingBalance = Math.max(0, totalAmount - paidAmount);
                                    
                                    return (
                                      <div className="mt-1 space-y-0.5 text-xs">
                                        <p className="text-yellow-400">
                                          مدفوع: {formatCurrency(paidAmount)} د.ع
                                        </p>
                                        <p className="text-red-400">
                                          المتبقي: {formatCurrency(remainingBalance)} د.ع
                                        </p>
                                      </div>
                                    );
                                  })()}
                                  {unit.renter?.phone && (
                                    <a href={`tel:${unit.renter.phone}`} className="text-sm text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1 mt-1 transition-colors">
                                      <Phone className="w-4 h-4" />
                                      {unit.renter.phone}
                                    </a>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  {unit.lease && (
                                    <Button
                                      onClick={() => {
                                        if (unit.lease) {
                                          setSelectedLeaseForReceipts({
                                            leaseId: unit.lease.id,
                                            unitNumber: unit.unit_number,
                                            renterName: unit.renter?.name,
                                            buildingName: unit.building_name_ar,
                                            rentAmount: unit.lease.rent_amount
                                          });
                                        }
                                      }}
                                      variant="ghost"
                                      size="sm"
                                      className="h-10 w-10 p-0 text-gray-400 hover:text-primary hover:bg-primary/10 touch-target"
                                      title="الإيصالات"
                                    >
                                      <Receipt className="w-5 h-5" />
                                    </Button>
                                  )}
                                  {unit.lease && unit.renter && unit.payment_status !== 'paid' && unit.payment_status !== 'paid_advance' && (
                                    <Button
                                      onClick={() => setSelectedUnit(unit)}
                                      size="sm"
                                      className="h-10 px-4 bg-primary hover:bg-primary/90 text-white text-sm font-semibold touch-target"
                                    >
                                      تحصيل
                                    </Button>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {activeTab === 'expenses' && (
            <div className="pb-4">
              <ExpenseList onUploadClick={() => setShowExpenseUpload(true)} />
            </div>
          )}

          {activeTab === 'tenants-portal' && (
            <div className="pb-4">
              <TenantsPortalTab />
            </div>
          )}

          {activeTab === 'bills' && (
            <div className="pb-4">
              <CollectorBillsTab collectorId={user?.id || ''} />
            </div>
          )}
        </div>

        {/* Bottom Navigation Bar - iOS Glassmorphism */}
        <div 
          className="fixed bottom-0 left-0 right-0 z-50 ios-safe-area"
          style={{
            paddingBottom: 'env(safe-area-inset-bottom)'
          }}
        >
          {/* iPhone-style glassmorphism container */}
          <div 
            className="mx-4 mb-4 rounded-3xl overflow-hidden"
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(40px) saturate(180%)',
              WebkitBackdropFilter: 'blur(40px) saturate(180%)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37), inset 0 1px 0 0 rgba(255, 255, 255, 0.2)',
            }}
          >
            <div className="flex items-center justify-around h-16 md:h-20 px-2">
              <button
                onClick={() => {
                  switchTab('dashboard');
                  setSelectedBuildingId(null);
                }}
                className={`relative flex flex-col items-center justify-center gap-1 flex-1 h-full transition-all duration-300 touch-target rounded-2xl mx-1 overflow-hidden ${
                  activeTab === 'dashboard'
                    ? 'text-blue-500'
                    : 'text-gray-300/70 hover:text-gray-200 active:scale-95'
                }`}
                style={{
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                {/* Water droplet watermark effect */}
                {activeTab === 'dashboard' && (
                  <div 
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: 'radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.15) 0%, rgba(59, 130, 246, 0.08) 30%, transparent 60%)',
                      borderRadius: '1rem',
                    }}
                  />
                )}
                <div 
                  className={`relative transition-all duration-300 ${
                    activeTab === 'dashboard' 
                      ? 'text-blue-500 scale-110' 
                      : 'text-gray-300/70'
                  }`}
                  style={{
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  <Home className="w-6 h-6 md:w-7 md:h-7" />
                  {activeTab === 'dashboard' && (
                    <div 
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: 'radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, transparent 70%)',
                        filter: 'blur(8px)',
                        transform: 'scale(1.5)',
                        zIndex: -1
                      }}
                    />
                  )}
                </div>
                <span 
                  className={`text-xs md:text-sm font-medium transition-all duration-300 relative z-10 ${
                    activeTab === 'dashboard' ? 'text-white font-semibold' : 'text-gray-300/70'
                  }`}
                  style={{
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  الرئيسية
                </span>
                {activeTab === 'dashboard' && (
                  <div 
                    className="absolute bottom-1 left-1/2 transform -translate-x-1/2 rounded-full"
                    style={{
                      width: '32px',
                      height: '4px',
                      background: 'linear-gradient(90deg, rgba(59, 130, 246, 0.8) 0%, rgba(59, 130, 246, 1) 50%, rgba(59, 130, 246, 0.8) 100%)',
                      boxShadow: '0 2px 8px rgba(59, 130, 246, 0.4)',
                    }}
                  />
                )}
              </button>
              <button
                onClick={() => {
                  switchTab('payments');
                  setSelectedBuildingId(null);
                }}
                className={`relative flex flex-col items-center justify-center gap-1 flex-1 h-full transition-all duration-300 touch-target rounded-2xl mx-1 overflow-hidden ${
                  activeTab === 'payments'
                    ? 'text-blue-500'
                    : 'text-gray-300/70 hover:text-gray-200 active:scale-95'
                }`}
                style={{
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                {/* Water droplet watermark effect */}
                {activeTab === 'payments' && (
                  <div 
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: 'radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.15) 0%, rgba(59, 130, 246, 0.08) 30%, transparent 60%)',
                      borderRadius: '1rem',
                    }}
                  />
                )}
                <div 
                  className={`relative transition-all duration-300 ${
                    activeTab === 'payments' 
                      ? 'text-blue-500 scale-110' 
                      : 'text-gray-300/70'
                  }`}
                  style={{
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  <DollarSign className="w-6 h-6 md:w-7 md:h-7" />
                  {activeTab === 'payments' && (
                    <div 
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: 'radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, transparent 70%)',
                        filter: 'blur(8px)',
                        transform: 'scale(1.5)',
                        zIndex: -1
                      }}
                    />
                  )}
                </div>
                <span 
                  className={`text-xs md:text-sm font-medium transition-all duration-300 relative z-10 ${
                    activeTab === 'payments' ? 'text-white font-semibold' : 'text-gray-300/70'
                  }`}
                  style={{
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  المدفوعات
                </span>
                {activeTab === 'payments' && (
                  <div 
                    className="absolute bottom-1 left-1/2 transform -translate-x-1/2 rounded-full"
                    style={{
                      width: '32px',
                      height: '4px',
                      background: 'linear-gradient(90deg, rgba(59, 130, 246, 0.8) 0%, rgba(59, 130, 246, 1) 50%, rgba(59, 130, 246, 0.8) 100%)',
                      boxShadow: '0 2px 8px rgba(59, 130, 246, 0.4)',
                    }}
                  />
                )}
              </button>
              <button
                onClick={() => {
                  switchTab('expenses');
                  setSelectedBuildingId(null);
                }}
                className={`relative flex flex-col items-center justify-center gap-1 flex-1 h-full transition-all duration-300 touch-target rounded-2xl mx-1 overflow-hidden ${
                  activeTab === 'expenses'
                    ? 'text-blue-500'
                    : 'text-gray-300/70 hover:text-gray-200 active:scale-95'
                }`}
                style={{
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                {/* Water droplet watermark effect */}
                {activeTab === 'expenses' && (
                  <div 
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: 'radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.15) 0%, rgba(59, 130, 246, 0.08) 30%, transparent 60%)',
                      borderRadius: '1rem',
                    }}
                  />
                )}
                <div 
                  className={`relative transition-all duration-300 ${
                    activeTab === 'expenses' 
                      ? 'text-blue-500 scale-110' 
                      : 'text-gray-300/70'
                  }`}
                  style={{
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  <Receipt className="w-6 h-6 md:w-7 md:h-7" />
                  {activeTab === 'expenses' && (
                    <div 
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: 'radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, transparent 70%)',
                        filter: 'blur(8px)',
                        transform: 'scale(1.5)',
                        zIndex: -1
                      }}
                    />
                  )}
                </div>
                <span 
                  className={`text-xs md:text-sm font-medium transition-all duration-300 relative z-10 ${
                    activeTab === 'expenses' ? 'text-white font-semibold' : 'text-gray-300/70'
                  }`}
                  style={{
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  المصروفات
                </span>
                {activeTab === 'expenses' && (
                  <div 
                    className="absolute bottom-1 left-1/2 transform -translate-x-1/2 rounded-full"
                    style={{
                      width: '32px',
                      height: '4px',
                      background: 'linear-gradient(90deg, rgba(59, 130, 246, 0.8) 0%, rgba(59, 130, 246, 1) 50%, rgba(59, 130, 246, 0.8) 100%)',
                      boxShadow: '0 2px 8px rgba(59, 130, 246, 0.4)',
                    }}
                  />
                )}
              </button>
              <button
                onClick={() => {
                  switchTab('bills');
                  setSelectedBuildingId(null);
                }}
                className={`relative flex flex-col items-center justify-center gap-1 flex-1 h-full transition-all duration-300 touch-target rounded-2xl mx-1 overflow-hidden ${
                  activeTab === 'bills'
                    ? 'text-blue-500'
                    : 'text-gray-300/70 hover:text-gray-200 active:scale-95'
                }`}
                style={{
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                {activeTab === 'bills' && (
                  <div 
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: 'radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.15) 0%, rgba(59, 130, 246, 0.08) 30%, transparent 60%)',
                      borderRadius: '1rem',
                    }}
                  />
                )}
                <div 
                  className={`relative transition-all duration-300 ${
                    activeTab === 'bills' 
                      ? 'text-blue-500 scale-110' 
                      : 'text-gray-300/70'
                  }`}
                  style={{
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  <FileText className="w-6 h-6 md:w-7 md:h-7" />
                  {activeTab === 'bills' && (
                    <div 
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: 'radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, transparent 70%)',
                        filter: 'blur(8px)',
                        transform: 'scale(1.5)',
                        zIndex: -1
                      }}
                    />
                  )}
                </div>
                <span 
                  className={`text-xs md:text-sm font-medium transition-all duration-300 relative z-10 ${
                    activeTab === 'bills' ? 'text-white font-semibold' : 'text-gray-300/70'
                  }`}
                  style={{
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  الفواتير
                </span>
                {activeTab === 'bills' && (
                  <div 
                    className="absolute bottom-1 left-1/2 transform -translate-x-1/2 rounded-full"
                    style={{
                      width: '32px',
                      height: '4px',
                      background: 'linear-gradient(90deg, rgba(59, 130, 246, 0.8) 0%, rgba(59, 130, 246, 1) 50%, rgba(59, 130, 246, 0.8) 100%)',
                      boxShadow: '0 2px 8px rgba(59, 130, 246, 0.4)',
                    }}
                  />
                )}
              </button>
              <button
                onClick={() => {
                  switchTab('tenants-portal');
                  setSelectedBuildingId(null);
                }}
                className={`relative flex flex-col items-center justify-center gap-1 flex-1 h-full transition-all duration-300 touch-target rounded-2xl mx-1 overflow-hidden ${
                  activeTab === 'tenants-portal'
                    ? 'text-blue-500'
                    : 'text-gray-300/70 hover:text-gray-200 active:scale-95'
                }`}
                style={{
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                {activeTab === 'tenants-portal' && (
                  <div 
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: 'radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.15) 0%, rgba(59, 130, 246, 0.08) 30%, transparent 60%)',
                      borderRadius: '1rem',
                    }}
                  />
                )}
                <div 
                  className={`relative transition-all duration-300 ${
                    activeTab === 'tenants-portal' 
                      ? 'text-blue-500 scale-110' 
                      : 'text-gray-300/70'
                  }`}
                  style={{
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  <User className="w-6 h-6 md:w-7 md:h-7" />
                  {activeTab === 'tenants-portal' && (
                    <div 
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: 'radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, transparent 70%)',
                        filter: 'blur(8px)',
                        transform: 'scale(1.5)',
                        zIndex: -1
                      }}
                    />
                  )}
                </div>
                <span 
                  className={`text-xs md:text-sm font-medium transition-all duration-300 relative z-10 ${
                    activeTab === 'tenants-portal' ? 'text-white font-semibold' : 'text-gray-300/70'
                  }`}
                  style={{
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  بوابة المستأجرين
                </span>
                {activeTab === 'tenants-portal' && (
                  <div 
                    className="absolute bottom-1 left-1/2 transform -translate-x-1/2 rounded-full"
                    style={{
                      width: '32px',
                      height: '4px',
                      background: 'linear-gradient(90deg, rgba(59, 130, 246, 0.8) 0%, rgba(59, 130, 246, 1) 50%, rgba(59, 130, 246, 0.8) 100%)',
                      boxShadow: '0 2px 8px rgba(59, 130, 246, 0.4)',
                    }}
                  />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Floating Action Button - Quick Collection */}
        {activeTab === 'payments' && firstUnpaidUnit && (
          <button
            onClick={() => setSelectedUnit(firstUnpaidUnit)}
            className="fixed bottom-24 md:bottom-28 right-4 bg-primary hover:bg-primary/90 text-white rounded-full px-4 py-3 shadow-lg flex items-center gap-2 z-40 touch-target"
          >
            <DollarSign className="w-5 h-5" />
            <span className="text-sm font-semibold">تحصيل سريع</span>
            {unpaidUnitsCount > 0 && (
              <span className="bg-white text-primary rounded-full px-2 py-0.5 text-xs font-bold">
                {unpaidUnitsCount}
              </span>
            )}
          </button>
        )}

        {/* Collection Modal */}
        {selectedUnit && (
          <CollectionModal
            unit={selectedUnit}
            month={selectedMonth}
            year={selectedYear}
            onClose={() => setSelectedUnit(null)}
            onSuccess={handleCollectionSuccess}
          />
        )}

        {/* Receipts Modal - Fetch receipts and show most recent */}
        {selectedLeaseForReceipts && !selectedReceipt && (
          <ReceiptsModal
            leaseId={selectedLeaseForReceipts.leaseId}
            unitNumber={selectedLeaseForReceipts.unitNumber}
            renterName={selectedLeaseForReceipts.renterName}
            buildingName={selectedLeaseForReceipts.buildingName}
            rentAmount={selectedLeaseForReceipts.rentAmount}
            onClose={() => setSelectedLeaseForReceipts(null)}
            onSelectReceipt={(receipt: PaymentReceipt) => {
              // Create unit object for ReceiptPrint
              const unitForReceipt: UnitWithRenter = {
                id: '',
                unit_number: selectedLeaseForReceipts.unitNumber,
                building_name_ar: selectedLeaseForReceipts.buildingName || '',
                floor_id: '',
                building_id: '',
                unit_type: 'apartment',
                unit_type_ar: 'شقة',
                created_at: '',
                updated_at: '',
                renter: selectedLeaseForReceipts.renterName ? { 
                  id: '', 
                  name: selectedLeaseForReceipts.renterName,
                  created_at: '',
                  updated_at: ''
                } as any : undefined,
                lease: selectedLeaseForReceipts.rentAmount ? { rent_amount: selectedLeaseForReceipts.rentAmount } as any : undefined,
              };
              setSelectedReceipt({ receipt, unit: unitForReceipt });
            }}
          />
        )}

        {/* Detailed Receipt Print Modal */}
        {selectedReceipt && (
          <ReceiptPrint
            receipt={selectedReceipt.receipt}
            unit={selectedReceipt.unit}
            amount={selectedReceipt.receipt.amount}
            paymentMethod={selectedReceipt.receipt.receipt_data?.payment_method_ar || selectedReceipt.receipt.receipt_data?.payment_method || 'نقدي'}
            onClose={() => {
              setSelectedReceipt(null);
              setSelectedLeaseForReceipts(null);
            }}
          />
        )}

        {/* Expense Upload Modal */}
        {showExpenseUpload && (
          <ExpenseUploadModal
            onClose={() => setShowExpenseUpload(false)}
            onSuccess={() => {
              queryClient.invalidateQueries({ queryKey: ['expenses'] });
            }}
          />
        )}
      </div>
    </ProtectedRoute>
  );
}

export default function CollectorPage() {
  return (
    <Suspense fallback={<FullPageLoading text="جاري التحميل..." />}>
      <CollectorCollectionPageContent />
    </Suspense>
  );
}
