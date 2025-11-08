'use client';

import { useMemo } from 'react';
import { Search, User, DollarSign, TrendingUp, CheckCircle, XCircle, Trash2 } from 'lucide-react';
import { Collector } from '../../types';
import { Input } from '../ui/input';
import { Button } from '../ui/button';

interface CollectorMasterListProps {
  collectors: Collector[];
  selectedCollectorId: string | null;
  onSelectCollector: (collectorId: string) => void;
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
    <div className="w-full md:w-80 flex flex-col h-full bg-white border-r border-gray-200">
      {/* Search Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder="ابحث عن محصل..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pr-10"
            dir="rtl"
          />
        </div>
        <div className="mt-2 text-sm text-gray-500 text-center">
          {filteredCollectors.length} من {collectors.length} محصل
        </div>
      </div>

      {/* Collectors List */}
      <div className="flex-1 overflow-y-auto">
        {filteredCollectors.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <User className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">لا توجد نتائج</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredCollectors.map((collector) => {
              const isSelected = collector.id === selectedCollectorId;
              const collectionRate = calculateCollectionRate(collector);
              const isOverTarget = collectionRate >= 100;
              const isNearTarget = collectionRate >= 80;

              return (
                <div
                  key={collector.id}
                  className={`w-full text-right p-4 hover:bg-gray-50 transition-colors ${
                    isSelected ? 'bg-primary/5 border-r-4 border-primary' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => onSelectCollector(collector.id)}
                      className="flex-1 flex items-start gap-3 text-right"
                    >
                      {/* Avatar */}
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                        isSelected 
                          ? 'bg-primary text-white' 
                          : 'bg-gradient-to-br from-gray-100 to-gray-200 text-gray-600'
                      }`}>
                        <User className="w-6 h-6" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className={`font-semibold truncate ${
                          isSelected ? 'text-primary' : 'text-gray-900'
                        }`}>
                          {collector.name}
                        </h3>
                        <span
                          className={`text-xs px-2 py-1 rounded-full flex items-center ${
                            collector.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-600'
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
                      <div className="space-y-1 mt-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600 flex items-center gap-1">
                            <DollarSign className="w-3 h-3" />
                            محصّل:
                          </span>
                          <span className="font-semibold text-green-700">
                            {formatCurrency(collector.total_collections_amount)} دينار
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600 flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            متوقع:
                          </span>
                          <span className="font-semibold text-blue-700">
                            {formatCurrency(collector.total_expected_collection)} دينار
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs mt-2">
                          <span className="text-gray-500">نسبة التحصيل:</span>
                          <span
                            className={`font-bold ${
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
                        <div className="mt-2 text-xs text-gray-500">
                          {collector.buildings.length} مبنى
                        </div>
                      )}
                    </div>
                  </button>

                  {/* Delete Button */}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteCollector(collector);
                    }}
                    className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                    title="حذف المحصل"
                  >
                    <Trash2 className="w-4 h-4" />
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

