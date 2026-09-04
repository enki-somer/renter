'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collectorApi } from '../../lib/api';
import { Card, CardContent } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { 
  Search, 
  Receipt, 
  Building2, 
  User, 
  Calendar, 
  Eye, 
  TrendingUp, 
  DollarSign,
  FileText,
  Clock
} from 'lucide-react';
import { FullPageLoading } from '../ui/UnifiedLoadingSystem';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import ReceiptPrint from '../collector/ReceiptPrint';
import { PaymentReceipt, UnitWithRenter } from '../../types';
import { useSocket } from '../../hooks/useSocket';
import { 
  MetricTile, 
  SectionCard, 
  FilterChip, 
  DataTable,
  DataTableHeader,
  DataTableRow,
  DataTableCell,
  EmptyState
} from './design-primitives';
import { cn } from '../../lib/utils';

interface CollectorCollectionsTabProps {
  collectorId: string;
  month: number;
  year: number;
}

export default function CollectorCollectionsTab({
  collectorId,
  month,
  year,
}: CollectorCollectionsTabProps) {
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();
  const { socket, isConnected, on } = useSocket();
  const [searchTerm, setSearchTerm] = useState('');
  const [buildingFilter, setBuildingFilter] = useState<string>('all');
  const [selectedReceipt, setSelectedReceipt] = useState<{
    receipt: PaymentReceipt;
    unit: UnitWithRenter;
    amount: number;
    paymentMethod: string;
  } | null>(null);

  const { data: receipts = [], isLoading } = useQuery({
    queryKey: ['collector-receipts', collectorId, month, year],
    queryFn: () => collectorApi.getCollectorReceipts(collectorId, month, year),
  });

  // Set up socket listeners for real-time payment updates
  useEffect(() => {
    if (!socket || !isConnected) return;

    const unsubscribePayment = on('payment_recorded', (data: any) => {
      if (data.collector_id === collectorId && data.month === month && data.year === year) {
        queryClient.invalidateQueries({ queryKey: ['collector-receipts', collectorId, month, year] });
      }
    });

    return () => {
      unsubscribePayment();
    };
  }, [socket, isConnected, on, queryClient, collectorId, month, year]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-IQ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatShortDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-IQ', {
      month: 'short',
      day: 'numeric',
    });
  };

  // Check if date is today, yesterday, or this week
  const getDateGroup = (dateString: string): string => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    if (date.toDateString() === today.toDateString()) return 'اليوم';
    if (date.toDateString() === yesterday.toDateString()) return 'أمس';
    if (date > weekAgo) return 'هذا الأسبوع';
    return 'سابقاً';
  };

  const buildings = useMemo(() => {
    const uniqueBuildings = new Set<string>();
    receipts.forEach((receipt: any) => {
      if (receipt.building_name_ar) {
        uniqueBuildings.add(receipt.building_name_ar);
      }
    });
    return Array.from(uniqueBuildings).sort();
  }, [receipts]);

  const filteredReceipts = useMemo(() => {
    return receipts.filter((receipt: any) => {
      const matchesSearch =
        receipt.receipt_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        receipt.renter_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        receipt.unit_number?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBuilding =
        buildingFilter === 'all' || receipt.building_name_ar === buildingFilter;
      return matchesSearch && matchesBuilding;
    });
  }, [receipts, searchTerm, buildingFilter]);

  // Group receipts by date
  const groupedReceipts = useMemo(() => {
    const groups: { [key: string]: any[] } = {
      'اليوم': [],
      'أمس': [],
      'هذا الأسبوع': [],
      'سابقاً': []
    };

    filteredReceipts.forEach((receipt: any) => {
      const group = getDateGroup(receipt.issued_date);
      groups[group].push(receipt);
    });

    return groups;
  }, [filteredReceipts]);

  if (isLoading) {
    return <FullPageLoading text="جاري تحميل الإيصالات..." />;
  }

  const totalAmount = filteredReceipts.reduce((sum: number, r: any) => {
    const amount = r.amount ?? r.receipt_data?.amount ?? 0;
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : Number(amount);
    return sum + (isNaN(numAmount) ? 0 : numAmount);
  }, 0);
  const averageAmount = filteredReceipts.length > 0 && totalAmount > 0 
    ? Math.round(totalAmount / filteredReceipts.length) 
    : 0;

  const handleViewReceipt = (receipt: any) => {
    const amount = receipt.amount ?? receipt.receipt_data?.amount ?? 0;
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : Number(amount);
    
    const unit: UnitWithRenter = {
      id: receipt.unit_id || '',
      unit_number: receipt.unit_number || '',
      unit_type_ar: receipt.unit_type_ar || '',
      building_name_ar: receipt.building_name_ar || '',
      floor_number: receipt.floor_number,
      renter: receipt.renter_name ? {
        id: receipt.renter_id || '',
        name: receipt.renter_name,
        phone: receipt.renter_phone || '',
      } : undefined,
      lease: receipt.lease_id ? {
        id: receipt.lease_id,
        rent_amount: receipt.rent_amount || 0,
      } : undefined,
    } as UnitWithRenter;

    const paymentReceipt: PaymentReceipt = {
      id: receipt.id,
      payment_id: receipt.payment_id || receipt.id,
      receipt_number: receipt.receipt_number,
      amount: numAmount,
      issued_date: receipt.issued_date,
      collector_name: receipt.collector_name || receipt.collector_name_ar || '',
      collector_name_ar: receipt.collector_name_ar || receipt.collector_name || '',
      receipt_data: receipt.receipt_data || {},
    };

    setSelectedReceipt({
      receipt: paymentReceipt,
      unit,
      amount: numAmount,
      paymentMethod: receipt.payment_method_ar || receipt.payment_method || 'نقدي',
    });
  };

  if (isMobile) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-4"
      >
        {/* Filters */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              type="text"
              placeholder="ابحث عن إيصال..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 h-11 text-sm bg-white text-slate-900 border-slate-200 focus:border-violet-500 rounded-xl"
            />
          </div>
          <select
            value={buildingFilter}
            onChange={(e) => setBuildingFilter(e.target.value)}
            className="w-full px-4 py-2.5 bg-white text-slate-900 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
          >
            <option value="all">جميع المباني</option>
            {buildings.map((building) => (
              <option key={building} value={building}>
                {building}
              </option>
            ))}
          </select>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-2">
          <Card className="bg-slate-800/60 border-slate-700/50">
            <CardContent className="p-3">
              <div className="flex items-center gap-2 mb-1">
                <Receipt className="w-3.5 h-3.5 text-sky-400" />
                <span className="text-[10px] text-slate-400">العدد</span>
              </div>
              <div className="text-lg font-bold text-slate-900 tabular-nums">{formatNumber(filteredReceipts.length)}</div>
            </CardContent>
          </Card>
          <Card className="bg-slate-800/60 border-slate-700/50">
            <CardContent className="p-3">
              <div className="flex items-center gap-2 mb-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[10px] text-slate-400">الإجمالي</span>
              </div>
              <div className="text-lg font-bold text-emerald-400 tabular-nums">
                {formatCurrency(totalAmount)} <span className="text-xs text-slate-400">د.ع</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Receipts Cards */}
        {filteredReceipts.length === 0 ? (
          <Card className="bg-slate-800/60 border-slate-700/50">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-slate-700/50 flex items-center justify-center mx-auto mb-4">
                <Receipt className="w-8 h-8 text-slate-500" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 mb-2">
                {searchTerm || buildingFilter !== 'all' ? 'لا توجد نتائج' : 'لا توجد إيصالات'}
              </h3>
              <p className="text-sm text-slate-400">
                {searchTerm || buildingFilter !== 'all'
                  ? 'لم يتم العثور على إيصالات تطابق البحث'
                  : 'لا توجد إيصالات مسجلة لهذا المحصل في الفترة المحددة'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {filteredReceipts.map((receipt: any, index: number) => (
              <motion.div
                key={receipt.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
              >
                <Card className="bg-slate-800/60 border-slate-700/50 overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Receipt className="w-4 h-4 text-violet-400" />
                          <span className="text-sm font-semibold text-slate-900">
                            {receipt.receipt_number}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">{formatDate(receipt.issued_date)}</p>
                      </div>
                      <div className="text-left">
                        <p className="text-lg font-bold text-emerald-400 tabular-nums">
                          {formatCurrency(receipt.amount || receipt.receipt_data?.amount)}
                          <span className="text-xs text-slate-400 mr-1">د.ع</span>
                        </p>
                      </div>
                    </div>
                    <div className="space-y-1.5 pt-3 border-t border-slate-700">
                      <div className="flex items-center gap-2 text-sm">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-slate-300">{receipt.building_name_ar}</span>
                      </div>
                      <div className="text-sm text-slate-300">
                        الوحدة: {receipt.unit_number} ({receipt.unit_type_ar})
                      </div>
                      {receipt.renter_name && (
                        <div className="flex items-center gap-2 text-sm">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-slate-300">{receipt.renter_name}</span>
                        </div>
                      )}
                      <div className="pt-2 mt-2 border-t border-slate-700">
                        <Button
                          onClick={() => handleViewReceipt(receipt)}
                          variant="outline"
                          size="sm"
                          className="w-full h-10 bg-white hover:bg-slate-50 text-slate-800 border-slate-200"
                        >
                          <Eye className="w-4 h-4 ml-2" />
                          عرض الإيصال
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {selectedReceipt && (
          <ReceiptPrint
            receipt={selectedReceipt.receipt}
            unit={selectedReceipt.unit}
            amount={selectedReceipt.amount}
            paymentMethod={selectedReceipt.paymentMethod}
            onClose={() => setSelectedReceipt(null)}
          />
        )}
      </motion.div>
    );
  }

  // Desktop Layout
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header with search and metrics */}
      <SectionCard
        title="الإيصالات"
        description="استعرض التحصيلات مع البحث والتصفية"
        icon={<Receipt className="w-5 h-5" />}
      >
        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input
              type="text"
              placeholder="ابحث برقم الإيصال، اسم المستأجر، أو رقم الوحدة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 bg-white border-slate-200 focus:border-violet-300 rounded-xl"
              dir="rtl"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <FilterChip 
              active={buildingFilter === 'all'} 
              onClick={() => setBuildingFilter('all')}
              count={receipts.length}
            >
              جميع المباني
            </FilterChip>
            {buildings.map((building) => (
              <FilterChip 
                key={building} 
                active={buildingFilter === building} 
                onClick={() => setBuildingFilter(building)}
              >
                {building}
              </FilterChip>
            ))}
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MetricTile
            label="إجمالي الإيصالات"
            value={formatNumber(filteredReceipts.length)}
            icon={<Receipt className="w-5 h-5" />}
            tone="info"
            size="sm"
          />
          <MetricTile
            label="إجمالي المبلغ"
            value={`${formatCurrency(totalAmount)} د.ع`}
            icon={<DollarSign className="w-5 h-5" />}
            tone="success"
            size="sm"
          />
          <MetricTile
            label="متوسط المبلغ"
            value={`${formatCurrency(averageAmount)} د.ع`}
            icon={<TrendingUp className="w-5 h-5" />}
            tone="accent"
            size="sm"
          />
        </div>
      </SectionCard>

      {/* Receipts Table */}
      {filteredReceipts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <EmptyState
            icon={<Receipt className="w-10 h-10" />}
            title={searchTerm || buildingFilter !== 'all' ? 'لا توجد نتائج' : 'لا توجد إيصالات'}
            description={
              searchTerm || buildingFilter !== 'all'
                ? 'لم يتم العثور على إيصالات تطابق البحث'
                : 'لا توجد إيصالات مسجلة لهذا المحصل في الفترة المحددة'
            }
          />
        </motion.div>
      ) : (
        <>
          {/* Grouped receipts */}
          {Object.entries(groupedReceipts).map(([group, groupReceipts]) => {
            if (groupReceipts.length === 0) return null;
            
            return (
              <motion.div
                key={group}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <SectionCard
                  title={group}
                  description={`${groupReceipts.length} إيصال`}
                  icon={<Calendar className="w-5 h-5" />}
                  collapsible
                  defaultCollapsed={group === 'سابقاً'}
                >
                  <DataTable>
                    <DataTableHeader>
                      <tr>
                        <DataTableCell header>رقم الإيصال</DataTableCell>
                        <DataTableCell header>التاريخ</DataTableCell>
                        <DataTableCell header>المبنى</DataTableCell>
                        <DataTableCell header>الوحدة</DataTableCell>
                        <DataTableCell header>المستأجر</DataTableCell>
                        <DataTableCell header>المبلغ</DataTableCell>
                        <DataTableCell header>طريقة الدفع</DataTableCell>
                        <DataTableCell header className="w-20">&nbsp;</DataTableCell>
                      </tr>
                    </DataTableHeader>
                    <tbody className="divide-y divide-slate-100">
                      {groupReceipts.map((receipt: any, index: number) => (
                        <DataTableRow 
                          key={receipt.id}
                          onClick={() => handleViewReceipt(receipt)}
                        >
                          <DataTableCell>
                            <span className="font-semibold text-slate-900">{receipt.receipt_number}</span>
                          </DataTableCell>
                          <DataTableCell>{formatShortDate(receipt.issued_date)}</DataTableCell>
                          <DataTableCell>
                            <div className="flex items-center gap-1.5">
                              <Building2 className="w-3.5 h-3.5 text-slate-400" />
                              {receipt.building_name_ar}
                            </div>
                          </DataTableCell>
                          <DataTableCell>
                            {receipt.unit_number} <span className="text-slate-400">({receipt.unit_type_ar})</span>
                          </DataTableCell>
                          <DataTableCell>
                            {receipt.renter_name || <span className="text-slate-400">غير محدد</span>}
                          </DataTableCell>
                          <DataTableCell>
                            <span className="font-semibold text-emerald-700 tabular-nums">
                              {formatCurrency(receipt.amount || receipt.receipt_data?.amount)} د.ع
                            </span>
                          </DataTableCell>
                          <DataTableCell>
                            {receipt.payment_method_ar || receipt.payment_method}
                          </DataTableCell>
                          <DataTableCell>
                            <Button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewReceipt(receipt);
                              }}
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 hover:bg-violet-50 hover:text-violet-600"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </DataTableCell>
                        </DataTableRow>
                      ))}
                    </tbody>
                  </DataTable>
                </SectionCard>
              </motion.div>
            );
          })}
        </>
      )}

      {selectedReceipt && (
        <ReceiptPrint
          receipt={selectedReceipt.receipt}
          unit={selectedReceipt.unit}
          amount={selectedReceipt.amount}
          paymentMethod={selectedReceipt.paymentMethod}
          onClose={() => setSelectedReceipt(null)}
        />
      )}
    </motion.div>
  );
}
