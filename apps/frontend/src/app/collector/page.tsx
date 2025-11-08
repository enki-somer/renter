'use client';

import { useState, useMemo } from 'react';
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
import { DollarSign, TrendingUp, TrendingDown, Package, Search, Filter, Calendar, LogOut, Receipt, Upload, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import CollectionModal from '@/components/collector/CollectionModal';
import { useAuth } from '@/hooks/useAuth';
import ReceiptsModal from '@/components/collector/ReceiptsModal';
import ExpenseUploadModal from '@/components/collector/ExpenseUploadModal';
import ExpenseList from '@/components/collector/ExpenseList';
import ReceiptPrint from '@/components/collector/ReceiptPrint';

const formatCurrency = (amount: number | undefined): string => {
  if (amount === undefined || amount === null) return '0';
  return amount.toLocaleString('en-US', { 
    minimumFractionDigits: 0,
    maximumFractionDigits: 0 
  });
};

const getStatusBadge = (status: 'paid' | 'paid_advance' | 'partial' | 'unpaid' | null | undefined, advanceInfo?: any) => {
  switch (status) {
    case 'paid':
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

export default function CollectorCollectionPage() {
  const queryClient = useQueryClient();
  const { logout } = useAuth();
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

  const { data: dashboardData, isLoading, error } = useQuery<CollectorDashboardResponse>({
    queryKey: ['collector-dashboard', selectedMonth, selectedYear],
    queryFn: () => collectorApi.getMyDashboard(selectedMonth, selectedYear),
    refetchOnWindowFocus: true,
  });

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

  // Filter units
  const filteredUnits = useMemo(() => {
    if (!dashboardData?.units) return [];
    const filtered = dashboardData.units.filter(unit => {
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

  return (
    <ProtectedRoute allowedRoles={['collector']}>
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-4 md:p-8 min-h-screen">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <header className="text-center mb-8 relative">
            <div className="absolute top-0 left-0 flex gap-2">
              <Button
                onClick={() => setShowExpenseUpload(true)}
                variant="outline"
                className="bg-gray-800/60 hover:bg-gray-700/80 text-white border-gray-600"
              >
                <Upload className="w-4 h-4 ml-2" />
                رفع مصروف
              </Button>
              <Button
                onClick={handleLogout}
                variant="outline"
                className="bg-gray-800/60 hover:bg-gray-700/80 text-white border-gray-600"
              >
                <LogOut className="w-4 h-4 ml-2" />
                تسجيل الخروج
              </Button>
            </div>
            <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">
              لوحة تحكم المحصل
            </h1>
            <p className="text-xl text-gray-300 mb-6">إدارة التحصيلات والمستأجرين</p>
          </header>

          {/* Month/Year Selector */}
          <Card className="mb-6 bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex items-center gap-4">
                  <Calendar className="w-5 h-5 text-primary" />
                  <label className="text-white font-medium">اختر الشهر والسنة:</label>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    className="bg-gray-700 text-white border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                      <option key={month} value={month}>{month}</option>
                    ))}
                  </select>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="bg-gray-700 text-white border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {Array.from({ length: 10 }, (_, i) => now.getFullYear() - 5 + i).map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
              <CardHeader>
                <CardTitle className="text-white text-lg">المبلغ المتوقع</CardTitle>
                <CardDescription className="text-blue-100">إجمالي الإيجارات الشهرية</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-8 h-8" />
                  <span className="text-3xl font-bold">{formatCurrency(stats.total_expected_collection)}</span>
                  <span className="text-lg">دينار</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
              <CardHeader>
                <CardTitle className="text-white text-lg">المبلغ المحصل</CardTitle>
                <CardDescription className="text-green-100">إجمالي التحصيلات</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-8 h-8" />
                  <span className="text-3xl font-bold">{formatCurrency(stats.total_collected_amount)}</span>
                  <span className="text-lg">دينار</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white border-0">
              <CardHeader>
                <CardTitle className="text-white text-lg">المبلغ المتبقي</CardTitle>
                <CardDescription className="text-yellow-100">التحصيلات المتبقية</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-8 h-8" />
                  <span className="text-3xl font-bold">{formatCurrency(stats.remaining_amount)}</span>
                  <span className="text-lg">دينار</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
              <CardHeader>
                <CardTitle className="text-white text-lg">عدد التحصيلات</CardTitle>
                <CardDescription className="text-purple-100">إجمالي عمليات التحصيل</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Package className="w-8 h-8" />
                  <span className="text-3xl font-bold">{stats.collection_count}</span>
                  <span className="text-lg">عملية</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="mb-6 bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="بحث عن مستأجر، رقم الوحدة، أو المبنى..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pr-10 bg-gray-700 text-white border-gray-600"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="bg-gray-700 text-white border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="all">جميع الحالات</option>
                  <option value="unpaid">غير مدفوع</option>
                  <option value="partial">جزئي</option>
                  <option value="paid">مدفوع</option>
                </select>
                <select
                  value={buildingFilter}
                  onChange={(e) => setBuildingFilter(e.target.value)}
                  className="bg-gray-700 text-white border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="all">جميع المباني</option>
                  {buildings.map(building => (
                    <option key={building} value={building}>{building}</option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Units Table */}
          <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
            <CardHeader>
              <CardTitle className="text-white">قائمة الوحدات والمستأجرين</CardTitle>
              <CardDescription className="text-gray-300">
                إجمالي الوحدات: {filteredUnits.length}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-700/70 hover:bg-gray-700/70 border-b border-gray-600">
                      <TableHead className="text-white font-bold text-sm">المبنى</TableHead>
                      <TableHead className="text-white font-bold text-sm">الوحدة</TableHead>
                      <TableHead className="text-white font-bold text-sm">المستأجر</TableHead>
                      <TableHead className="text-white font-bold text-sm">الهاتف</TableHead>
                      <TableHead className="text-white font-bold text-sm text-left">مبلغ الإيجار</TableHead>
                      <TableHead className="text-white font-bold text-sm text-center">الحالة</TableHead>
                      <TableHead className="text-white font-bold text-sm text-center">التأمين</TableHead>
                      <TableHead className="text-white font-bold text-sm text-center">الإيصالات</TableHead>
                      <TableHead className="text-white font-bold text-sm text-center">إجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUnits.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center text-gray-400 py-12">
                          <div className="flex flex-col items-center gap-2">
                            <Package className="w-12 h-12 text-gray-500" />
                            <p className="text-lg font-medium">لا توجد وحدات لعرضها</p>
                            <p className="text-sm text-gray-500">جرب تغيير عوامل التصفية</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredUnits.map((unit, index) => (
                        <TableRow 
                          key={`${unit.id}-${unit.lease?.id || 'no-lease'}-${index}`}
                          className={`hover:bg-gray-700/40 transition-colors border-b border-gray-700/30 ${
                            index % 2 === 0 ? 'bg-gray-800/30' : 'bg-gray-800/10'
                          }`}
                        >
                          <TableCell className="text-gray-200 font-medium">{unit.building_name_ar || 'غير محدد'}</TableCell>
                          <TableCell className="text-gray-200 font-medium">
                            {unit.unit_number}
                            {unit.floor_number !== undefined && <span className="text-gray-400 text-xs mr-1">(طابق {unit.floor_number})</span>}
                          </TableCell>
                          <TableCell className="text-gray-200 font-medium">{unit.renter?.name || 'لا يوجد'}</TableCell>
                          <TableCell className="text-gray-300">{unit.renter?.phone || '-'}</TableCell>
                          <TableCell className="text-gray-200 font-semibold text-left">
                            {unit.lease ? `${formatCurrency(unit.lease.rent_amount)} د.ع` : '-'}
                          </TableCell>
                          <TableCell className="text-center">{getStatusBadge(unit.payment_status, unit.advance_payment_info)}</TableCell>
                          <TableCell className="text-center">
                            {unit.has_unpaid_insurance ? (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-800 border border-orange-300">
                                <AlertCircle className="w-3 h-3 ml-1" />
                                غير مدفوع
                              </span>
                            ) : (
                              <span className="text-gray-400 text-xs">-</span>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            {unit.lease ? (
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
                                size="sm"
                                variant="outline"
                                className="border-primary text-primary hover:bg-primary/10"
                              >
                                <Receipt className="w-4 h-4 ml-1" />
                                الإيصالات
                              </Button>
                            ) : '-'}
                          </TableCell>
                          <TableCell className="text-center">
                            {unit.lease && unit.renter && unit.payment_status !== 'paid' && unit.payment_status !== 'paid_advance' && (
                              <Button
                                onClick={() => setSelectedUnit(unit)}
                                size="sm"
                                className="bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-xl transition-all"
                              >
                                تحصيل
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Expenses Section */}
          <Card className="mb-6 bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
            <CardHeader>
              <CardTitle className="text-white">المصروفات</CardTitle>
              <CardDescription className="text-gray-300">
                إدارة مصروفات المحصل
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ExpenseList />
            </CardContent>
          </Card>
        </div>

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
