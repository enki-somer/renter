'use client';

import { useMemo } from 'react';
import { Search, User, DollarSign, TrendingUp, CheckCircle, XCircle, Trash2, Edit, Building2 } from 'lucide-react';
import { Collector } from '../../types';
import { Input } from '../ui/input';
import { Button } from '../ui/button';

interface CollectorMasterListProps {
  collectors: Collector[];
  selectedCollectorId: string | null;
  onSelectCollector: (collectorId: string) => void;
  onEditCollector: (collector: Collector) => void;
  onDeleteCollector: (collector: Collector) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  selectedMonth: number;
  selectedYear: number;
}

export default function CollectorMasterList({
  collectors,
  selectedCollectorId,
  onSelectCollector,
  onEditCollector,
  onDeleteCollector,
  searchTerm,
  onSearchChange,
  selectedMonth,
  selectedYear,
}: CollectorMasterListProps) {
  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return '0';
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  const filteredCollectors = useMemo(() => {
    return collectors.filter((collector) =>
      collector.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      collector.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      collector.phone?.includes(searchTerm) ||
      collector.buildings?.some((b) => b.name_ar.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [collectors, searchTerm]);

  const calculateCollectionRate = (collector: Collector): number => {
    if (!collector.total_expected_collection || collector.total_expected_collection === 0) {
      return 0;
    }
    const collected = collector.total_collections_amount || 0;
    return (collected / collector.total_expected_collection) * 100;
  };

  return (
    <div className="w-full md:w-96 flex flex-col h-full bg-gradient-to-b from-white to-gray-50 border-r border-gray-200 shadow-sm">
      {/* Search Header */}
      <div className="p-5 border-b border-gray-200 bg-white">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder="ابحث عن محصل..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pr-10 bg-gray-50 border-gray-200 focus:bg-white"
            dir="rtl"
          />
        </div>
        <div className="mt-3 text-sm text-gray-500 text-center font-medium">
          {filteredCollectors.length} من {collectors.length} محصل
        </div>
      </div>

      {/* Collectors List */}
      <div className="flex-1 overflow-y-auto p-3">
        {filteredCollectors.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <User className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">لا توجد نتائج</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredCollectors.map((collector) => {
              const isSelected = collector.id === selectedCollectorId;
              const collectionRate = calculateCollectionRate(collector);
              const isOverTarget = collectionRate >= 100;
              const isNearTarget = collectionRate >= 80;

              return (
                <div
                  key={collector.id}
                  className={`group relative bg-white rounded-xl border-2 transition-all duration-200 cursor-pointer hover:shadow-lg ${
                    isSelected 
                      ? 'border-primary shadow-md bg-primary/5' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => onSelectCollector(collector.id)}
                >
                  <div className="p-4">
                    <div className="flex items-start gap-3">
                      {/* Avatar */}
                      <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm transition-all ${
                        isSelected 
                          ? 'bg-gradient-to-br from-primary to-primary/80 text-white scale-105' 
                          : 'bg-gradient-to-br from-gray-100 to-gray-200 text-gray-600 group-hover:scale-105'
                      }`}>
                        <User className="w-7 h-7" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className={`font-bold text-base truncate ${
                            isSelected ? 'text-primary' : 'text-gray-900'
                          }`}>
                            {collector.name}
                          </h3>
                          <span
                            className={`text-xs px-2.5 py-1 rounded-full flex items-center font-medium ${
                              collector.status === 'active'
                                ? 'bg-green-100 text-green-700 border border-green-200'
                                : 'bg-gray-100 text-gray-600 border border-gray-200'
                            }`}
                          >
                            {collector.status === 'active' ? (
                              <CheckCircle className="w-3 h-3 ml-1" />
                            ) : (
                              <XCircle className="w-3 h-3 ml-1" />
                            )}
                            {collector.status === 'active' ? 'نشط' : 'غير نشط'}
                          </span>
                        </div>

                        {/* Stats */}
                        <div className="space-y-1.5 mt-3">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600 flex items-center gap-1.5">
                              <DollarSign className="w-3.5 h-3.5 text-green-600" />
                              محصّل:
                            </span>
                            <span className="font-bold text-green-700">
                              {formatCurrency(collector.total_collections_amount)} د.ع
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600 flex items-center gap-1.5">
                              <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
                              متوقع:
                            </span>
                            <span className="font-bold text-blue-700">
                              {formatCurrency(collector.total_expected_collection)} د.ع
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-xs mt-2 pt-2 border-t border-gray-100">
                            <span className="text-gray-500 font-medium">نسبة التحصيل:</span>
                            <span
                              className={`font-bold text-sm ${
                                isOverTarget
                                  ? 'text-green-600'
                                  : isNearTarget
                                  ? 'text-yellow-600'
                                  : 'text-red-600'
                              }`}
                            >
                              {collectionRate.toFixed(1)}%
                            </span>
                          </div>
                        </div>

                        {/* Buildings count */}
                        {collector.buildings && collector.buildings.length > 0 && (
                          <div className="mt-2 flex items-center gap-1 text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-md w-fit">
                            <Building2 className="w-3 h-3" />
                            {collector.buildings.length} مبنى
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="absolute top-3 left-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditCollector(collector);
                      }}
                      className="h-7 w-7 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-50 shadow-sm"
                      title="تعديل المحصل"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteCollector(collector);
                      }}
                      className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 shadow-sm"
                      title="حذف المحصل"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

