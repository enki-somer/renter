'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { formatCurrency } from '../../utils/formatters';
import { CarryoverBreakdown as CarryoverBreakdownType } from '../../types';
import { Calendar, DollarSign, AlertTriangle } from 'lucide-react';

interface CarryoverBreakdownProps {
  breakdown: CarryoverBreakdownType[];
  totalCarryover: number;
  className?: string;
}

export function CarryoverBreakdown({ 
  breakdown, 
  totalCarryover, 
  className = '' 
}: CarryoverBreakdownProps) {
  if (!breakdown || breakdown.length === 0) {
    return (
      <Card className={`border-gray-200 ${className}`}>
        <CardContent className="p-4 text-center">
          <p className="text-gray-500">لا توجد متأخرات</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`border-orange-200 bg-orange-50 ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2 text-orange-800">
          <AlertTriangle className="h-5 w-5" />
          تفاصيل المتأخرات
        </CardTitle>
        <CardDescription className="text-orange-600">
          إجمالي المتأخرات: {formatCurrency(totalCarryover)}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {breakdown.map((item, index) => (
          <div 
            key={item.paymentId} 
            className="flex items-center justify-between p-3 bg-white rounded-lg border border-orange-200"
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 bg-orange-100 text-orange-700 rounded-full text-sm font-bold">
                {index + 1}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span className="font-medium text-gray-900">
                    {new Date(item.periodStart).toLocaleDateString('ar-IQ', { 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  الفترة: {new Date(item.periodStart).toLocaleDateString('ar-IQ')} - {new Date(item.periodEnd).toLocaleDateString('ar-IQ')}
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-orange-600" />
                <span className="font-bold text-orange-700 text-lg">
                  {formatCurrency(item.unpaidAmount)}
                </span>
              </div>
              <div className="text-sm text-gray-600">
                الأساسي: {formatCurrency(item.baseAmount)}
              </div>
              {item.paidAmount > 0 && (
                <div className="text-sm text-green-600">
                  المدفوع: {formatCurrency(item.paidAmount)}
                </div>
              )}
            </div>
          </div>
        ))}
        
        {/* Summary */}
        <div className="border-t border-orange-300 pt-3 mt-3">
            <div className="flex justify-between items-center">
              <span className="font-medium text-orange-800">إجمالي المتأخرات:</span>
              <div className="px-3 py-1 bg-orange-100 text-orange-800 border border-orange-300 rounded-md font-bold">
                {formatCurrency(totalCarryover)}
              </div>
            </div>
          <div className="text-sm text-orange-600 mt-1">
            من {breakdown.length} شهر غير مدفوع
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default CarryoverBreakdown;