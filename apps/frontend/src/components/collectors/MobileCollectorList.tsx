'use client';

import { useMemo, useState } from 'react';
import { Search, User, DollarSign, TrendingUp, TrendingDown, Package, CheckCircle, XCircle, Trash2, Edit, Building2, Phone } from 'lucide-react';
import { Collector } from '../../types';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { formatCurrency, formatNumber } from '../../utils/formatters';

interface MobileCollectorListProps {
  collectors: Collector[];
  selectedCollectorId: string | null;
  onSelectCollector: (collectorId: string) => void;
  onDeleteCollector: (collector: Collector) => void;
  onEditCollector: (collector: Collector) => void;
  onManageBuildings: (collector: Collector) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  selectedMonth: number;
  selectedYear: number;
  onAddClick: () => void;
}

export default function MobileCollectorList({
  collectors,
  selectedCollectorId,
  onSelectCollector,
  onDeleteCollector,
  onEditCollector,
  onManageBuildings,
  searchTerm,
  onSearchChange,
  selectedMonth,
  selectedYear,
  onAddClick,
}: MobileCollectorListProps) {
  const [swipeState, setSwipeState] = useState<{ [key: string]: { startX: number; currentX: number } }>({});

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

  // Calculate overall stats
  const overallStats = useMemo(() => {
    const totalExpected = collectors.reduce((sum, c) => sum + (c.total_expected_collection || 0), 0);
    const totalCollected = collectors.reduce((sum, c) => sum + (c.total_collections_amount || 0), 0);
    const totalRemaining = totalExpected - totalCollected;
    const totalCount = collectors.reduce((sum, c) => sum + (c.total_collections_count || 0), 0);
    return { totalExpected, totalCollected, totalRemaining, totalCount };
  }, [collectors]);

  // Swipe gesture handlers
  const handleTouchStart = (e: React.TouchEvent, collectorId: string) => {
    const touch = e.touches[0];
    setSwipeState(prev => ({
      ...prev,
      [collectorId]: { startX: touch.clientX, currentX: touch.clientX }
    }));
  };

  const handleTouchMove = (e: React.TouchEvent, collectorId: string) => {
    const touch = e.touches[0];
    setSwipeState(prev => ({
      ...prev,
      [collectorId]: { ...prev[collectorId], currentX: touch.clientX }
    }));
  };

  const handleTouchEnd = (collector: Collector, collectorId: string) => {
    const swipe = swipeState[collectorId];
    if (!swipe) return;

    const deltaX = swipe.currentX - swipe.startX;
    const threshold = 50;

    if (Math.abs(deltaX) > threshold) {
      if (deltaX < 0) {
        // Swipe left - Edit
        onEditCollector(collector);
      } else {
        // Swipe right - Manage Buildings
        onManageBuildings(collector);
      }
    }

    // Reset swipe state
    setSwipeState(prev => {
      const newState = { ...prev };
      delete newState[collectorId];
      return newState;
    });
  };

  const getStatusBadge = (status: 'active' | 'inactive') => {
    if (status === 'active') {
      return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-500/20 text-green-400 border border-green-500/30 flex items-center gap-1">
        <CheckCircle className="w-3 h-3" />
        نشط
      </span>;
    }
    return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-500/20 text-gray-400 border border-gray-500/30 flex items-center gap-1">
      <XCircle className="w-3 h-3" />
      غير نشط
    </span>;
  };

  return (
    <div className="flex-1 overflow-y-auto mobile-scroll">
      {/* Stats Cards */}
      <div className="p-4 pb-0">
        <div className="grid grid-cols-2 gap-3 mb-4">
          <Card className="bg-gradient-to-br from-gray-800/80 to-gray-800/60 border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 mb-1 font-medium">المحصل</p>
                  <p className="text-lg font-bold text-green-400">{formatCurrency(overallStats.totalCollected)}</p>
                  <p className="text-xs text-gray-500 mt-1">د.ع</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center shadow-lg shadow-green-500/20">
                  <DollarSign className="w-6 h-6 text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-gray-800/80 to-gray-800/60 border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 mb-1 font-medium">المتوقع</p>
                  <p className="text-lg font-bold text-white">{formatCurrency(overallStats.totalExpected)}</p>
                  <p className="text-xs text-gray-500 mt-1">د.ع</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <TrendingUp className="w-6 h-6 text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-gray-800/80 to-gray-800/60 border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 mb-1 font-medium">المتبقي</p>
                  <p className="text-lg font-bold text-yellow-400">{formatCurrency(overallStats.totalRemaining)}</p>
                  <p className="text-xs text-gray-500 mt-1">د.ع</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-yellow-500/20 flex items-center justify-center shadow-lg shadow-yellow-500/20">
                  <TrendingDown className="w-6 h-6 text-yellow-400" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-gray-800/80 to-gray-800/60 border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 mb-1 font-medium">العدد</p>
                  <p className="text-lg font-bold text-white">{formatNumber(overallStats.totalCount)}</p>
                  <p className="text-xs text-gray-500 mt-1">تحصيل</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center shadow-lg shadow-purple-500/20">
                  <Package className="w-6 h-6 text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-4 pb-3">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 z-10" />
          <Input
            type="text"
            placeholder="بحث بالاسم، اسم المستخدم، أو الهاتف..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pr-10 h-12 text-sm bg-gray-800/80 text-white border-gray-600 focus:border-primary focus:ring-2 focus:ring-primary/20 touch-target transition-all duration-200 hover:border-gray-500"
          />
        </div>
        <p className="text-xs text-gray-400 mt-2 text-center font-medium">
          {formatNumber(filteredCollectors.length)} من {formatNumber(collectors.length)} محصل
        </p>
      </div>

      {/* Collectors List */}
      <div className="px-3 pb-4 space-y-3">
        {filteredCollectors.length === 0 ? (
          <div className="text-center text-gray-400 py-16 animate-fade-in">
            <div className="w-20 h-20 rounded-full bg-gray-800/60 flex items-center justify-center mx-auto mb-4">
              <User className="w-10 h-10 text-gray-500" />
            </div>
            <p className="text-base font-semibold text-white mb-1">لا توجد نتائج</p>
            <p className="text-sm text-gray-500">جرب تغيير البحث</p>
          </div>
        ) : (
          filteredCollectors.map((collector, index) => {
            const collectorId = collector.id;
            const swipe = swipeState[collectorId];
            const swipeOffset = swipe ? swipe.currentX - swipe.startX : 0;
            const maxSwipe = 80;
            const clampedOffset = Math.max(-maxSwipe, Math.min(maxSwipe, swipeOffset));
            const collectionRate = calculateCollectionRate(collector);
            const isSelected = collector.id === selectedCollectorId;

            return (
              <div
                key={collectorId}
                onTouchStart={(e) => handleTouchStart(e, collectorId)}
                onTouchMove={(e) => handleTouchMove(e, collectorId)}
                onTouchEnd={() => handleTouchEnd(collector, collectorId)}
                className={`bg-gradient-to-br from-gray-800/80 to-gray-800/60 border rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 relative overflow-hidden touch-target active:scale-[0.98] ${
                  isSelected ? 'border-blue-500/50 border-2 shadow-blue-500/20' : 'border-gray-700/50 hover:border-gray-600'
                }`}
                style={{
                  transform: swipeOffset !== 0 ? `translateX(${clampedOffset}px)` : undefined,
                  transition: swipeOffset === 0 ? 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), all 0.3s' : 'transform 0.1s linear',
                  animationDelay: `${index * 50}ms`
                }}
              >
                {/* Swipe indicators */}
                {swipeOffset < -30 && (
                  <div className="absolute left-0 top-0 bottom-0 w-20 bg-blue-500/30 backdrop-blur-sm flex items-center justify-center text-blue-400 rounded-r-2xl transition-opacity duration-200">
                    <Edit className="w-6 h-6" />
                  </div>
                )}
                {swipeOffset > 30 && (
                  <div className="absolute right-0 top-0 bottom-0 w-20 bg-green-500/30 backdrop-blur-sm flex items-center justify-center text-green-400 rounded-l-2xl transition-opacity duration-200">
                    <Building2 className="w-6 h-6" />
                  </div>
                )}

                <div className="flex items-start gap-3">
                  {/* Avatar */}
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg transition-all duration-300 ${
                    isSelected
                      ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white ring-2 ring-blue-500/50'
                      : 'bg-gradient-to-br from-gray-700 to-gray-600 text-gray-300'
                  }`}>
                    <User className="w-7 h-7" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <h3 className={`text-base font-bold mb-1 truncate ${
                          isSelected ? 'text-blue-400' : 'text-white'
                        }`}>
                          {collector.name}
                        </h3>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm text-gray-300">{collector.username}</span>
                          {collector.phone && (
                            <>
                              <span className="text-gray-500">-</span>
                              <a href={`tel:${collector.phone}`} className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors">
                                <Phone className="w-3 h-3" />
                                {collector.phone}
                              </a>
                            </>
                          )}
                        </div>
                      </div>
                      {getStatusBadge(collector.status)}
                    </div>

                    {/* Stats */}
                    <div className="space-y-1.5 mt-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400 flex items-center gap-1">
                          <DollarSign className="w-3.5 h-3.5" />
                          محصّل:
                        </span>
                        <span className="font-semibold text-green-400">
                          {formatCurrency(collector.total_collections_amount ?? 0)} د.ع
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400 flex items-center gap-1">
                          <TrendingUp className="w-3.5 h-3.5" />
                          متوقع:
                        </span>
                        <span className="font-semibold text-white">
                          {formatCurrency(collector.total_expected_collection ?? 0)} د.ع
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs mt-2">
                        <span className="text-gray-500">نسبة التحصيل:</span>
                        <span className={`font-bold ${
                          collectionRate >= 100
                            ? 'text-green-400'
                            : collectionRate >= 80
                            ? 'text-yellow-400'
                            : 'text-red-400'
                        }`}>
                          {collectionRate.toFixed(1)}%
                        </span>
                      </div>
                      {collector.buildings && collector.buildings.length > 0 && (
                        <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
                          <Building2 className="w-3 h-3" />
                          {formatNumber(collector.buildings.length)} مبنى
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-700/50">
                      <Button
                        onClick={() => onSelectCollector(collector.id)}
                        size="sm"
                        className="flex-1 h-11 bg-primary hover:bg-primary/90 text-white text-sm font-semibold touch-target transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg shadow-primary/20"
                      >
                        عرض التفاصيل
                      </Button>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteCollector(collector);
                        }}
                        variant="ghost"
                        size="sm"
                        className="h-11 w-11 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10 touch-target transition-all duration-300 hover:scale-110 active:scale-95 rounded-xl"
                        title="حذف المحصل"
                      >
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}


