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
import InsuranceReturnReceiptPrint from '../../components/insurance/InsuranceReturnReceiptPrint';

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
  const [viewingReceiptType, setViewingReceiptType] = useState<'deposit' | 'return' | null>(null);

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
        <div className="min-h-screen bg-[#FFF5F7]">
          {/* Premium Header with Glassmorphism */}
          <div className="relative bg-gradient-to-r from-[#732C3F] to-[#1A0B12] shadow-lg overflow-hidden">
            {/* Animated background elements */}
            <div className="absolute inset-0">
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-[#C57C8A] opacity-20 blur-3xl"></div>
            </div>
            
            <div className="relative max-w-7xl mx-auto px-6 py-10">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div className="flex items-center gap-4 text-right">
                  <div className="flex flex-col items-end">
                    <h1 className="text-2xl font-bold flex items-center gap-2 text-white">
                      إدارة التأمينات
                    </h1>
                    <div className="flex items-center gap-2 text-sm text-pink-100/80">
                      <span>إدارة تأمينات الوحدات وإيداعها للملاك</span>
                      <Badge variant="secondary" className="bg-white/20 text-white border-0 px-2 py-0.5 rounded text-xs">
                        {filteredInsurances.length} تأمين
                      </Badge>
                    </div>
                  </div>
                  <div className="bg-white/10 p-3 rounded-xl backdrop-blur-md border border-white/20 shadow-inner">
                    <Shield className="w-8 h-8 text-white" />
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleRefresh}
                    className="bg-white/10 hover:bg-white/20 text-white border border-white/10 backdrop-blur-sm transition-colors px-4 py-2 rounded-lg text-sm"
                  >
                    <RefreshCw className="w-4 h-4 ml-2" />
                    تحديث
                  </Button>
                  {selectedBuilding !== 'all' && (
                    <Button
                      onClick={() => setDepositBuildingId(selectedBuilding)}
                      className="bg-white text-[#732C3F] hover:bg-[#F7E8EC] shadow-xl font-semibold"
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
                <Card className="group border-0 shadow-lg bg-gradient-to-br from-[#1A0B12] to-[#3a1520] text-white overflow-hidden relative hover:scale-[1.02] transition-transform duration-300">
                  <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/10 rounded-full blur-xl group-hover:bg-white/20 transition-all"></div>
                  <CardHeader className="pb-3 relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                        <DollarSign className="w-4 h-4" />
                      </div>
                      <CardTitle className="text-sm font-semibold text-pink-100">
                        إجمالي التأمينات
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="text-3xl font-bold mb-1" dir="ltr">{formatCurrency(summary.total_amount)}</div>
                    <div className="flex justify-between items-center text-xs text-pink-200">
                      <span>دينار عراقي</span>
                      <Badge variant="secondary" className="bg-white/20 text-white border-0 text-xs px-2 py-0.5 rounded-full">
                        {summary.total_count} وحدة
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card className="group border-0 shadow-lg bg-gradient-to-br from-[#732C3F] to-[#8f364e] text-white overflow-hidden relative hover:scale-[1.02] transition-transform duration-300">
                  <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/10 rounded-full blur-xl group-hover:bg-white/20 transition-all"></div>
                  <CardHeader className="pb-3 relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                      <CardTitle className="text-sm font-semibold text-pink-100">
                        مدفوع
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="text-3xl font-bold mb-1" dir="ltr">{formatCurrency(summary.paid_amount)}</div>
                    <div className="flex justify-between items-center text-xs text-pink-200">
                      <span>دينار عراقي</span>
                      <Badge variant="secondary" className="bg-white/20 text-white border-0 text-xs px-2 py-0.5 rounded-full">
                        {summary.paid_count} وحدة
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card className="group border-0 shadow-lg bg-gradient-to-br from-[#d64545] to-[#f06565] text-white overflow-hidden relative hover:scale-[1.02] transition-transform duration-300">
                  <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/10 rounded-full blur-xl group-hover:bg-white/20 transition-all"></div>
                  <CardHeader className="pb-3 relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                        <TrendingDown className="w-4 h-4" />
                      </div>
                      <CardTitle className="text-sm font-semibold text-red-100">
                        غير مدفوع
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="text-3xl font-bold mb-1" dir="ltr">{formatCurrency(summary.unpaid_amount)}</div>
                    <div className="flex justify-between items-center text-xs text-red-100">
                      <span>دينار عراقي</span>
                      <Badge variant="secondary" className="bg-white/20 text-white border-0 text-xs px-2 py-0.5 rounded-full">
                        {summary.unpaid_count} وحدة
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card className="group border-0 shadow-lg bg-gradient-to-br from-[#C57C8A] to-[#a66371] text-white overflow-hidden relative hover:scale-[1.02] transition-transform duration-300">
                  <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/10 rounded-full blur-xl group-hover:bg-white/20 transition-all"></div>
                  <CardHeader className="pb-3 relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                        <ArrowUpCircle className="w-4 h-4" />
                      </div>
                      <CardTitle className="text-sm font-semibold text-pink-50">
                        مودع للمالك
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="text-3xl font-bold mb-1" dir="ltr">{formatCurrency(summary.deposited_amount)}</div>
                    <div className="flex justify-between items-center text-xs text-pink-100">
                      <span>دينار عراقي</span>
                      <Badge variant="secondary" className="bg-white/20 text-white border-0 text-xs px-2 py-0.5 rounded-full">
                        {summary.deposited_count} وحدة
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Enhanced Filters Card */}
            <Card className="border border-pink-100 shadow-md bg-white">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-lg font-bold text-[#732C3F]">
                    <Filter className="w-5 h-5" />
                    الفلاتر والبحث
                  </CardTitle>
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      className="text-[#732C3F] hover:text-[#1A0B12] hover:bg-[#C57C8A]/10"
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
                  <div className="md:col-span-2">
                    <div className="relative">
                      <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <Input
                        placeholder="بحث في التأمينات..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pr-10 pl-4 h-10 bg-[#FFF5F7] border-none focus:ring-2 focus:ring-[#732C3F] shadow-sm"
                      />
                    </div>
                  </div>

                  {/* Building Filter */}
                  <div>
                    <Select value={selectedBuilding} onValueChange={setSelectedBuilding}>
                      <SelectTrigger className="w-full h-10 bg-[#FFF5F7] text-gray-700 border-none focus:ring-2 focus:ring-[#732C3F] shadow-sm">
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
                  <div className="flex gap-2">
                    <Select 
                      value={paymentStatusFilter} 
                      onValueChange={(value) => setPaymentStatusFilter(value as PaymentStatus | 'all')}
                    >
                      <SelectTrigger className="w-full h-10 bg-[#FFF5F7] text-gray-700 border-none focus:ring-2 focus:ring-[#732C3F] shadow-sm">
                        <SelectValue placeholder="حالة الدفع" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">الكل</SelectItem>
                        <SelectItem value="paid">مدفوع</SelectItem>
                        <SelectItem value="unpaid">غير مدفوع</SelectItem>
                      </SelectContent>
                    </Select>

                    {/* Insurance Status Filter */}
                    <Select 
                      value={insuranceStatusFilter} 
                      onValueChange={(value) => setInsuranceStatusFilter(value as InsuranceStatus | 'all')}
                    >
                      <SelectTrigger className="w-full h-10 bg-[#FFF5F7] text-gray-700 border-none focus:ring-2 focus:ring-[#732C3F] shadow-sm">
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
            <Card className="border border-pink-100 shadow-md bg-white">
              <CardHeader className="border-b border-pink-100 pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <Button
                      variant={viewMode === 'list' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('list')}
                      className={`h-7 text-sm ${viewMode === 'list' ? 'bg-[#1A0B12] text-white hover:bg-opacity-90 shadow' : 'bg-white text-gray-800 border border-gray-200 hover:bg-gray-50 hover:text-gray-800'}`}
                    >
                      قائمة
                    </Button>
                    <Button
                      variant={viewMode === 'grid' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('grid')}
                      className={`h-7 text-sm ${viewMode === 'grid' ? 'bg-[#1A0B12] text-white hover:bg-opacity-90 shadow' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 hover:text-gray-600'}`}
                    >
                      شبكة
                    </Button>
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-gray-800">قائمة التأمينات</CardTitle>
                    <CardDescription className="text-sm text-gray-500">
                      {filteredInsurances.length} تأمين متاح
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {filteredInsurances.length === 0 ? (
                  <div className="text-center py-20">
                    <div className="w-24 h-24 bg-gradient-to-br from-[#F7E8EC] to-[#C57C8A] rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                      <Shield className="w-12 h-12 text-[#732C3F]" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-3">
                      {searchTerm ? 'لا توجد نتائج' : 'لا توجد تأمينات'}
                    </h3>
                    <p className="text-gray-600 text-lg mb-6 max-w-md mx-auto">
                      {searchTerm 
                        ? 'لم يتم العثور على تأمينات تطابق البحث'
                        : 'ابدأ بإضافة تأمينات من العقود'}
                    </p>
                    {searchTerm && (
                      <Button variant="outline" onClick={() => setSearchTerm('')} size="lg" className="border-pink-200 text-gray-700 hover:bg-pink-50">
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
                        className="group border border-pink-100 shadow-sm hover:shadow-md transition-shadow duration-300 bg-white flex flex-col"
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-[#F7E8EC] flex items-center justify-center text-[#732C3F]">
                                <Shield className="w-5 h-5" />
                              </div>
                              <div>
                                <CardTitle className="text-lg font-bold text-gray-800">
                                  {insurance.unit?.unit_display_name || insurance.unit?.unit_number || 'غير محدد'}
                                </CardTitle>
                                <div className="text-xs text-gray-500 mt-0.5">
                                  {insurance.building?.name_ar || '-'}
                                </div>
                              </div>
                            </div>
                            <div className="text-left">
                              <div className="text-lg font-bold text-[#732C3F]" dir="ltr">
                                {formatCurrency(insurance.insurance_amount)}
                              </div>
                              <div className="text-xs text-gray-500">دينار عراقي</div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {/* Renter Info */}
                          {insurance.renter && (
                            <div className="bg-[#FFF5F7] rounded-lg p-3 mb-4 flex justify-between items-center text-sm">
                              <span className="text-gray-600 flex items-center gap-1">
                                <User className="w-4 h-4" />
                                {insurance.renter.name}
                              </span>
                            </div>
                          )}

                          {/* Status Badges */}
                          <div className="flex items-center gap-2 flex-wrap">
                            {getPaymentStatusBadge(insurance.payment_status)}
                            {getInsuranceStatusBadge(insurance.insurance_status)}
                          </div>

                          {/* Deposit Info + Return button when deposited_to_owner */}
                          {insurance.insurance_status === 'deposited_to_owner' && insurance.owner && (
                            <div className="mt-auto bg-pink-50 border border-pink-100 rounded-lg p-3 space-y-2">
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-xs font-bold text-[#732C3F]">مودع لـ</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-900">{insurance.owner.name}</span>
                                {insurance.deposit_date && (
                                  <span className="text-[10px] text-gray-500 flex items-center gap-1">
                                    {formatDate(insurance.deposit_date)}
                                    <Calendar className="w-3 h-3" />
                                  </span>
                                )}
                              </div>
                              {insurance.deposit_receipt && (
                                <div className="mt-2 pt-2 border-t border-pink-200 flex justify-between text-[10px] text-gray-600">
                                  <span>إيصال إيداع: {insurance.deposit_receipt.receipt_number}</span>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => { setViewingReceipt(insurance); setViewingReceiptType('deposit'); }}
                                    className="h-auto p-0 text-[#732C3F] hover:underline flex items-center gap-1"
                                  >
                                    <FileText className="w-3 h-3" />
                                    عرض
                                  </Button>
                                </div>
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => { setSelectedInsurance(insurance); setShowReturnModal(true); }}
                                className="w-full bg-white border border-pink-200 text-gray-700 hover:bg-pink-50 py-2 text-sm flex items-center justify-center gap-1"
                              >
                                <ArrowDownCircle className="w-4 h-4" />
                                إرجاع للمستأجر
                              </Button>
                            </div>
                          )}

                          {/* Actions when held */}
                          {insurance.insurance_status === 'held' && (
                            <div className="mt-auto flex gap-3 pt-2">
                              <Button
                                size="sm"
                                onClick={() => {
                                  setSelectedInsurance(insurance);
                                  setShowDepositModal(true);
                                }}
                                disabled={insurance.payment_status !== 'paid'}
                                title={insurance.payment_status !== 'paid' ? 'يجب دفع التأمين أولاً' : undefined}
                                className="flex-1 bg-[#732C3F] hover:bg-[#5a2231] text-white py-2 text-sm flex items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <ArrowUpCircle className="w-4 h-4" />
                                إيداع للمالك
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedInsurance(insurance);
                                  setShowReturnModal(true);
                                }}
                                disabled={insurance.payment_status !== 'paid'}
                                title={insurance.payment_status !== 'paid' ? 'يجب دفع التأمين أولاً' : undefined}
                                className="flex-1 bg-white border border-pink-200 text-gray-700 hover:bg-pink-50 py-2 text-sm flex items-center justify-center gap-1 transition-colors hover:text-gray-700 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <ArrowDownCircle className="w-4 h-4" />
                                إرجاع
                              </Button>
                            </div>
                          )}

                          {insurance.insurance_status === 'returned_to_tenant' && (
                            <div className="p-3 bg-gray-50 rounded-lg space-y-2">
                              <Badge variant="gray" className="text-sm">
                                تم إرجاع التأمين للمستأجر
                              </Badge>
                              {insurance.return_date && (
                                <div className="text-xs text-gray-500 flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {formatDate(insurance.return_date)}
                                </div>
                              )}
                              <div className="pt-2 border-t border-gray-200 space-y-1">
                                {insurance.deposit_receipt && (
                                  <div className="flex justify-between items-center text-[10px]">
                                    <span className="text-gray-600">إيصال إيداع: {insurance.deposit_receipt.receipt_number}</span>
                                    <Button size="sm" variant="ghost" onClick={() => { setViewingReceipt(insurance); setViewingReceiptType('deposit'); }} className="h-auto p-0 text-[#732C3F] hover:underline">
                                      <FileText className="w-3 h-3 ml-1" /> عرض
                                    </Button>
                                  </div>
                                )}
                                {insurance.return_receipt && (
                                  <div className="flex justify-between items-center text-[10px]">
                                    <span className="text-gray-600">إيصال إرجاع: {insurance.return_receipt.receipt_number}</span>
                                    <Button size="sm" variant="ghost" onClick={() => { setViewingReceipt(insurance); setViewingReceiptType('return'); }} className="h-auto p-0 text-[#732C3F] hover:underline">
                                      <FileText className="w-3 h-3 ml-1" /> عرض
                                    </Button>
                                  </div>
                                )}
                              </div>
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
                        className="group border border-pink-100 shadow-sm hover:shadow-md transition-shadow duration-300 bg-white"
                      >
                        <CardContent className="p-5">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4 flex-1">
                              <div className="w-12 h-12 bg-[#F7E8EC] rounded-full flex items-center justify-center flex-shrink-0 text-[#732C3F]">
                                <Shield className="w-6 h-6" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-2">
                                  <h3 className="text-lg font-bold text-gray-800">
                                    {insurance.unit?.unit_display_name || insurance.unit?.unit_number || 'غير محدد'}
                                  </h3>
                                  <div className="text-xs text-gray-500">
                                    {insurance.building?.name_ar || '-'}
                                  </div>
                                </div>
                                {insurance.renter && (
                                  <div className="bg-[#FFF5F7] rounded-lg p-3 mb-4 flex justify-between items-center text-sm">
                                    <span className="text-gray-600 flex items-center gap-1">
                                      <User className="w-4 h-4" />
                                      {insurance.renter.name}
                                    </span>
                                    <div className="flex gap-2">
                                      {getPaymentStatusBadge(insurance.payment_status)}
                                      {getInsuranceStatusBadge(insurance.insurance_status)}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <div className="text-lg font-bold text-[#732C3F]" dir="ltr">
                                  {formatCurrency(insurance.insurance_amount)}
                                </div>
                                <div className="text-xs text-gray-500">دينار عراقي</div>
                              </div>
                              <div className="flex items-center gap-2 flex-wrap">
                                {insurance.insurance_status === 'held' && (
                                  <>
                                    <Button
                                      size="sm"
                                      onClick={() => { setSelectedInsurance(insurance); setShowDepositModal(true); }}
                                      disabled={insurance.payment_status !== 'paid'}
                                      title={insurance.payment_status !== 'paid' ? 'يجب دفع التأمين أولاً' : undefined}
                                      className="bg-[#732C3F] hover:bg-[#5a2231] text-white text-sm flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      <ArrowUpCircle className="w-4 h-4" />
                                      إيداع
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => { setSelectedInsurance(insurance); setShowReturnModal(true); }}
                                      disabled={insurance.payment_status !== 'paid'}
                                      title={insurance.payment_status !== 'paid' ? 'يجب دفع التأمين أولاً' : undefined}
                                      className="bg-white border border-pink-200 text-gray-700 hover:bg-pink-50 text-sm flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      <ArrowDownCircle className="w-4 h-4" />
                                      إرجاع
                                    </Button>
                                  </>
                                )}
                                {insurance.insurance_status === 'deposited_to_owner' && insurance.owner && (
                                  <div className="bg-pink-50 border border-pink-100 rounded-lg p-3 space-y-2">
                                    <div className="flex justify-between items-center">
                                      <span className="text-xs font-bold text-[#732C3F]">مودع لـ</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span className="text-sm text-gray-900">{insurance.owner.name}</span>
                                    </div>
                                    {insurance.deposit_receipt && (
                                      <div className="flex justify-between items-center text-[10px] text-gray-600">
                                        <span>إيصال إيداع: {insurance.deposit_receipt.receipt_number}</span>
                                        <Button size="sm" variant="ghost" onClick={() => { setViewingReceipt(insurance); setViewingReceiptType('deposit'); }} className="h-auto p-0 text-[#732C3F] hover:underline">
                                          <FileText className="w-3 h-3 ml-1" /> عرض
                                        </Button>
                                      </div>
                                    )}
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => { setSelectedInsurance(insurance); setShowReturnModal(true); }}
                                      className="w-full bg-white border border-pink-200 text-gray-700 hover:bg-pink-50 text-sm"
                                    >
                                      <ArrowDownCircle className="w-4 h-4 ml-1" />
                                      إرجاع للمستأجر
                                    </Button>
                                  </div>
                                )}
                                {insurance.insurance_status === 'returned_to_tenant' && (
                                  <div className="space-y-1">
                                    <Badge variant="gray">تم الإرجاع</Badge>
                                    {insurance.deposit_receipt && (
                                      <div className="flex justify-between items-center text-[10px]">
                                        <span>إيداع: {insurance.deposit_receipt.receipt_number}</span>
                                        <Button size="sm" variant="ghost" onClick={() => { setViewingReceipt(insurance); setViewingReceiptType('deposit'); }} className="h-auto p-0 text-[#732C3F] hover:underline">عرض</Button>
                                      </div>
                                    )}
                                    {insurance.return_receipt && (
                                      <div className="flex justify-between items-center text-[10px]">
                                        <span>إرجاع: {insurance.return_receipt.receipt_number}</span>
                                        <Button size="sm" variant="ghost" onClick={() => { setViewingReceipt(insurance); setViewingReceiptType('return'); }} className="h-auto p-0 text-[#732C3F] hover:underline">عرض</Button>
                                      </div>
                                    )}
                                  </div>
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

          {viewingReceipt && viewingReceiptType === 'deposit' && (
            <InsuranceDepositReceiptPrint
              insurance={viewingReceipt}
              onClose={() => { setViewingReceipt(null); setViewingReceiptType(null); }}
            />
          )}
          {viewingReceipt && viewingReceiptType === 'return' && (
            <InsuranceReturnReceiptPrint
              insurance={viewingReceipt}
              onClose={() => { setViewingReceipt(null); setViewingReceiptType(null); }}
            />
          )}
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
}
