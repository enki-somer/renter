'use client';

import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { collectorApi } from '../../lib/api';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Search, Download, Receipt, Building2, User, Calendar } from 'lucide-react';
import { FullPageLoading } from '../ui/UnifiedLoadingSystem';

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
  const [searchTerm, setSearchTerm] = useState('');
  const [buildingFilter, setBuildingFilter] = useState<string>('all');

  const { data: receipts = [], isLoading } = useQuery({
    queryKey: ['collector-receipts', collectorId, month, year],
    queryFn: () => collectorApi.getCollectorReceipts(collectorId, month, year),
  });

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return '0';
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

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
          <div className="text-2xl font-bold text-blue-900">{filteredReceipts.length}</div>
        </Card>
        <Card className="p-4 bg-green-50 border-green-200">
          <div className="text-sm text-green-700 mb-1">إجمالي المبلغ</div>
          <div className="text-2xl font-bold text-green-900">
            {formatCurrency(
              filteredReceipts.reduce((sum: number, r: any) => sum + (r.amount || 0), 0)
            )}{' '}
            دينار
          </div>
        </Card>
        <Card className="p-4 bg-purple-50 border-purple-200">
          <div className="text-sm text-purple-700 mb-1">متوسط المبلغ</div>
          <div className="text-2xl font-bold text-purple-900">
            {formatCurrency(
              filteredReceipts.length > 0
                ? filteredReceipts.reduce((sum: number, r: any) => sum + (r.amount || 0), 0) /
                    filteredReceipts.length
                : 0
            )}{' '}
            دينار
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
                      {formatCurrency(receipt.amount)} دينار
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {receipt.payment_method_ar || receipt.payment_method}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

