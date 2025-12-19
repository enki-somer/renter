'use client';

import { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Plus, Search, Edit, Trash2, User, Calendar, FileText, AlertCircle, Building2, X, Filter, Clock, ShieldAlert, CheckCircle2, Download, MoreVertical, Columns3, ChevronLeft, ChevronRight } from 'lucide-react';
import { renterApi, buildingApi } from '../../lib/api';
import { Renter, Building } from '../../types';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card } from '../../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '../../components/ui/popover';
import { DatePicker } from '../../components/ui/date-picker';
import RenterForm from '../../components/forms/RenterForm';
import LeaseForm from '../../components/forms/LeaseForm';
import ContractViewer from '../../components/lease/ContractViewer';
import AdminLayout from '../../components/layout/AdminLayout';
import { FullPageLoading } from '../../components/ui/UnifiedLoadingSystem';
import ConfirmationDialog from '../../components/ui/confirmation-dialog';
import { useConfirm } from '../../hooks/useConfirm';
import { toast } from 'sonner';

export default function RentersPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBuilding, setSelectedBuilding] = useState<string>('all');
  const [selectedFloor, setSelectedFloor] = useState<string>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingRenter, setEditingRenter] = useState<Renter | null>(null);
  const [assigningRenter, setAssigningRenter] = useState<Renter | null>(null);
  const [viewingContract, setViewingContract] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const confirm = useConfirm();

  // New state for redesigned features
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const [dateRangeStart, setDateRangeStart] = useState<string | null>(null);
  const [dateRangeEnd, setDateRangeEnd] = useState<string | null>(null);
  const [visibleColumns, setVisibleColumns] = useState<string[]>(['renter', 'building', 'leaseStart', 'leaseEnd', 'status', 'actions']);
  const [showColumnManager, setShowColumnManager] = useState(false);

  // Fetch renters
  const { data: renters = [], isLoading, error } = useQuery({
    queryKey: ['renters'],
    queryFn: renterApi.getAll,
  });

  // Fetch buildings
  const { data: buildings = [] } = useQuery({
    queryKey: ['buildings'],
    queryFn: buildingApi.getAll,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Delete renter mutation
  const deleteRenterMutation = useMutation({
    mutationFn: renterApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['renters'] });
      toast.success('تم حذف المستأجر بنجاح', {
        description: 'تم حذف بيانات المستأجر من النظام',
      });
    },
    onError: (error: any) => {
      toast.error('فشل في حذف المستأجر', {
        description: error?.response?.data?.message || 'حدث خطأ غير متوقع',
      });
    },
  });

  // Extract unique buildings and floors from renters
  const availableBuildings = useMemo(() => {
    const buildingSet = new Set<string>();
    renters.forEach(renter => {
      if (renter.active_lease?.unit.building_name_ar) {
        buildingSet.add(renter.active_lease.unit.building_name_ar);
      }
    });
    return Array.from(buildingSet).sort();
  }, [renters]);

  const availableFloors = useMemo(() => {
    if (selectedBuilding === 'all') return [];
    const floorSet = new Set<number>();
    renters.forEach(renter => {
      if (renter.active_lease?.unit.building_name_ar === selectedBuilding) {
        floorSet.add(renter.active_lease.unit.floor_number);
      }
    });
    return Array.from(floorSet).sort((a, b) => a - b);
  }, [renters, selectedBuilding]);

  // Filter renters based on search term, building, floor, and date range
  const filteredRenters = useMemo(() => {
    return renters.filter((renter) => {
      // Search filter
      const matchesSearch = !searchTerm || 
        renter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        renter.phone?.includes(searchTerm) ||
        renter.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        renter.active_lease?.unit.building_name_ar?.toLowerCase().includes(searchTerm.toLowerCase());

      if (!matchesSearch) return false;

      // Building filter
      if (selectedBuilding !== 'all') {
        const buildingMatch = renter.active_lease?.unit.building_name_ar === selectedBuilding;
        if (!buildingMatch) return false;
      }

      // Floor filter
      if (selectedFloor !== 'all') {
        const floorMatch = renter.active_lease?.unit.floor_number === parseInt(selectedFloor);
        if (!floorMatch) return false;
      }

      // Date range filter
      if (dateRangeStart && dateRangeEnd && renter.active_lease) {
        const leaseStart = new Date(renter.active_lease.lease_start_date);
        const leaseEnd = renter.active_lease.lease_end_date ? new Date(renter.active_lease.lease_end_date) : null;
        const rangeStart = new Date(dateRangeStart);
        const rangeEnd = new Date(dateRangeEnd);
        
        // Check if lease overlaps with date range
        const leaseOverlaps = 
          (leaseStart >= rangeStart && leaseStart <= rangeEnd) ||
          (leaseEnd && leaseEnd >= rangeStart && leaseEnd <= rangeEnd) ||
          (leaseStart <= rangeStart && leaseEnd && leaseEnd >= rangeEnd);
        
        if (!leaseOverlaps) return false;
      }

      return true;
    });
  }, [renters, searchTerm, selectedBuilding, selectedFloor, dateRangeStart, dateRangeEnd]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredRenters.length / rowsPerPage);
  const paginatedRenters = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    return filteredRenters.slice(startIndex, endIndex);
  }, [filteredRenters, currentPage, rowsPerPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedBuilding, selectedFloor, dateRangeStart, dateRangeEnd, rowsPerPage]);

  const clearFilters = () => {
    setSelectedBuilding('all');
    setSelectedFloor('all');
    setSearchTerm('');
  };

  const hasActiveFilters = selectedBuilding !== 'all' || selectedFloor !== 'all' || searchTerm !== '';

  // Format date helper
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Calculate days until lease end
  const getDaysUntilEnd = (endDate: string | undefined): number | null => {
    if (!endDate) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(0, 0, 0, 0);
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Export to CSV function
  const exportToCSV = () => {
    const BOM = '\uFEFF';
    const headers = [
      { key: 'name', label: 'الاسم' },
      { key: 'building', label: 'المبنى' },
      { key: 'leaseStart', label: 'تاريخ بدء الإيجار' },
      { key: 'leaseEnd', label: 'تاريخ انتهاء الإيجار' },
      { key: 'status', label: 'الحالة' },
    ];

    const headerRow = headers.map(h => h.label).join(',');
    const rows = filteredRenters.map(renter => {
      const building = renter.active_lease?.unit.building_name_ar || renter.active_lease?.unit.building_name || 'غير مؤجر';
      const leaseStart = renter.active_lease ? formatDate(renter.active_lease.lease_start_date) : '-';
      const leaseEnd = renter.active_lease?.lease_end_date ? formatDate(renter.active_lease.lease_end_date) : '-';
      
      let status = 'غير مؤجر';
      if (renter.active_lease) {
        const daysLeft = getDaysUntilEnd(renter.active_lease.lease_end_date);
        if (daysLeft !== null && daysLeft <= 0) {
          status = 'منتهي';
        } else if (renter.active_lease.lease_ending_soon) {
          status = 'ينتهي قريباً';
        } else if (renter.active_lease.has_unpaid_insurance) {
          status = 'تأمين غير مدفوع';
        } else {
          status = 'نشط';
        }
      }

      return [
        renter.name,
        building,
        leaseStart,
        leaseEnd,
        status,
      ].map(val => {
        const stringValue = String(val ?? '').replace(/"/g, '""');
        return stringValue.includes(',') || stringValue.includes('"') 
          ? `"${stringValue}"` 
          : stringValue;
      }).join(',');
    });
    
    const csvContent = BOM + [headerRow, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `المستأجرين_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('تم تصدير البيانات بنجاح');
  };

  // Column management
  const toggleColumn = (column: string) => {
    setVisibleColumns(prev => 
      prev.includes(column) 
        ? prev.filter(c => c !== column)
        : [...prev, column]
    );
  };

  // Get status badge info
  const getStatusInfo = (renter: Renter) => {
    if (!renter.active_lease) {
      return { label: 'غير مؤجر', color: 'bg-gray-500', textColor: 'text-white' };
    }
    
    const daysLeft = getDaysUntilEnd(renter.active_lease.lease_end_date);
    
    if (daysLeft !== null && daysLeft <= 0) {
      return { label: 'منتهي', color: 'bg-red-500', textColor: 'text-white', daysLeft };
    }
    
    if (renter.active_lease.lease_ending_soon && daysLeft !== null && daysLeft > 0) {
      return { label: 'ينتهي قريباً', color: 'bg-orange-500', textColor: 'text-white', daysLeft };
    }
    
    if (renter.active_lease.has_unpaid_insurance) {
      return { label: 'تأمين غير مدفوع', color: 'bg-blue-500', textColor: 'text-white' };
    }
    
    return { label: 'نشط', color: 'bg-green-500', textColor: 'text-white' };
  };

  // Show loading spinner while fetching renters
  if (isLoading) {
    return <FullPageLoading text="جاري تحميل المستأجرين..." />;
  }

  // Show error state with loading spinner if API fails
  if (error) {
    return <FullPageLoading text="جاري إعادة المحاولة..." />;
  }

  const handleDeleteRenter = async (id: string, name: string) => {
    const confirmed = await confirm.confirm({
      title: 'تأكيد حذف المستأجر',
      description: `هل أنت متأكد من حذف المستأجر "${name}"؟ سيتم حذف جميع البيانات المرتبطة بهذا المستأجر. لا يمكن التراجع عن هذا الإجراء.`,
      confirmText: 'حذف المستأجر',
      cancelText: 'إلغاء',
      variant: 'destructive',
    });

    if (confirmed) {
      try {
        await deleteRenterMutation.mutateAsync(id);
      } catch (error) {
        console.error('Error deleting renter:', error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-lg text-gray-600">جاري تحميل المستأجرين...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-lg text-red-600">خطأ في تحميل المستأجرين</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-full mx-auto px-6 py-4">
            <h1 className="text-2xl font-bold text-gray-900">إدارة المستأجرين</h1>
          </div>
        </div>

        <div className="max-w-full mx-auto p-6">
          {/* Top Action Bar */}
          <div className="mb-4 flex flex-wrap items-center gap-3 justify-between">
            <div className="flex items-center gap-3 flex-wrap">
              {/* Add Agreement Button */}
              <Button
                onClick={() => setShowCreateForm(true)}
                className="bg-red-500 hover:bg-red-600 text-white border-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 ml-2" />
                إضافة مستأجر جديد
              </Button>

              {/* Export Data Button */}
              <Button
                onClick={exportToCSV}
                variant="outline"
                className="bg-gray-100 hover:bg-green-700 hover:text-white border-gray-300 cursor-pointer"
              >
                <Download className="w-4 h-4 ml-2" />
                تصدير البيانات
              </Button>

              {/* Date Range Selector */}
              <div className="flex items-center gap-2 px-3 py-2 rounded-md border border-gray-300 hover:bg-blue-50 hover:border-blue-400 transition-colors cursor-pointer group">
                <Calendar className="w-4 h-4 text-gray-500 group-hover:text-blue-600 transition-colors" />
                {dateRangeStart && dateRangeEnd ? (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-700 group-hover:text-blue-700 font-medium transition-colors">
                      {formatDate(dateRangeStart)} - {formatDate(dateRangeEnd)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDateRangeStart(null);
                        setDateRangeEnd(null);
                      }}
                      className="h-8 w-8 p-0 hover:bg-blue-100"
                    >
                      <X className="w-4 h-4 group-hover:text-blue-600" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <DatePicker
                      value={dateRangeStart || undefined}
                      onChange={(val) => setDateRangeStart(val)}
                      placeholder="من"
                      className="w-36 h-9 border-0 cursor-pointer"
                    />
                    <span className="text-gray-500 group-hover:text-blue-600 transition-colors">-</span>
                    <DatePicker
                      value={dateRangeEnd || undefined}
                      onChange={(val) => setDateRangeEnd(val)}
                      placeholder="إلى"
                      className="w-36 h-9"
                    />
                  </div>
                )}
              </div>

              {/* Rows Per Page */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">عرض</span>
                <Select value={rowsPerPage.toString()} onValueChange={(val) => setRowsPerPage(parseInt(val))}>
                  <SelectTrigger className="w-20 h-9  cursor-pointer">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="8">8</SelectItem>
                    <SelectItem value="16">16</SelectItem>
                    <SelectItem value="24">24</SelectItem>
                    <SelectItem value="32">32</SelectItem>
                  </SelectContent>
                </Select>
                <span className="text-sm text-gray-600">صفوف</span>
              </div>

              {/* Column Management */}
              <Popover open={showColumnManager} onOpenChange={setShowColumnManager}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="transition-colors cursor-pointer">
                    <Columns3 className="w-4 h-4 ml-2" />
                    إدارة الأعمدة
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-56" align="end">
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm mb-3">إظهار الأعمدة</h4>
                    {[
                      { key: 'renter', label: 'المستأجر' },
                      { key: 'building', label: 'المبنى' },
                      { key: 'leaseStart', label: 'تاريخ بدء الإيجار' },
                      { key: 'leaseEnd', label: 'تاريخ انتهاء الإيجار' },
                      { key: 'status', label: 'الحالة' },
                      { key: 'actions', label: 'الإجراءات' },
                    ].map((col) => (
                      <label key={col.key} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={visibleColumns.includes(col.key)}
                          onChange={() => toggleColumn(col.key)}
                          className="w-4 h-4 rounded border-gray-300"
                        />
                        <span className="text-sm">{col.label}</span>
                      </label>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>

              {/* Filter Icon */}
              <Button variant="outline" className="h-9">
                <Filter className="w-4 h-4" />
              </Button>

              {/* More Options */}
              <Button variant="outline" className="h-9">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mb-4">
            <div className="relative max-w-2xl">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="البحث في الاتفاقيات (الاسم، المبنى، الهاتف...)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10 h-10 bg-white border-gray-300"
              />
            </div>
          </div>

          {/* Renters Table */}
          {filteredRenters.length === 0 ? (
            <Card className="p-12 text-center bg-white shadow-sm border border-gray-200">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <User className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-3">
                {searchTerm ? 'لا توجد نتائج' : 'لا يوجد مستأجرون'}
              </h3>
              <p className="text-gray-600 mb-6 text-lg">
                {searchTerm
                  ? 'لم يتم العثور على مستأجرين يطابقون البحث'
                  : 'ابدأ بإضافة مستأجر جديد لإدارة العقارات'}
              </p>
              {!searchTerm && (
                <Button
                  onClick={() => setShowCreateForm(true)}
                  size="lg"
                  className="px-8 bg-red-500 hover:bg-red-600 text-white"
                >
                  <Plus className="w-5 h-5 ml-2" />
                  إضافة مستأجر جديد
                </Button>
              )}
            </Card>
          ) : (
            <Card className="bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <Table className="w-full">
                  <TableHeader>
                    <TableRow className="bg-gray-50 hover:bg-gray-50 border-b border-gray-200">
                      {visibleColumns.includes('renter') && (
                        <TableHead className="text-start py-3 px-4 text-sm font-semibold text-gray-700">
                          المستأجر
                        </TableHead>
                      )}
                      {visibleColumns.includes('building') && (
                        <TableHead className="text-start py-3 px-4 text-sm font-semibold text-gray-700">
                          المبنى
                        </TableHead>
                      )}
                      {visibleColumns.includes('leaseStart') && (
                        <TableHead className="text-start py-3 px-4 text-sm font-semibold text-gray-700">
                          تاريخ بدء الإيجار
                        </TableHead>
                      )}
                      {visibleColumns.includes('leaseEnd') && (
                        <TableHead className="text-start py-3 px-4 text-sm font-semibold text-gray-700">
                          تاريخ انتهاء الإيجار
                        </TableHead>
                      )}
                      {visibleColumns.includes('status') && (
                        <TableHead className="text-start py-3 px-4 text-sm font-semibold text-gray-700">
                          الحالة
                        </TableHead>
                      )}
                      {visibleColumns.includes('actions') && (
                        <TableHead className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                          الإجراءات
                        </TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                
                  <TableBody>
                    {paginatedRenters.map((renter) => {
                      const statusInfo = getStatusInfo(renter);
                      const getInitials = (name: string) => {
                        const parts = name.trim().split(' ');
                        if (parts.length >= 2) {
                          return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
                        }
                        return name.substring(0, 2).toUpperCase();
                      };

                      const getColorFromName = (name: string) => {
                        const colors = [
                          'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500',
                          'bg-red-500', 'bg-yellow-500', 'bg-indigo-500', 'bg-teal-500'
                        ];
                        const index = name.charCodeAt(0) % colors.length;
                        return colors[index];
                      };

                      return (
                        <TableRow 
                          key={renter.id}
                          className="hover:bg-gray-50 transition-colors border-b border-gray-200"
                          onClick={() => router.push(`/renters/${renter.id}`)}
                        >
                          {/* Renter Column */}
                          {visibleColumns.includes('renter') && (
                            <TableCell className="py-3 px-4 text-start">
                              <div className="flex items-start justify-start gap-2">
                                {renter.profile_picture ? (
                                  <img
                                    src={renter.profile_picture}
                                    alt={renter.name}
                                    className="w-10 h-10 rounded-full object-cover"
                                  />
                                ) : (
                                  <div className={`w-10 h-10 rounded-full ${getColorFromName(renter.name)} flex items-center justify-center text-white font-semibold text-sm`}>
                                    {getInitials(renter.name)}
                                  </div>
                                )}
                                <div className="text-right">
                                  <div className="text-sm font-medium text-gray-900">
                                    {renter.name}
                                  </div>
                                  {renter.active_lease && (
                                    <div className="text-xs text-gray-500 mt-0.5">
                                      الطابق {renter.active_lease.unit.floor_number} - وحدة {renter.active_lease.unit.unit_number}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </TableCell>
                          )}
                          
                          {/* Building Column */}
                          {visibleColumns.includes('building') && (
                            <TableCell className="py-3 px-4 text-start">
                              {renter.active_lease ? (
                                <div className="flex items-start justify-start text-sm text-gray-700">
                                  <Building2 className="w-4 h-4 text-gray-500 ml-2" />
                                  <span className="font-medium">
                                    {renter.active_lease.unit.building_name_ar || renter.active_lease.unit.building_name}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-gray-400 text-sm">غير مؤجر</span>
                              )}
                            </TableCell>
                          )}
                          
                          {/* Lease Start Date */}
                          {visibleColumns.includes('leaseStart') && (
                            <TableCell className="py-3 px-4 text-start">
                              {renter.active_lease ? (
                                <div className="flex items-start justify-start text-sm text-gray-700">
                                  <Calendar className="w-4 h-4 text-gray-500 ml-2" />
                                  <span className="font-medium">
                                    {formatDate(renter.active_lease.lease_start_date)}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-gray-400 text-sm">-</span>
                              )}
                            </TableCell>
                          )}
                          
                          {/* Lease End Date */}
                          {visibleColumns.includes('leaseEnd') && (
                            <TableCell className="py-3 px-4 text-start">
                              {renter.active_lease?.lease_end_date ? (
                                <div className="flex flex-col items-start">
                                  <div className="flex items-start text-sm text-gray-700">
                                    <Calendar className="w-4 h-4 text-gray-500 ml-2" />
                                    <span className="font-medium">
                                      {formatDate(renter.active_lease.lease_end_date)}
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                <span className="text-gray-400 text-sm">-</span>
                              )}
                            </TableCell>
                          )}
                          
                          {/* Status Column */}
                          {visibleColumns.includes('status') && (
                            <TableCell className="py-3 px-4 text-start">
                              <div className="flex flex-col items-start gap-1">
                                <span className={`inline-flex items-start px-2.5 py-1 rounded-full text-xs font-medium  ${statusInfo.color} ${statusInfo.textColor}`}>
                                  {statusInfo.label}
                                </span>
                                {statusInfo.daysLeft !== undefined && statusInfo.daysLeft > 0 && (
                                  <span className="text-xs text-orange-600 font-medium">
                                    ينتهي خلال {statusInfo.daysLeft} يوم
                                  </span>
                                )}
                                {statusInfo.daysLeft !== undefined && statusInfo.daysLeft <= 0 && (
                                  <span className="text-xs text-red-600 font-medium">
                                    
                                  </span>
                                )}
                              </div>
                            </TableCell>
                          )}
                          
                          {/* Actions Column */}
                          {visibleColumns.includes('actions') && (
                            <TableCell className="py-3 px-4 text-center">
                              <div className="flex items-center justify-center gap-2" onClick={(e) => e.stopPropagation()}>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setEditingRenter(renter)}
                                  className="h-8 px-3"
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                {renter.active_lease ? (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setViewingContract(renter.active_lease!.id)}
                                    className="h-8 px-3"
                                  >
                                    <FileText className="w-4 h-4" />
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setAssigningRenter(renter)}
                                    className="h-8 px-3"
                                  >
                                    <User className="w-4 h-4" />
                                  </Button>
                                )}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleDeleteRenter(renter.id, renter.name)}
                                  className="h-8 px-3 text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          )}
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="border-t border-gray-200 px-4 py-3 flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">
                      عرض {((currentPage - 1) * rowsPerPage) + 1} - {Math.min(currentPage * rowsPerPage, filteredRenters.length)} من أصل {filteredRenters.length} مستأجر
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="h-8"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                    
                    <div className="flex items-center gap-1">
                      {/* Show first page */}
                      {currentPage > 2 && totalPages > 4 && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(1)}
                            className="h-8 w-8"
                          >
                            1
                          </Button>
                          {currentPage > 3 && <span className="text-gray-500 px-1">...</span>}
                        </>
                      )}
                      
                      {/* Show pages around current */}
                      {Array.from({ length: totalPages }, (_, i) => i + 1)
                        .filter(page => {
                          if (totalPages <= 5) return true;
                          return Math.abs(page - currentPage) <= 1;
                        })
                        .map(pageNum => (
                          <Button
                            key={pageNum}
                            variant={currentPage === pageNum ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCurrentPage(pageNum)}
                            className="h-8 w-8"
                          >
                            {pageNum}
                          </Button>
                        ))}
                      
                      {/* Show last page */}
                      {currentPage < totalPages - 1 && totalPages > 4 && (
                        <>
                          {currentPage < totalPages - 2 && <span className="text-gray-500 px-1">...</span>}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(totalPages)}
                            className="h-8 w-8"
                          >
                            {totalPages}
                          </Button>
                        </>
                      )}
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="h-8"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    
                    <div className="flex items-center gap-2 mr-4">
                      <span className="text-sm text-gray-600">الذهاب للصفحة</span>
                      <Input
                        type="number"
                        min={1}
                        max={totalPages}
                        value={currentPage}
                        onChange={(e) => {
                          const page = parseInt(e.target.value);
                          if (page >= 1 && page <= totalPages) {
                            setCurrentPage(page);
                          }
                        }}
                        onBlur={(e) => {
                          const page = parseInt(e.target.value);
                          if (!page || page < 1) {
                            e.target.value = currentPage.toString();
                          } else if (page > totalPages) {
                            e.target.value = totalPages.toString();
                            setCurrentPage(totalPages);
                          }
                        }}
                        className="w-16 h-8 text-center"
                      />
                    </div>
                  </div>
                </div>
              )}
            </Card>
          )}
      </div>

      {/* Create/Edit Renter Forms */}
      {showCreateForm && (
        <RenterForm
          onClose={() => setShowCreateForm(false)}
          onSuccess={() => {
            setShowCreateForm(false);
          }}
        />
      )}

      {editingRenter && (
        <RenterForm
          renter={editingRenter}
          onClose={() => setEditingRenter(null)}
          onSuccess={() => {
            setEditingRenter(null);
          }}
        />
      )}

      {assigningRenter && (
        <LeaseForm
          renterId={assigningRenter.id}
          onClose={() => setAssigningRenter(null)}
          onSuccess={() => {
            setAssigningRenter(null);
            // Invalidate building queries to refresh building overview pages
            queryClient.invalidateQueries({ queryKey: ['building'] });
            queryClient.invalidateQueries({ queryKey: ['buildings'] });
          }}
        />
      )}

      {viewingContract && (
        <ContractViewer
          leaseId={viewingContract}
          onClose={() => setViewingContract(null)}
          onEdit={() => {
            setViewingContract(null);
            // Find the renter with this lease and open edit form
            const renterWithLease = renters.find(r => r.active_lease?.id === viewingContract);
            if (renterWithLease) {
              setAssigningRenter(renterWithLease);
            }
          }}
        />
      )}

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={confirm.isOpen}
        onClose={confirm.onCancel}
        onConfirm={confirm.onConfirm}
        title={confirm.title}
        description={confirm.description}
        confirmText={confirm.confirmText}
        cancelText={confirm.cancelText}
        variant={confirm.variant}
        isLoading={deleteRenterMutation.isPending}
      />
      </div>
    </AdminLayout>
  );
}
