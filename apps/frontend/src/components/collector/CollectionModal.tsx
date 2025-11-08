'use client';

import { useState } from 'react';
import { UnitWithRenter } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X } from 'lucide-react';
import CollectionConfirmationDialog from './CollectionConfirmationDialog';

interface CollectionModalProps {
  unit: UnitWithRenter;
  month: number;
  year: number;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CollectionModal({
  unit,
  month,
  year,
  onClose,
  onSuccess,
}: CollectionModalProps) {
  const [amount, setAmount] = useState<string>(
    unit.lease?.rent_amount?.toString() || '0'
  );
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bank_transfer' | 'check'>('cash');
  const [notes, setNotes] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  const baseAmount = unit.lease?.rent_amount || 0;
  const amountNum = parseFloat(amount) || 0;

  const handleSubmit = () => {
    if (amountNum <= 0) {
      alert('يرجى إدخال مبلغ صحيح');
      return;
    }
    setShowConfirmation(true);
  };

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return '0';
    return amount.toLocaleString('en-US', { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 0 
    });
  };

  if (showConfirmation) {
    return (
      <CollectionConfirmationDialog
        unit={unit}
        amount={amountNum}
        paymentMethod={paymentMethod}
        notes={notes}
        month={month}
        year={year}
        onClose={() => {
          setShowConfirmation(false);
          onClose();
        }}
        onConfirm={onSuccess}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl bg-white">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>تسجيل تحصيل إيجار</CardTitle>
              <CardDescription>إدخال بيانات التحصيل</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="border-gray-300"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Unit and Renter Info */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <h3 className="font-semibold text-gray-900">معلومات الوحدة والمستأجر</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">المبنى:</span>
                <span className="mr-2 font-medium">{unit.building_name_ar || 'غير محدد'}</span>
              </div>
              <div>
                <span className="text-gray-600">الوحدة:</span>
                <span className="mr-2 font-medium">
                  {unit.unit_number}
                  {unit.floor_number !== undefined && ` (طابق ${unit.floor_number})`}
                </span>
              </div>
              <div>
                <span className="text-gray-600">المستأجر:</span>
                <span className="mr-2 font-medium">{unit.renter?.name || 'لا يوجد'}</span>
              </div>
              <div>
                <span className="text-gray-600">الهاتف:</span>
                <span className="mr-2 font-medium">{unit.renter?.phone || '-'}</span>
              </div>
              <div>
                <span className="text-gray-600">مبلغ الإيجار الأساسي:</span>
                <span className="mr-2 font-medium text-primary">
                  {formatCurrency(baseAmount)} دينار
                </span>
              </div>
              <div>
                <span className="text-gray-600">الفترة:</span>
                <span className="mr-2 font-medium">{month}/{year}</span>
              </div>
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              المبلغ المحصل *
            </label>
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="أدخل المبلغ"
              className="text-lg font-semibold"
              min="0"
              step="0.01"
            />
            <p className="text-xs text-gray-500 mt-1">
              المبلغ الأساسي: {formatCurrency(baseAmount)} دينار
            </p>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              طريقة الدفع *
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as any)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="cash">نقدي</option>
              <option value="bank_transfer">تحويل بنكي</option>
              <option value="check">شيك</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ملاحظات (اختياري)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="أضف أي ملاحظات..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary min-h-[100px]"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-4 border-t">
            <Button
              variant="outline"
              onClick={onClose}
            >
              إلغاء
            </Button>
            <Button
              onClick={handleSubmit}
              className="bg-primary hover:bg-primary/90 text-white"
              disabled={amountNum <= 0}
            >
              تأكيد وتحصيل
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

