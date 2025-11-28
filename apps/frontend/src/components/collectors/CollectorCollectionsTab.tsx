'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState, useEffect } from 'react';
import { collectorApi } from '../../lib/api';
import { Card, CardContent } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Search, Download, Receipt, Building2, User, Calendar, Eye } from 'lucide-react';
import { FullPageLoading } from '../ui/UnifiedLoadingSystem';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import ReceiptPrint from '../collector/ReceiptPrint';
import { PaymentReceipt, UnitWithRenter } from '../../types';
import { useSocket } from '../../hooks/useSocket';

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

    // Payment recorded event
    const unsubscribePayment = on('payment_recorded', (data: any) => {
      console.log('Payment recorded:', data);
      // Only invalidate if it's for this collector and matches the month/year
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

  if (isLoading) {
    return <FullPageLoading text="جاري تحميل الإيصالات..." />;
  }

  const totalAmount = filteredReceipts.reduce((sum: number, r: any) => {
    // Try multiple possible amount fields
    const amount = r.amount ?? r.receipt_data?.amount ?? 0;
    // Convert to number if it's a string
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : Number(amount);
    // Return sum with valid number or 0
    return sum + (isNaN(numAmount) || numAmount === null || numAmount === undefined ? 0 : numAmount);
  }, 0);
  const averageAmount = filteredReceipts.length > 0 && totalAmount > 0 ? Math.round(totalAmount / filteredReceipts.length) : 0;

  const handleViewReceipt = (receipt: any) => {
    const amount = receipt.amount ?? receipt.receipt_data?.amount ?? 0;
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : Number(amount);
    
    // Construct UnitWithRenter object from receipt data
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
      <div className="space-y-4">
        {/* Filters */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder="ابحث عن إيصال..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 h-12 text-sm bg-gray-800 text-white border-gray-600 focus:border-primary touch-target"
            />
          </div>
          <select
            value={buildingFilter}
            onChange={(e) => setBuildingFilter(e.target.value)}
            className="w-full px-4 py-2 bg-gray-800 text-white border border-gray-600 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none touch-target min-h-[44px]"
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
          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-3">
              <div className="text-xs text-gray-400 mb-1">العدد</div>
              <div className="text-lg font-bold text-blue-400">{formatNumber(filteredReceipts.length)}</div>
            </CardContent>
          </Card>
          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-3">
              <div className="text-xs text-gray-400 mb-1">الإجمالي</div>
              <div className="text-lg font-bold text-green-400">
                {formatCurrency(totalAmount)} د.ع
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Receipts Cards */}
        {filteredReceipts.length === 0 ? (
          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-8 text-center">
              <Receipt className="w-16 h-16 mx-auto mb-4 text-gray-500" />
              <h3 className="text-base font-semibold text-white mb-2">
                {searchTerm || buildingFilter !== 'all' ? 'لا توجد نتائج' : 'لا توجد إيصالات'}
              </h3>
              <p className="text-sm text-gray-400">
                {searchTerm || buildingFilter !== 'all'
                  ? 'لم يتم العثور على إيصالات تطابق البحث'
                  : 'لا توجد إيصالات مسجلة لهذا المحصل في الفترة المحددة'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {filteredReceipts.map((receipt: any) => (
              <Card key={receipt.id} className="bg-gray-800/60 border-gray-700/50">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Receipt className="w-4 h-4 text-primary" />
                        <span className="text-sm font-semibold text-white">
                          {receipt.receipt_number}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400">{formatDate(receipt.issued_date)}</p>
                    </div>
                    <div className="text-left">
                      <p className="text-lg font-bold text-green-400">
                        {formatCurrency(receipt.amount || receipt.receipt_data?.amount)} د.ع
                      </p>
                    </div>
                  </div>
                  <div className="space-y-1.5 pt-3 border-t border-gray-700">
                    <div className="flex items-center gap-2 text-sm">
                      <Building2 className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-300">{receipt.building_name_ar}</span>
                    </div>
                    <div className="text-sm text-gray-300">
                      الوحدة: {receipt.unit_number} ({receipt.unit_type_ar})
                    </div>
                    {receipt.renter_name && (
                      <div className="flex items-center gap-2 text-sm">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-300">{receipt.renter_name}</span>
                      </div>
                    )}
                    <div className="text-sm text-gray-400">
                      طريقة الدفع: {receipt.payment_method_ar || receipt.payment_method}
                    </div>
                    <div className="pt-2 mt-2 border-t border-gray-700">
                      <Button
                        onClick={() => handleViewReceipt(receipt)}
                        variant="outline"
                        size="sm"
                        className="w-full h-10 bg-gray-700 hover:bg-gray-600 text-white border-gray-600 touch-target"
                      >
                        <Eye className="w-4 h-4 ml-2" />
                        عرض الإيصال
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Receipt Print Modal */}
        {selectedReceipt && (
          <ReceiptPrint
            receipt={selectedReceipt.receipt}
            unit={selectedReceipt.unit}
            amount={selectedReceipt.amount}
            paymentMethod={selectedReceipt.paymentMethod}
            onClose={() => setSelectedReceipt(null)}
          />
        )}
      </div>
    );
  }

  // Desktop Layout
  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              type="text"
              placeholder="ابحث عن إيصال..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10"
              dir="rtl"
            />
          </div>
          <select
            value={buildingFilter}
            onChange={(e) => setBuildingFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            dir="rtl"
          >
            <option value="all">جميع المباني</option>
            {buildings.map((building) => (
              <option key={building} value={building}>
                {building}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 bg-blue-50 border-blue-200">
          <div className="text-sm text-blue-700 mb-1">إجمالي الإيصالات</div>
          <div className="text-2xl font-bold text-blue-900">{formatNumber(filteredReceipts.length)}</div>
        </Card>
        <Card className="p-4 bg-green-50 border-green-200">
          <div className="text-sm text-green-700 mb-1">إجمالي المبلغ</div>
          <div className="text-2xl font-bold text-green-900">
            {formatCurrency(totalAmount)} دينار
          </div>
        </Card>
        <Card className="p-4 bg-purple-50 border-purple-200">
          <div className="text-sm text-purple-700 mb-1">متوسط المبلغ</div>
          <div className="text-2xl font-bold text-purple-900">
            {formatCurrency(averageAmount)} دينار
          </div>
        </Card>
      </div>

      {/* Receipts Table */}
      {filteredReceipts.length === 0 ? (
        <Card className="p-12 text-center">
          <Receipt className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {searchTerm || buildingFilter !== 'all' ? 'لا توجد نتائج' : 'لا توجد إيصالات'}
          </h3>
          <p className="text-gray-600">
            {searchTerm || buildingFilter !== 'all'
              ? 'لم يتم العثور على إيصالات تطابق البحث'
              : 'لا توجد إيصالات مسجلة لهذا المحصل في الفترة المحددة'}
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                    رقم الإيصال
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                    التاريخ
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                    المبنى
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                    الوحدة
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                    المستأجر
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                    المبلغ
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                    طريقة الدفع
                  </th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredReceipts.map((receipt: any) => (
                  <tr key={receipt.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {receipt.receipt_number}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {formatDate(receipt.issued_date)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Building2 className="w-4 h-4 text-gray-400" />
                        {receipt.building_name_ar}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {receipt.unit_number} ({receipt.unit_type_ar})
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {receipt.renter_name || 'غير محدد'}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-green-700">
                      {formatCurrency(receipt.amount || receipt.receipt_data?.amount)} دينار
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {receipt.payment_method_ar || receipt.payment_method}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <Button
                        onClick={() => handleViewReceipt(receipt)}
                        variant="outline"
                        size="sm"
                        className="h-8"
                      >
                        <Eye className="w-4 h-4 ml-1" />
                        عرض
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Receipt Print Modal */}
      {selectedReceipt && (
        <ReceiptPrint
          receipt={selectedReceipt.receipt}
          unit={selectedReceipt.unit}
          amount={selectedReceipt.amount}
          paymentMethod={selectedReceipt.paymentMethod}
          onClose={() => setSelectedReceipt(null)}
        />
      )}
    </div>
  );
}

