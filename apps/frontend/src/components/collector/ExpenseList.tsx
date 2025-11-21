'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ExpenseReceipt } from '@/types';
import { expenseApi } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Receipt, Eye, CheckCircle, XCircle, Clock, Search, Upload } from 'lucide-react';
import ExpenseViewerModal from './ExpenseViewerModal';

interface ExpenseListProps {
  onUploadClick?: () => void;
}

const formatCurrency = (amount: number | undefined): string => {
  if (amount === undefined || amount === null) return '0';
  return amount.toLocaleString('en-US', { 
    minimumFractionDigits: 0,
    maximumFractionDigits: 0 
  });
};

export default function ExpenseList({ onUploadClick }: ExpenseListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedExpense, setSelectedExpense] = useState<ExpenseReceipt | null>(null);

  const { data: expenses = [], isLoading } = useQuery<ExpenseReceipt[]>({
    queryKey: ['expenses', 'collector'],
    queryFn: expenseApi.getMyExpenses,
  });

  // Filter expenses
  const filteredExpenses = useMemo(() => {
    return expenses.filter(expense => {
      // Search filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = 
          expense.description?.toLowerCase().includes(searchLower) ||
          expense.description_ar?.toLowerCase().includes(searchLower) ||
          formatCurrency(expense.amount).includes(searchTerm);
        if (!matchesSearch) return false;
      }

      // Status filter
      if (statusFilter !== 'all' && expense.status !== statusFilter) {
        return false;
      }

      return true;
    });
  }, [expenses, searchTerm, statusFilter]);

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
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="sticky top-0 z-30 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700/50 px-3 py-3 space-y-3">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            type="text"
            placeholder="بحث في المصروفات..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10 h-12 text-sm bg-gray-800 text-white border-gray-600 focus:border-primary touch-target"
          />
        </div>

        {/* Filter Chips */}
        <div className="w-full overflow-x-auto pb-1 -mx-3 px-3 scrollbar-hide">
          <div className="flex items-center gap-2 min-w-max">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors touch-target min-h-[44px] flex-shrink-0 ${
                statusFilter === 'all'
                  ? 'bg-primary text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              الكل ({filteredExpenses.length})
            </button>
            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors touch-target min-h-[44px] flex-shrink-0 ${
                statusFilter === 'pending'
                  ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              قيد المراجعة
            </button>
            <button
              onClick={() => setStatusFilter('approved')}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors touch-target min-h-[44px] flex-shrink-0 ${
                statusFilter === 'approved'
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              موافق عليه
            </button>
            <button
              onClick={() => setStatusFilter('rejected')}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors touch-target min-h-[44px] flex-shrink-0 ${
                statusFilter === 'rejected'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              مرفوض
            </button>
          </div>
        </div>
      </div>

      {/* Upload Button */}
      {onUploadClick && (
        <div className="px-3">
          <Button
            onClick={onUploadClick}
            className="w-full bg-primary hover:bg-primary/90 text-white h-12 text-base font-semibold touch-target"
          >
            <Upload className="w-5 h-5 ml-2" />
            رفع مصروف جديد
          </Button>
        </div>
      )}

      {/* Expenses List */}
      <div className="px-3 space-y-3">
        {filteredExpenses.length === 0 ? (
          <div className="text-center text-gray-400 py-12">
            <Receipt className="w-16 h-16 text-gray-500 mx-auto mb-4" />
            <p className="text-base font-medium">لا توجد مصروفات</p>
            <p className="text-sm text-gray-500 mt-2">
              {searchTerm || statusFilter !== 'all' 
                ? 'جرب تغيير الفلتر أو البحث' 
                : 'ابدأ برفع إيصال مصروف جديد'}
            </p>
            {onUploadClick && !searchTerm && statusFilter === 'all' && (
              <Button
                onClick={onUploadClick}
                variant="outline"
                className="mt-4 border-gray-600 text-white hover:bg-gray-700/50 touch-target"
              >
                <Upload className="w-4 h-4 ml-2" />
                رفع مصروف جديد
              </Button>
            )}
          </div>
        ) : (
          filteredExpenses.map((expense) => (
            <div
              key={expense.id}
              className="bg-gray-800/60 border border-gray-700/50 rounded-xl p-4 hover:bg-gray-800/80 transition-colors card-press ios-smooth touch-target"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <Receipt className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-white text-lg mb-1">
                        {formatCurrency(expense.amount)} <span className="text-sm text-gray-400 font-normal">د.ع</span>
                      </h3>
                      {getStatusBadge(expense.status)}
                    </div>
                  </div>
                </div>

                {expense.description_ar && (
                  <p className="text-sm text-gray-300">{expense.description_ar}</p>
                )}
                {expense.description && (
                  <p className="text-xs text-gray-400">{expense.description}</p>
                )}

                <div className="flex flex-col gap-2 text-xs text-gray-400">
                  <span>التاريخ: {formatDate(expense.created_at)}</span>
                  {expense.reviewed_at && (
                    <span>تمت المراجعة: {formatDate(expense.reviewed_at)}</span>
                  )}
                </div>

                {expense.review_notes && (
                  <div className="pt-2 border-t border-gray-600">
                    <p className="text-xs text-gray-400">ملاحظات المراجعة: {expense.review_notes}</p>
                  </div>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedExpense(expense)}
                  className="w-full border-gray-600 text-white hover:bg-gray-700/50 touch-target min-h-[44px]"
                >
                  <Eye className="w-4 h-4 ml-2" />
                  عرض الإيصال
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Expense Viewer Modal */}
      {selectedExpense && (
        <ExpenseViewerModal
          expense={selectedExpense}
          onClose={() => setSelectedExpense(null)}
        />
      )}
    </div>
  );
}

