'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Shield, 
  Building2, 
  Filter, 
  DollarSign, 
  CheckCircle, 
  XCircle, 
  Lock, 
  ArrowUpCircle, 
  ArrowDownCircle,
  Search,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  User,
  Calendar,
  FileText,
  Sparkles,
  X
} from 'lucide-react';
import { insuranceApi, buildingApi } from '../../lib/api';
import { UnitInsuranceWithDetails, PaymentStatus, InsuranceStatus, Building } from '../../types';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import AdminLayout from '../../components/layout/AdminLayout';
import ProtectedRoute from '../../components/auth/ProtectedRoute';
import { FullPageLoading } from '../../components/ui/UnifiedLoadingSystem';
import { toast } from 'sonner';
import DepositToOwnerModal from '../../components/insurance/DepositToOwnerModal';
import ReturnToTenantModal from '../../components/insurance/ReturnToTenantModal';
import InsuranceDepositReceiptPrint from '../../components/insurance/InsuranceDepositReceiptPrint';

export default function InsurancesPage() {
  const queryClient = useQueryClient();
  const [selectedBuilding, setSelectedBuilding] = useState<string>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<PaymentStatus | 'all'>('all');
  const [insuranceStatusFilter, setInsuranceStatusFilter] = useState<InsuranceStatus | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedInsurance, setSelectedInsurance] = useState<UnitInsuranceWithDetails | null>(null);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [depositBuildingId, setDepositBuildingId] = useState<string | null>(null);
  const [viewingReceipt, setViewingReceipt] = useState<UnitInsuranceWithDetails | null>(null);

  // Fetch buildings for filter
  const { data: buildings = [] } = useQuery({
    queryKey: ['buildings'],
    queryFn: buildingApi.getAll,
  });

  // Fetch insurances with filters
  const { data: insurances = [], isLoading, error, refetch } = useQuery({
    queryKey: ['insurances', selectedBuilding, paymentStatusFilter, insuranceStatusFilter],
    queryFn: () => {
      const buildingId = selectedBuilding === 'all' ? undefined : selectedBuilding;
      const paymentStatus = paymentStatusFilter === 'all' ? undefined : paymentStatusFilter;
      const insuranceStatus = insuranceStatusFilter === 'all' ? undefined : insuranceStatusFilter;
      return insuranceApi.getAll(buildingId, paymentStatus, insuranceStatus);
    },
  });

  // Fetch summary
  const { data: summary, refetch: refetchSummary } = useQuery({
    queryKey: ['insurances-summary', selectedBuilding],
    queryFn: () => {
      const buildingId = selectedBuilding === 'all' ? undefined : selectedBuilding;
      return insuranceApi.getSummary(buildingId);
    },
  });

  // Filter insurances by search term
  const filteredInsurances = useMemo(() => {
    if (!searchTerm.trim()) return insurances;
    
    const term = searchTerm.toLowerCase();
    return insurances.filter((insurance) => {
      const unitNumber = insurance.unit?.unit_number?.toLowerCase() || '';
      const unitDisplayName = insurance.unit?.unit_display_name?.toLowerCase() || '';
      const buildingName = insurance.building?.name_ar?.toLowerCase() || '';
      const renterName = insurance.renter?.name?.toLowerCase() || '';
      
      return (
        unitNumber.includes(term) ||
        unitDisplayName.includes(term) ||
        buildingName.includes(term) ||
        renterName.includes(term)
      );
    });
  }, [insurances, searchTerm]);

  // Deposit mutation
  const depositMutation = useMutation({
    mutationFn: ({ insuranceId, ownerId, notes, notes_ar }: { insuranceId: string; ownerId: string; notes?: string; notes_ar?: string }) =>
      insuranceApi.depositToOwner(insuranceId, { owner_id: ownerId, notes, notes_ar }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['insurances'] });
      queryClient.invalidateQueries({ queryKey: ['insurances-summary'] });
      setShowDepositModal(false);
      setSelectedInsurance(null);
      toast.success('تم إيداع التأمين للمالك بنجاح');
    },
    onError: (error: any) => {
      toast.error(error.message || 'فشل في إيداع التأمين');
    },
  });

  // Bulk deposit mutation
  const bulkDepositMutation = useMutation({
    mutationFn: ({ buildingId, ownerId, notes, notes_ar }: { buildingId: string; ownerId: string; notes?: string; notes_ar?: string }) =>
      insuranceApi.depositBuildingInsurances(buildingId, { owner_id: ownerId, notes, notes_ar }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['insurances'] });
      queryClient.invalidateQueries({ queryKey: ['insurances-summary'] });
      setDepositBuildingId(null);
      toast.success(`تم إيداع ${data.count} تأمين للمالك بنجاح`);
    },
    onError: (error: any) => {
      toast.error(error.message || 'فشل في إيداع التأمينات');
    },
  });

  // Return mutation
  const returnMutation = useMutation({
    mutationFn: ({ insuranceId, notes, notes_ar }: { insuranceId: string; notes?: string; notes_ar?: string }) =>
      insuranceApi.returnToTenant(insuranceId, { notes, notes_ar }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['insurances'] });
      queryClient.invalidateQueries({ queryKey: ['insurances-summary'] });
      setShowReturnModal(false);
      setSelectedInsurance(null);
      toast.success('تم إرجاع التأمين للمستأجر بنجاح');
    },
    onError: (error: any) => {
      toast.error(error.message || 'فشل في إرجاع التأمين');
    },
  });

  const formatCurrency = (amount: number | undefined | null): string => {
    if (amount === undefined || amount === null) return '0';
    const formatted = Number(amount).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    // Remove trailing zeros and decimal point if not needed
    return formatted.replace(/\.?0+$/, '');
  };

  const formatDate = (dateString?: string): string => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getPaymentStatusBadge = (status: PaymentStatus) => {
    if (status === 'paid') {
      return (
        <Badge variant="success" className="gap-1.5 px-3 py-1">
          <CheckCircle className="w-3.5 h-3.5" />
          مدفوع
        </Badge>
      );
    }
    return (
      <Badge variant="destructive" className="gap-1.5 px-3 py-1">
        <XCircle className="w-3.5 h-3.5" />
        غير مدفوع
      </Badge>
    );
  };

  const getInsuranceStatusBadge = (status: InsuranceStatus) => {
    switch (status) {
      case 'held':
        return (
          <Badge variant="info" className="gap-1.5 px-3 py-1">
            <Lock className="w-3.5 h-3.5" />
            محفوظ
          </Badge>
        );
      case 'deposited_to_owner':
        return (
          <Badge variant="purple" className="gap-1.5 px-3 py-1">
            <ArrowUpCircle className="w-3.5 h-3.5" />
            مودع للمالك
          </Badge>
        );
      case 'returned_to_tenant':
        return (
          <Badge variant="gray" className="gap-1.5 px-3 py-1">
            <ArrowDownCircle className="w-3.5 h-3.5" />
            مُرجع للمستأجر
          </Badge>
        );
    }
  };

  const handleRefresh = () => {
    refetch();
    refetchSummary();
    toast.success('تم تحديث البيانات');
  };

  const clearFilters = () => {
    setSelectedBuilding('all');
    setPaymentStatusFilter('all');
    setInsuranceStatusFilter('all');
    setSearchTerm('');
  };

  const hasActiveFilters = selectedBuilding !== 'all' || paymentStatusFilter !== 'all' || insuranceStatusFilter !== 'all' || searchTerm.trim() !== '';

  if (isLoading) {
    return (
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminLayout>
          <FullPageLoading text="جاري تحميل التأمينات..." />
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminLayout>
          <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
            <Card className="p-8 text-center max-w-md border-0 shadow-xl">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">حدث خطأ</h3>
              <p className="text-gray-600 mb-4">حدث خطأ أثناء تحميل التأمينات</p>
              <Button onClick={handleRefresh} variant="outline">
                <RefreshCw className="w-4 h-4 ml-2" />
                إعادة المحاولة
              </Button>
            </Card>
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
          {/* Premium Header with Glassmorphism */}
          <div className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 shadow-2xl overflow-hidden">
            {/* Animated background elements */}
            <div className="absolute inset-0">
              <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-48 -mt-48"></div>
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl -ml-48 -mb-48"></div>
            </div>
            
            <div className="relative max-w-7xl mx-auto px-6 py-10">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="relative">
                    <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-2xl ring-4 ring-white/20">
                      <Shield className="w-10 h-10 text-white" />
                    </div>
                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
                      <Sparkles className="w-3 h-3 text-yellow-900" />
                    </div>
                  </div>
                  <div>
                    <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">إدارة التأمينات</h1>
                    <div className="flex items-center gap-3 flex-wrap">
                      <p className="text-indigo-100 text-base">إدارة تأمينات الوحدات وإيداعها للملاك</p>
                      <Badge variant="secondary" className="bg-white/25 text-white border-white/40 backdrop-blur-sm px-3 py-1">
                        {filteredInsurances.length} تأمين
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleRefresh}
                    className="bg-white/15 hover:bg-white/25 text-white border-white/30 backdrop-blur-sm shadow-lg"
                  >
                    <RefreshCw className="w-4 h-4 ml-2" />
                    تحديث
                  </Button>
                  {selectedBuilding !== 'all' && (
                    <Button
                      onClick={() => setDepositBuildingId(selectedBuilding)}
                      className="bg-white text-indigo-600 hover:bg-indigo-50 shadow-xl font-semibold"
                    >
                      <ArrowUpCircle className="w-4 h-4 ml-2" />
                      إيداع جميع تأمينات المبنى
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
            {/* Premium Summary Cards */}
            {summary && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <Card className="group border-0 shadow-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-indigo-700 text-white overflow-hidden relative hover:shadow-2xl transition-all duration-300 hover:scale-105">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20 blur-2xl"></div>
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full -ml-16 -mb-16"></div>
                  <CardHeader className="pb-3 relative z-10">
                    <CardTitle className="text-sm font-semibold text-indigo-100 flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      إجمالي التأمينات
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="text-4xl font-bold mb-2 tracking-tight">{formatCurrency(summary.total_amount)}</div>
                    <div className="flex items-center gap-2 text-indigo-100">
                      <span className="text-sm">دينار عراقي</span>
                      <Badge variant="secondary" className="bg-white/20 text-white border-white/30 text-xs">
                        {summary.total_count} وحدة
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card className="group border-0 shadow-xl bg-gradient-to-br from-emerald-500 via-green-500 to-emerald-600 text-white overflow-hidden relative hover:shadow-2xl transition-all duration-300 hover:scale-105">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20 blur-2xl"></div>
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full -ml-16 -mb-16"></div>
                  <CardHeader className="pb-3 relative z-10">
                    <CardTitle className="text-sm font-semibold text-green-100 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      مدفوع
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="text-4xl font-bold mb-2 tracking-tight">{formatCurrency(summary.paid_amount)}</div>
                    <div className="flex items-center gap-2 text-green-100">
                      <span className="text-sm">دينار عراقي</span>
                      <Badge variant="secondary" className="bg-white/20 text-white border-white/30 text-xs">
                        {summary.paid_count} وحدة
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card className="group border-0 shadow-xl bg-gradient-to-br from-rose-500 via-red-500 to-rose-600 text-white overflow-hidden relative hover:shadow-2xl transition-all duration-300 hover:scale-105">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20 blur-2xl"></div>
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full -ml-16 -mb-16"></div>
                  <CardHeader className="pb-3 relative z-10">
                    <CardTitle className="text-sm font-semibold text-red-100 flex items-center gap-2">
                      <TrendingDown className="w-4 h-4" />
                      غير مدفوع
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="text-4xl font-bold mb-2 tracking-tight">{formatCurrency(summary.unpaid_amount)}</div>
                    <div className="flex items-center gap-2 text-red-100">
                      <span className="text-sm">دينار عراقي</span>
                      <Badge variant="secondary" className="bg-white/20 text-white border-white/30 text-xs">
                        {summary.unpaid_count} وحدة
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card className="group border-0 shadow-xl bg-gradient-to-br from-purple-500 via-purple-600 to-purple-700 text-white overflow-hidden relative hover:shadow-2xl transition-all duration-300 hover:scale-105">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20 blur-2xl"></div>
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full -ml-16 -mb-16"></div>
                  <CardHeader className="pb-3 relative z-10">
                    <CardTitle className="text-sm font-semibold text-purple-100 flex items-center gap-2">
                      <ArrowUpCircle className="w-4 h-4" />
                      مودع للمالك
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="text-4xl font-bold mb-2 tracking-tight">{formatCurrency(summary.deposited_amount)}</div>
                    <div className="flex items-center gap-2 text-purple-100">
                      <span className="text-sm">دينار عراقي</span>
                      <Badge variant="secondary" className="bg-white/20 text-white border-white/30 text-xs">
                        {summary.deposited_count} وحدة
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Enhanced Filters Card */}
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <Filter className="w-5 h-5 text-indigo-600" />
                    </div>
                    الفلاتر والبحث
                  </CardTitle>
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      className="text-gray-600 hover:text-gray-900"
                    >
                      <X className="w-4 h-4 ml-2" />
                      مسح الفلاتر
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Search */}
                  <div className="md:col-span-1">
                    <div className="relative">
                      <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <Input
                        placeholder="بحث في التأمينات..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pr-12 h-11 text-base border-2 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                      />
                    </div>
                  </div>

                  {/* Building Filter */}
                  <div>
                    <Select value={selectedBuilding} onValueChange={setSelectedBuilding}>
                      <SelectTrigger className="w-full h-11 bg-white text-gray-900 border-2 border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200">
                        <SelectValue placeholder="جميع المباني" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">جميع المباني</SelectItem>
                        {buildings.map((building) => (
                          <SelectItem key={building.id} value={building.id}>
                            {building.name_ar}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Payment Status Filter */}
                  <div>
                    <Select 
                      value={paymentStatusFilter} 
                      onValueChange={(value) => setPaymentStatusFilter(value as PaymentStatus | 'all')}
                    >
                      <SelectTrigger className="w-full h-11 bg-white text-gray-900 border-2 border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200">
                        <SelectValue placeholder="حالة الدفع" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">الكل</SelectItem>
                        <SelectItem value="paid">مدفوع</SelectItem>
                        <SelectItem value="unpaid">غير مدفوع</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Insurance Status Filter */}
                  <div>
                    <Select 
                      value={insuranceStatusFilter} 
                      onValueChange={(value) => setInsuranceStatusFilter(value as InsuranceStatus | 'all')}
                    >
                      <SelectTrigger className="w-full h-11 bg-white text-gray-900 border-2 border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200">
                        <SelectValue placeholder="حالة التأمين" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">الكل</SelectItem>
                        <SelectItem value="held">محفوظ</SelectItem>
                        <SelectItem value="deposited_to_owner">مودع للمالك</SelectItem>
                        <SelectItem value="returned_to_tenant">مُرجع للمستأجر</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Insurances Grid/List View */}
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardHeader className="border-b">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-2xl mb-1">قائمة التأمينات</CardTitle>
                    <CardDescription className="text-base">
                      {filteredInsurances.length} تأمين متاح
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={viewMode === 'grid' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('grid')}
                      className="h-9"
                    >
                      شبكة
                    </Button>
                    <Button
                      variant={viewMode === 'list' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('list')}
                      className="h-9"
                    >
                      قائمة
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {filteredInsurances.length === 0 ? (
                  <div className="text-center py-20">
                    <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                      <Shield className="w-12 h-12 text-indigo-500" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">
                      {searchTerm ? 'لا توجد نتائج' : 'لا توجد تأمينات'}
                    </h3>
                    <p className="text-gray-600 text-lg mb-6 max-w-md mx-auto">
                      {searchTerm 
                        ? 'لم يتم العثور على تأمينات تطابق البحث'
                        : 'ابدأ بإضافة تأمينات من العقود'}
                    </p>
                    {searchTerm && (
                      <Button variant="outline" onClick={() => setSearchTerm('')} size="lg">
                        <X className="w-4 h-4 ml-2" />
                        مسح البحث
                      </Button>
                    )}
                  </div>
                ) : viewMode === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredInsurances.map((insurance) => (
                      <Card
                        key={insurance.id}
                        className="group border-2 border-gray-200 hover:border-indigo-300 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-white"
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                                  <Shield className="w-5 h-5 text-indigo-600" />
                                </div>
                                <div>
                                  <CardTitle className="text-lg font-bold">
                                    {insurance.unit?.unit_display_name || insurance.unit?.unit_number || 'غير محدد'}
                                  </CardTitle>
                                  <div className="flex items-center gap-1.5 mt-1">
                                    <Building2 className="w-3.5 h-3.5 text-gray-400" />
                                    <span className="text-sm text-gray-600">{insurance.building?.name_ar || '-'}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="text-left">
                              <div className="text-2xl font-bold text-indigo-600 mb-1">
                                {formatCurrency(insurance.insurance_amount)}
                              </div>
                              <div className="text-xs text-gray-500">دينار عراقي</div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {/* Renter Info */}
                          {insurance.renter && (
                            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                              <User className="w-4 h-4 text-gray-500" />
                              <span className="text-sm font-medium text-gray-700">{insurance.renter.name}</span>
                            </div>
                          )}

                          {/* Status Badges */}
                          <div className="flex items-center gap-2 flex-wrap">
                            {getPaymentStatusBadge(insurance.payment_status)}
                            {getInsuranceStatusBadge(insurance.insurance_status)}
                          </div>

                          {/* Deposit Info */}
                          {insurance.insurance_status === 'deposited_to_owner' && insurance.owner && (
                            <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                              <div className="flex items-center gap-2">
                                <ArrowUpCircle className="w-4 h-4 text-purple-600" />
                                <div className="flex-1">
                                  <div className="text-xs text-purple-600 font-medium">مودع لـ</div>
                                  <div className="text-sm font-semibold text-purple-900">{insurance.owner.name}</div>
                                  {insurance.deposit_date && (
                                    <div className="text-xs text-purple-600 mt-1 flex items-center gap-1">
                                      <Calendar className="w-3 h-3" />
                                      {formatDate(insurance.deposit_date)}
                                    </div>
                                  )}
                                  {insurance.deposit_receipt && (
                                    <div className="mt-2 pt-2 border-t border-purple-200">
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-xs text-purple-700">
                                          <FileText className="w-3 h-3" />
                                          <span>رقم الإيصال: {insurance.deposit_receipt.receipt_number}</span>
                                        </div>
                                        <Button
                                          size="sm"
                                          variant="ghost"
                                          onClick={() => setViewingReceipt(insurance)}
                                          className="h-6 px-2 text-xs text-purple-600 hover:text-purple-700 hover:bg-purple-100"
                                        >
                                          <FileText className="w-3 h-3 ml-1" />
                                          عرض
                                        </Button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Actions */}
                          {insurance.insurance_status === 'held' && (
                            <div className="flex gap-2 pt-2 border-t">
                              <Button
                                size="sm"
                                onClick={() => {
                                  setSelectedInsurance(insurance);
                                  setShowDepositModal(true);
                                }}
                                className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white shadow-md"
                              >
                                <ArrowUpCircle className="w-4 h-4 ml-1" />
                                إيداع للمالك
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedInsurance(insurance);
                                  setShowReturnModal(true);
                                }}
                                className="flex-1 border-2"
                              >
                                <ArrowDownCircle className="w-4 h-4 ml-1" />
                                إرجاع
                              </Button>
                            </div>
                          )}

                          {insurance.insurance_status === 'returned_to_tenant' && (
                            <div className="p-3 bg-gray-50 rounded-lg text-center">
                              <Badge variant="gray" className="text-sm">
                                تم إرجاع التأمين للمستأجر
                              </Badge>
                              {insurance.return_date && (
                                <div className="text-xs text-gray-500 mt-2 flex items-center justify-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {formatDate(insurance.return_date)}
                                </div>
                              )}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredInsurances.map((insurance) => (
                      <Card
                        key={insurance.id}
                        className="group border-2 border-gray-200 hover:border-indigo-300 shadow-sm hover:shadow-lg transition-all duration-200 bg-white"
                      >
                        <CardContent className="p-5">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4 flex-1">
                              <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                                <Shield className="w-6 h-6 text-indigo-600" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-2">
                                  <h3 className="text-lg font-bold text-gray-900">
                                    {insurance.unit?.unit_display_name || insurance.unit?.unit_number || 'غير محدد'}
                                  </h3>
                                  <div className="flex items-center gap-1.5 text-gray-500">
                                    <Building2 className="w-4 h-4" />
                                    <span className="text-sm">{insurance.building?.name_ar || '-'}</span>
                                  </div>
                                </div>
                                {insurance.renter && (
                                  <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <User className="w-4 h-4" />
                                    <span>{insurance.renter.name}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <div className="text-2xl font-bold text-indigo-600">
                                  {formatCurrency(insurance.insurance_amount)}
                                </div>
                                <div className="text-xs text-gray-500">دينار عراقي</div>
                              </div>
                              <div className="flex items-center gap-2">
                                {getPaymentStatusBadge(insurance.payment_status)}
                                {getInsuranceStatusBadge(insurance.insurance_status)}
                              </div>
                              <div className="flex items-center gap-2">
                                {insurance.insurance_status === 'held' && (
                                  <>
                                    <Button
                                      size="sm"
                                      onClick={() => {
                                        setSelectedInsurance(insurance);
                                        setShowDepositModal(true);
                                      }}
                                      className="bg-purple-600 hover:bg-purple-700 text-white"
                                    >
                                      <ArrowUpCircle className="w-4 h-4 ml-1" />
                                      إيداع
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => {
                                        setSelectedInsurance(insurance);
                                        setShowReturnModal(true);
                                      }}
                                    >
                                      <ArrowDownCircle className="w-4 h-4 ml-1" />
                                      إرجاع
                                    </Button>
                                  </>
                                )}
                                {insurance.insurance_status === 'deposited_to_owner' && insurance.owner && (
                                  <div className="flex flex-col gap-1">
                                    <div className="text-sm text-gray-600 flex items-center gap-1 px-3 py-1.5 bg-purple-50 rounded-lg">
                                      <ArrowUpCircle className="w-4 h-4 text-purple-600" />
                                      <span>مودع لـ {insurance.owner.name}</span>
                                    </div>
                                    {insurance.deposit_receipt && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => setViewingReceipt(insurance)}
                                        className="text-xs h-7 px-2"
                                      >
                                        <FileText className="w-3 h-3 ml-1" />
                                        إيصال: {insurance.deposit_receipt.receipt_number}
                                      </Button>
                                    )}
                                  </div>
                                )}
                                {insurance.insurance_status === 'returned_to_tenant' && (
                                  <Badge variant="gray">تم الإرجاع</Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Modals */}
          {showDepositModal && selectedInsurance && (
            <DepositToOwnerModal
              insurance={selectedInsurance}
              onClose={() => {
                setShowDepositModal(false);
                setSelectedInsurance(null);
              }}
              onDeposit={(ownerId, notes, notes_ar) => {
                depositMutation.mutate({
                  insuranceId: selectedInsurance.id,
                  ownerId,
                  notes,
                  notes_ar,
                });
              }}
            />
          )}

          {depositBuildingId && (
            <DepositToOwnerModal
              buildingId={depositBuildingId}
              onClose={() => setDepositBuildingId(null)}
              onDeposit={(ownerId, notes, notes_ar) => {
                bulkDepositMutation.mutate({
                  buildingId: depositBuildingId,
                  ownerId,
                  notes,
                  notes_ar,
                });
              }}
            />
          )}

          {showReturnModal && selectedInsurance && (
            <ReturnToTenantModal
              insurance={selectedInsurance}
              onClose={() => {
                setShowReturnModal(false);
                setSelectedInsurance(null);
              }}
              onReturn={(notes, notes_ar) => {
                returnMutation.mutate({
                  insuranceId: selectedInsurance.id,
                  notes,
                  notes_ar,
                });
              }}
            />
          )}

          {viewingReceipt && (
            <InsuranceDepositReceiptPrint
              insurance={viewingReceipt}
              onClose={() => setViewingReceipt(null)}
            />
          )}
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
}
