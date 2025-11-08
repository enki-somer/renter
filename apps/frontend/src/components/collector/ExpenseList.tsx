'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ExpenseReceipt } from '@/types';
import { expenseApi } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Receipt, Eye, CheckCircle, XCircle, Clock } from 'lucide-react';

export default function ExpenseList() {
  const { data: expenses = [], isLoading } = useQuery<ExpenseReceipt[]>({
    queryKey: ['expenses', 'collector'],
    queryFn: expenseApi.getMyExpenses,
  });

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return '0';
    return amount.toLocaleString('en-US', { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 0 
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

  const getStatusBadge = (status: 'pending' | 'approved' | 'rejected') => {
    switch (status) {
      case 'approved':
        return (
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-500/20 text-green-400 border border-green-500/30 flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            موافق عليه
          </span>
        );
      case 'rejected':
        return (
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-1">
            <XCircle className="w-3 h-3" />
            مرفوض
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            قيد المراجعة
          </span>
        );
    }
  };

  if (isLoading) {
    return (
      <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
        <CardContent className="pt-6">
          <div className="text-center text-gray-400 py-8">جاري تحميل المصروفات...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-800/60 backdrop-blur-sm border-gray-700/50">
      <CardHeader>
        <CardTitle className="text-white">قائمة المصروفات</CardTitle>
        <CardDescription className="text-gray-300">
          إجمالي المصروفات: {expenses.length}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {expenses.length === 0 ? (
          <div className="text-center text-gray-400 py-12">
            <Receipt className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <p className="text-lg font-medium">لا توجد مصروفات</p>
            <p className="text-sm text-gray-500">ابدأ برفع إيصال مصروف جديد</p>
          </div>
        ) : (
          <div className="space-y-4">
            {expenses.map((expense) => (
              <div
                key={expense.id}
                className="bg-gray-700/30 border border-gray-600/50 rounded-lg p-4 hover:bg-gray-700/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Receipt className="w-5 h-5 text-primary" />
                      <h3 className="font-semibold text-white">
                        {formatCurrency(expense.amount)} د.ع
                      </h3>
                      {getStatusBadge(expense.status)}
                    </div>
                    {expense.description_ar && (
                      <p className="text-sm text-gray-300 mb-2">{expense.description_ar}</p>
                    )}
                    {expense.description && (
                      <p className="text-xs text-gray-400 mb-2">{expense.description}</p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-gray-400">
                      <span>التاريخ: {formatDate(expense.created_at)}</span>
                      {expense.reviewed_at && (
                        <span>تمت المراجعة: {formatDate(expense.reviewed_at)}</span>
                      )}
                    </div>
                    {expense.review_notes && (
                      <div className="mt-2 pt-2 border-t border-gray-600">
                        <p className="text-xs text-gray-400">ملاحظات المراجعة: {expense.review_notes}</p>
                      </div>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const fileUrl = expense.receipt_file_url.startsWith('http')
                        ? expense.receipt_file_url
                        : `${process.env.NEXT_PUBLIC_API_URL || '/api'}${expense.receipt_file_url}`;
                      window.open(fileUrl, '_blank');
                    }}
                    className="border-primary text-primary hover:bg-primary/10"
                  >
                    <Eye className="w-4 h-4 ml-1" />
                    عرض
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

