'use client';

import { useQuery } from '@tanstack/react-query';
import { collectorApi } from '../../lib/api';
import { Card } from '../ui/card';
import { Building2, DollarSign, TrendingUp, TrendingDown, CheckCircle } from 'lucide-react';
import { FullPageLoading } from '../ui/UnifiedLoadingSystem';
import { BuildingStats } from '../../types';

interface CollectorBuildingsTabProps {
  collectorId: string;
  month: number;
  year: number;
}

export default function CollectorBuildingsTab({
  collectorId,
  month,
  year,
}: CollectorBuildingsTabProps) {
  const { data: buildingStats = [], isLoading } = useQuery<BuildingStats[]>({
    queryKey: ['collector-building-stats', collectorId, month, year],
    queryFn: () => collectorApi.getCollectorBuildingStats(collectorId, month, year),
  });

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return '0';
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  };

  if (isLoading) {
    return <FullPageLoading text="جاري تحميل إحصائيات المباني..." />;
  }

  const totalExpected = buildingStats.reduce((sum, stat) => sum + stat.expected_rent, 0);
  const totalCollected = buildingStats.reduce((sum, stat) => sum + stat.collected_amount, 0);
  const totalExpenses = buildingStats.reduce((sum, stat) => sum + stat.expenses, 0);
  const totalNetRevenue = buildingStats.reduce((sum, stat) => sum + stat.net_revenue, 0);

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-6 bg-blue-50 border-blue-200">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <span className="text-sm text-blue-700 font-medium">إجمالي الإيجار المتوقع</span>
          </div>
          <div className="text-2xl font-bold text-blue-900">{formatCurrency(totalExpected)} دينار</div>
        </Card>
        <Card className="p-6 bg-green-50 border-green-200">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="w-5 h-5 text-green-600" />
            <span className="text-sm text-green-700 font-medium">إجمالي المحصّل</span>
          </div>
          <div className="text-2xl font-bold text-green-900">
            {formatCurrency(totalCollected)} دينار
          </div>
        </Card>
        <Card className="p-6 bg-red-50 border-red-200">
          <div className="flex items-center gap-3 mb-2">
            <TrendingDown className="w-5 h-5 text-red-600" />
            <span className="text-sm text-red-700 font-medium">إجمالي المصروفات</span>
          </div>
          <div className="text-2xl font-bold text-red-900">{formatCurrency(totalExpenses)} دينار</div>
        </Card>
        <Card className="p-6 bg-purple-50 border-purple-200">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="w-5 h-5 text-purple-600" />
            <span className="text-sm text-purple-700 font-medium">صافي الإيرادات</span>
          </div>
          <div className="text-2xl font-bold text-purple-900">
            {formatCurrency(totalNetRevenue)} دينار
          </div>
        </Card>
      </div>

      {/* Building Cards */}
      {buildingStats.length === 0 ? (
        <Card className="p-12 text-center">
          <Building2 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">لا توجد مباني</h3>
          <p className="text-gray-600">لا توجد مباني مخصصة لهذا المحصل</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {buildingStats.map((stat) => (
            <Card key={stat.building_id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">{stat.building_name_ar}</h3>
              </div>

              <div className="space-y-4">
                {/* Expected Rent */}
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm text-blue-700 font-medium">الإيجار المتوقع</span>
                  <span className="text-lg font-bold text-blue-900">
                    {formatCurrency(stat.expected_rent)} دينار
                  </span>
                </div>

                {/* Collected */}
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <span className="text-sm text-green-700 font-medium">المحصّل</span>
                  <span className="text-lg font-bold text-green-900">
                    {formatCurrency(stat.collected_amount)} دينار
                  </span>
                </div>

                {/* Expenses */}
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <span className="text-sm text-red-700 font-medium">المصروفات</span>
                  <span className="text-lg font-bold text-red-900">
                    {formatCurrency(stat.expenses)} دينار
                  </span>
                </div>

                {/* Net Revenue */}
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg border-2 border-purple-200">
                  <span className="text-sm text-purple-700 font-medium">صافي الإيرادات</span>
                  <span className="text-lg font-bold text-purple-900">
                    {formatCurrency(stat.net_revenue)} دينار
                  </span>
                </div>

                {/* Collection Rate */}
                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">نسبة التحصيل</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {stat.collection_rate.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        stat.collection_rate >= 100
                          ? 'bg-green-500'
                          : stat.collection_rate >= 80
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${Math.min(stat.collection_rate, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

