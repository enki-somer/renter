'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { advanceApi } from '@/lib/api';
import { OwnerAdvance, SettleAdvanceRequest } from '@/types';
import { formatCurrency } from '@/utils/formatters';
import { toast } from 'sonner';

interface SettleAdvanceDialogProps {
  advance: OwnerAdvance;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function SettleAdvanceDialog({ advance, open, onClose, onSuccess }: SettleAdvanceDialogProps) {
  const [amount, setAmount] = useState<number>(advance.remaining_balance);
  const [settlementType, setSettlementType] = useState<'partial' | 'full'>('full');
  const [notes, setNotes] = useState('');

  // Settle mutation
  const settleMutation = useMutation({
    mutationFn: (data: SettleAdvanceRequest) => advanceApi.settle(advance.id, data),
    onSuccess: () => {
      toast.success('تم تسديد المبلغ بنجاح');
      onSuccess();
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message_ar || 'فشل في تسديد المبلغ');
    },
  });

  const resetForm = () => {
    setAmount(advance.remaining_balance);
    setSettlementType('full');
    setNotes('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (amount <= 0) {
      toast.error('يرجى إدخال مبلغ صحيح');
      return;
    }

    if (amount > advance.remaining_balance) {
      toast.error('المبلغ المدخل أكبر من المبلغ المتبقي');
      return;
    }

    settleMutation.mutate({
      amount,
      settlement_type: 'manual',
      notes_ar: notes,
    });
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSettlementTypeChange = (type: 'partial' | 'full') => {
    setSettlementType(type);
    if (type === 'full') {
      setAmount(advance.remaining_balance);
    } else {
      setAmount(0);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white border-gray-300">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">تسديد السلفة</h2>
            <button
              onClick={handleClose}
              className="inline-flex items-center justify-center w-9 h-9 text-gray-500 bg-gray-100 rounded-lg hover:bg-gray-200 hover:text-gray-700 transition-all duration-200 hover:scale-105"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
          {/* Current Balance */}
          <div className="p-5 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-xs font-medium text-red-700 uppercase tracking-wide mb-2">المبلغ المتبقي</p>
            <p className="text-3xl font-bold text-red-700">
              {formatCurrency(advance.remaining_balance)}
            </p>
            <p className="text-sm text-red-600 mt-1">IQD</p>
          </div>

          {/* Settlement Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">نوع التسديد</label>
            <div className="grid grid-cols-2 gap-3">
              <label className={`flex items-center justify-center gap-2 cursor-pointer p-4 rounded-lg border-2 transition-all ${
                settlementType === 'full' 
                  ? 'border-[#10B981] bg-green-50' 
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}>
                <input
                  type="radio"
                  value="full"
                  checked={settlementType === 'full'}
                  onChange={() => handleSettlementTypeChange('full')}
                  className="text-[#10B981] focus:ring-[#10B981]"
                />
                <span className={`font-medium ${settlementType === 'full' ? 'text-[#10B981]' : 'text-gray-700'}`}>
                  تسديد كامل
                </span>
              </label>
              <label className={`flex items-center justify-center gap-2 cursor-pointer p-4 rounded-lg border-2 transition-all ${
                settlementType === 'partial' 
                  ? 'border-[#3B82F6] bg-blue-50' 
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}>
                <input
                  type="radio"
                  value="partial"
                  checked={settlementType === 'partial'}
                  onChange={() => handleSettlementTypeChange('partial')}
                  className="text-[#3B82F6] focus:ring-[#3B82F6]"
                />
                <span className={`font-medium ${settlementType === 'partial' ? 'text-[#3B82F6]' : 'text-gray-700'}`}>
                  تسديد جزئي
                </span>
              </label>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">المبلغ المسدد (IQD) *</label>
            <Input
              type="number"
              value={amount || ''}
              onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
              disabled={settlementType === 'full'}
              className="bg-white border-gray-300 text-gray-900 mt-1 text-lg font-semibold focus:ring-2 focus:ring-[#10B981] focus:border-transparent disabled:bg-gray-100 disabled:text-gray-600"
              min="0"
              max={advance.remaining_balance}
              step="1000"
              required
              placeholder="0"
            />
            {settlementType === 'partial' && amount > 0 && (
              <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-700">
                  <span className="font-medium">المتبقي بعد التسديد:</span>{' '}
                  <span className="font-bold">{formatCurrency(advance.remaining_balance - amount)} IQD</span>
                </p>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">ملاحظات (اختياري)</label>
            <textarea
              value={notes}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-white border border-gray-300 text-gray-900 mt-1 focus:ring-2 focus:ring-[#10B981] focus:border-transparent"
              rows={3}
              placeholder="أدخل أي ملاحظات إضافية..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={settleMutation.isPending || amount <= 0}
              className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-[#10B981] to-[#059669] rounded-lg shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-sm"
            >
              {settleMutation.isPending ? 'جاري التسديد...' : 'تأكيد التسديد'}
            </button>
          </div>
        </form>
        </div>
      </Card>
    </div>
  );
}

