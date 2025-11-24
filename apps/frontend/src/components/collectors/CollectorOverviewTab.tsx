'use client';

import { useQuery } from '@tanstack/react-query';
import { Collector } from '../../types';
import { collectorApi } from '../../lib/api';
import { Card, CardContent } from '../ui/card';
import { DollarSign, TrendingUp, Building2, FileText, CheckCircle, Clock } from 'lucide-react';
import { FullPageLoading } from '../ui/UnifiedLoadingSystem';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { formatCurrency, formatNumber } from '../../utils/formatters';

interface CollectorOverviewTabProps {
  collector: Collector;
  month: number;
  year: number;
}

export default function CollectorOverviewTab({
  collector,
  month,
  year,
}: CollectorOverviewTabProps) {
  const isMobile = useIsMobile();
  const { data: stats } = useQuery({
    queryKey: ['collector-stats', collector.id, month, year],
    queryFn: () => collectorApi.getStats(collector.id, month, year),
  });

  const expectedCollection = collector.total_expected_collection || 0;
  const collectedAmount = stats?.total_collections_amount || 0;
  const remainingAmount = expectedCollection - collectedAmount;
  const collectionRate = expectedCollection > 0 ? (collectedAmount / expectedCollection) * 100 : 0;
  const collectionCount = stats?.total_collections_count || 0;

  if (isMobile) {
    return (
      <div className="space-y-4">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 mb-1">المتوقع</p>
                  <p className="text-lg font-bold text-blue-400">{formatCurrency(expectedCollection)}</p>
                  <p className="text-xs text-gray-500 mt-1">د.ع</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 mb-1">المحصّل</p>
                  <p className="text-lg font-bold text-green-400">{formatCurrency(collectedAmount)}</p>
                  <p className="text-xs text-gray-500 mt-1">د.ع</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 mb-1">المتبقي</p>
                  <p className="text-lg font-bold text-yellow-400">{formatCurrency(remainingAmount)}</p>
                  <p className="text-xs text-gray-500 mt-1">د.ع</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-yellow-500/20 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-yellow-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 mb-1">النسبة</p>
                  <p className="text-lg font-bold text-purple-400">{collectionRate.toFixed(1)}%</p>
                  <p className="text-xs text-gray-500 mt-1">تحصيل</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Collection Progress */}
        <Card className="bg-gray-800/60 border-gray-700/50">
          <CardContent className="p-4">
            <h3 className="text-base font-bold text-white mb-3">تقدم التحصيل</h3>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">نسبة الإنجاز</span>
                  <span className="text-sm font-semibold text-white">
                    {collectionRate.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      collectionRate >= 100
                        ? 'bg-green-500'
                        : collectionRate >= 80
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(collectionRate, 100)}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-gray-700">
                <div className="text-center">
                  <div className="text-xl font-bold text-white">{formatNumber(collectionCount)}</div>
                  <div className="text-xs text-gray-400">التحصيلات</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-white">
                    {formatNumber(collector.buildings?.length || 0)}
                  </div>
                  <div className="text-xs text-gray-400">المباني</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-white">
                    {formatNumber(collector.units?.length || 0)}
                  </div>
                  <div className="text-xs text-gray-400">الوحدات</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Info */}
        <div className="space-y-3">
          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Building2 className="w-5 h-5 text-primary" />
                <h3 className="text-base font-bold text-white">المباني المخصصة</h3>
              </div>
              {collector.buildings && collector.buildings.length > 0 ? (
                <div className="space-y-2">
                  {collector.buildings.map((building) => (
                    <div
                      key={building.id}
                      className="p-2 bg-gray-700/50 rounded-lg border border-gray-600"
                    >
                      <div className="font-medium text-white text-sm">{building.name_ar}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-sm">لا توجد مباني مخصصة</p>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gray-800/60 border-gray-700/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-5 h-5 text-primary" />
                <h3 className="text-base font-bold text-white">معلومات المحصل</h3>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">اسم المستخدم:</span>
                  <span className="font-medium text-white">{collector.username}</span>
                </div>
                {collector.phone && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">الهاتف:</span>
                    <span className="font-medium text-white" dir="ltr">
                      {collector.phone}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">الحالة:</span>
                  <span
                    className={`font-medium ${
                      collector.status === 'active' ? 'text-green-400' : 'text-gray-400'
                    }`}
                  >
                    {collector.status === 'active' ? 'نشط' : 'غير نشط'}
                  </span>
                </div>
                {collector.owners && collector.owners.length > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">المالكون:</span>
                    <span className="font-medium text-white text-left">
                      {collector.owners.map((o) => o.name).join('، ')}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Desktop Layout
  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm text-blue-700 font-medium">المتوقع</span>
          </div>
          <h3 className="text-2xl font-bold text-blue-900">
            {formatCurrency(expectedCollection)} دينار
          </h3>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm text-green-700 font-medium">المحصّل</span>
          </div>
          <h3 className="text-2xl font-bold text-green-900">
            {formatCurrency(collectedAmount)} دينار
          </h3>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm text-orange-700 font-medium">المتبقي</span>
          </div>
          <h3 className="text-2xl font-bold text-orange-900">
            {formatCurrency(remainingAmount)} دينار
          </h3>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm text-purple-700 font-medium">نسبة التحصيل</span>
          </div>
          <h3 className="text-2xl font-bold text-purple-900">
            {collectionRate.toFixed(1)}%
          </h3>
        </Card>
      </div>

      {/* Collection Progress */}
      <Card className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">تقدم التحصيل</h3>
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">نسبة الإنجاز</span>
              <span className="text-sm font-semibold text-gray-900">
                {collectionRate.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  collectionRate >= 100
                    ? 'bg-green-500'
                    : collectionRate >= 80
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
                }`}
                style={{ width: `${Math.min(collectionRate, 100)}%` }}
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{formatNumber(collectionCount)}</div>
              <div className="text-sm text-gray-600">عدد التحصيلات</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {formatNumber(collector.buildings?.length || 0)}
              </div>
              <div className="text-sm text-gray-600">عدد المباني</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {formatNumber(collector.units?.length || 0)}
              </div>
              <div className="text-sm text-gray-600">عدد الوحدات</div>
            </div>
          </div>
        </div>
      </Card>

      {/* Quick Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Building2 className="w-6 h-6 text-primary" />
            <h3 className="text-lg font-bold text-gray-900">المباني المخصصة</h3>
          </div>
          {collector.buildings && collector.buildings.length > 0 ? (
            <div className="space-y-2">
              {collector.buildings.map((building) => (
                <div
                  key={building.id}
                  className="p-3 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="font-medium text-gray-900">{building.name_ar}</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">لا توجد مباني مخصصة</p>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="w-6 h-6 text-primary" />
            <h3 className="text-lg font-bold text-gray-900">معلومات المحصل</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">اسم المستخدم:</span>
              <span className="font-medium text-gray-900">{collector.username}</span>
            </div>
            {collector.phone && (
              <div className="flex justify-between">
                <span className="text-gray-600">الهاتف:</span>
                <span className="font-medium text-gray-900" dir="ltr">
                  {collector.phone}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-600">الحالة:</span>
              <span
                className={`font-medium ${
                  collector.status === 'active' ? 'text-green-600' : 'text-gray-600'
                }`}
              >
                {collector.status === 'active' ? 'نشط' : 'غير نشط'}
              </span>
            </div>
            {collector.owners && collector.owners.length > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-600">المالكون:</span>
                <span className="font-medium text-gray-900">
                  {collector.owners.map((o) => o.name).join('، ')}
                </span>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

