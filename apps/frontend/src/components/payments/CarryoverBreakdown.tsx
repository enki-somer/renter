'use client';

import React from 'react';
import { 
  AlertTriangle, 
  TrendingUp, 
  Clock, 
  DollarSign, 
  Info,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Payment } from '../../types';

interface CarryoverBreakdownProps {
  payment: Payment;
  showDetails?: boolean;
  onToggleDetails?: () => void;
  className?: string;
}

export function CarryoverBreakdown({ 
  payment, 
  showDetails = false, 
  onToggleDetails,
  className = '' 
}: CarryoverBreakdownProps) {
  const hasCarryover = payment.carryover_amount > 0;
  const hasPenalty = payment.penalty_amount > 0;
  const isOverdue = payment.status.includes('overdue');

  // Calculate breakdown percentages for visual representation
  const basePercentage = (payment.amount / payment.total_amount) * 100;
  const carryoverPercentage = (payment.carryover_amount / payment.total_amount) * 100;
  const penaltyPercentage = (payment.penalty_amount / payment.total_amount) * 100;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-IQ', {
      style: 'currency',
      currency: 'IQD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-IQ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!hasCarryover && !hasPenalty) {
    return (
      <div className={`bg-green-50 border border-green-200 rounded-lg p-3 ${className}`}>
        <div className="flex items-center gap-2 text-green-700">
          <DollarSign className="h-4 w-4" />
          <span className="text-sm font-medium">دفعة عادية - لا توجد متأخرات</span>
        </div>
        <div className="text-green-600 text-sm mt-1">
          المبلغ: {formatCurrency(payment.amount)}
        </div>
      </div>
    );
  }

  return (
    <Card className={`border-l-4 ${isOverdue ? 'border-l-red-500' : 'border-l-orange-500'} ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className={`h-5 w-5 ${isOverdue ? 'text-red-500' : 'text-orange-500'}`} />
            <CardTitle className="text-lg">
              تفاصيل المتأخرات والغرامات
            </CardTitle>
          </div>
          {onToggleDetails && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggleDetails}
              className="h-8 w-8 p-0"
            >
              {showDetails ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          )}
        </div>
        <CardDescription>
          إجمالي المبلغ المطلوب: {formatCurrency(payment.total_amount)}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Visual Breakdown Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>تفصيل المبلغ</span>
            <span>{formatCurrency(payment.total_amount)}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div className="h-full flex">
              {/* Base Amount */}
              <div 
                className="bg-blue-500 flex items-center justify-center"
                style={{ width: `${basePercentage}%` }}
                title={`الإيجار الأساسي: ${formatCurrency(payment.amount)}`}
              />
              {/* Carryover Amount */}
              {hasCarryover && (
                <div 
                  className="bg-orange-500"
                  style={{ width: `${carryoverPercentage}%` }}
                  title={`المتأخرات: ${formatCurrency(payment.carryover_amount)}`}
                />
              )}
              {/* Penalty Amount */}
              {hasPenalty && (
                <div 
                  className="bg-red-500"
                  style={{ width: `${penaltyPercentage}%` }}
                  title={`الغرامات: ${formatCurrency(payment.penalty_amount)}`}
                />
              )}
            </div>
          </div>
        </div>

        {/* Breakdown Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Base Amount */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center gap-2 text-blue-700 mb-1">
              <DollarSign className="h-4 w-4" />
              <span className="text-sm font-medium">الإيجار الأساسي</span>
            </div>
            <div className="text-blue-900 font-semibold">
              {formatCurrency(payment.amount)}
            </div>
            <div className="text-blue-600 text-xs mt-1">
              {formatDate(payment.period_start)} - {formatDate(payment.period_end)}
            </div>
          </div>

          {/* Carryover Amount */}
          {hasCarryover && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
              <div className="flex items-center gap-2 text-orange-700 mb-1">
                <TrendingUp className="h-4 w-4" />
                <span className="text-sm font-medium">المتأخرات</span>
              </div>
              <div className="text-orange-900 font-semibold">
                {formatCurrency(payment.carryover_amount)}
              </div>
              <div className="text-orange-600 text-xs mt-1">
                من فترات سابقة
              </div>
            </div>
          )}

          {/* Penalty Amount */}
          {hasPenalty && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="flex items-center gap-2 text-red-700 mb-1">
                <Clock className="h-4 w-4" />
                <span className="text-sm font-medium">غرامة التأخير</span>
              </div>
              <div className="text-red-900 font-semibold">
                {formatCurrency(payment.penalty_amount)}
              </div>
              <div className="text-red-600 text-xs mt-1">
                1% شهرياً
              </div>
            </div>
          )}
        </div>

        {/* Payment Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">المدفوع</span>
            <span className="font-medium">{formatCurrency(payment.paid_amount)}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-green-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(payment.paid_amount / payment.total_amount) * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">المتبقي</span>
            <span className="font-medium text-red-600">
              {formatCurrency(payment.balance)}
            </span>
          </div>
        </div>

        {/* Additional Details (Collapsible) */}
        {showDetails && (
          <div className="border-t pt-4 space-y-3">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 text-blue-500 mt-0.5" />
                <div className="text-sm text-blue-700">
                  <div className="font-medium mb-1">معلومات إضافية</div>
                  <ul className="space-y-1 text-xs">
                    <li>• تاريخ الاستحقاق: {formatDate(payment.due_date)}</li>
                    <li>• نوع الدفع: {payment.payment_type_ar}</li>
                    <li>• الحالة: {payment.status_ar}</li>
                    {payment.carryover_from_payment_id && (
                      <li>• مرحل من دفعة سابقة</li>
                    )}
                  </ul>
                </div>
              </div>
            </div>

            {/* Calculation Explanation */}
            {(hasCarryover || hasPenalty) && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                <div className="text-sm text-gray-700">
                  <div className="font-medium mb-2">طريقة الحساب:</div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span>الإيجار الأساسي:</span>
                      <span>{formatCurrency(payment.amount)}</span>
                    </div>
                    {hasCarryover && (
                      <div className="flex justify-between">
                        <span>+ المتأخرات:</span>
                        <span>{formatCurrency(payment.carryover_amount)}</span>
                      </div>
                    )}
                    {hasPenalty && (
                      <div className="flex justify-between">
                        <span>+ غرامة التأخير:</span>
                        <span>{formatCurrency(payment.penalty_amount)}</span>
                      </div>
                    )}
                    <div className="border-t pt-1 flex justify-between font-medium">
                      <span>الإجمالي:</span>
                      <span>{formatCurrency(payment.total_amount)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default CarryoverBreakdown;



