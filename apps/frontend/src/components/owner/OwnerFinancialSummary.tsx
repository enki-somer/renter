'use client';

import { DollarSign, TrendingUp, TrendingDown, Ruler } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface FinancialSummary {
  total_collections_share: number;
  total_expenses_share: number;
  net_amount: number;
  total_area_owned: number;
  /** Owner share of lease cancellation refunds in the period (deducted from net; not operating expenses). */
  cancellation_refunds_share?: number;
}

interface OwnerFinancialSummaryProps {
  summary: FinancialSummary;
  isLoading?: boolean;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ar-IQ', {
    style: 'currency',
    currency: 'IQD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function OwnerFinancialSummary({ summary, isLoading }: OwnerFinancialSummaryProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="bg-gray-100 animate-pulse">
            <CardContent className="p-6">
              <div className="h-20"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {/* Collections Share */}
      <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-2 border-emerald-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700 mb-1 font-medium">حصيلة المجموعات</p>
              <p className="text-2xl md:text-3xl font-bold text-emerald-800">
                {formatCurrency(summary.total_collections_share)}
              </p>
            </div>
            <DollarSign className="h-12 w-12 text-emerald-600 opacity-50" />
          </div>
        </CardContent>
      </Card>

      {/* Expenses Share */}
      <Card className="bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700 mb-1 font-medium">حصيلة المصروفات</p>
              <p className="text-2xl md:text-3xl font-bold text-red-800">
                {formatCurrency(summary.total_expenses_share)}
              </p>
            </div>
            <TrendingDown className="h-12 w-12 text-red-600 opacity-50" />
          </div>
        </CardContent>
      </Card>

      {/* Net Amount */}
      <Card className={`bg-gradient-to-br border-2 ${
        summary.net_amount >= 0
          ? 'from-blue-50 to-blue-100 border-blue-300'
          : 'from-orange-50 to-orange-100 border-orange-300'
      }`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700 mb-1 font-medium">صافي المبلغ</p>
              <p className={`text-2xl md:text-3xl font-bold ${
                summary.net_amount >= 0 ? 'text-blue-800' : 'text-orange-800'
              }`}>
                {formatCurrency(summary.net_amount)}
              </p>
            </div>
            {summary.net_amount >= 0 ? (
              <TrendingUp className="h-12 w-12 text-blue-600 opacity-50" />
            ) : (
              <TrendingDown className="h-12 w-12 text-orange-600 opacity-50" />
            )}
          </div>
        </CardContent>
      </Card>

      {/* Owner Share Area */}
      <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-700 mb-1 font-medium">المساحة المملوكة</p>
              <p className="text-2xl md:text-3xl font-bold text-purple-800">
                {Number(summary.total_area_owned || 0).toFixed(2)} م²
              </p>
            </div>
            <Ruler className="h-12 w-12 text-purple-600 opacity-50" />
          </div>
        </CardContent>
      </Card>
    </div>
    {(summary.cancellation_refunds_share ?? 0) > 0 && (
      <Card className="mb-8 bg-gradient-to-br from-amber-50 to-amber-100 border-2 border-amber-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-amber-900/80 mb-1 font-medium">استرداد فسخ عقد (حصتك)</p>
              <p className="text-xs text-amber-800/70 mb-2">ليست من المصاريف التشغيلية — تُخصم من صافي رصيدك</p>
              <p className="text-2xl md:text-3xl font-bold text-amber-900">
                {formatCurrency(summary.cancellation_refunds_share ?? 0)}
              </p>
            </div>
            <TrendingDown className="h-12 w-12 text-amber-600 opacity-50" />
          </div>
        </CardContent>
      </Card>
    )}
    </>
  );
}

