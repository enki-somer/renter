'use client';

import { useState } from 'react';
import { ArrowDownCircle, X } from 'lucide-react';
import { UnitInsuranceWithDetails } from '../../types';
import { Button } from '../ui/button';
import { Card } from '../ui/card';

interface ReturnToTenantModalProps {
  insurance: UnitInsuranceWithDetails;
  onClose: () => void;
  onReturn: (notes?: string, notes_ar?: string) => void;
}

export default function ReturnToTenantModal({
  insurance,
  onClose,
  onReturn,
}: ReturnToTenantModalProps) {
  const [notes, setNotes] = useState('');
  const [notes_ar, setNotesAr] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onReturn(notes || undefined, notes_ar || undefined);
  };

  const formatCurrency = (amount: number | undefined | null): string => {
    if (amount === undefined || amount === null) return '0.00';
    return Number(amount).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl">
        <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between z-10">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ArrowDownCircle className="w-5 h-5 text-gray-600" />
            إرجاع التأمين للمستأجر
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">الوحدة:</span>
              <span className="font-semibold">
                {insurance.unit?.unit_display_name || insurance.unit?.unit_number || '-'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">المبنى:</span>
              <span className="font-semibold">{insurance.building?.name_ar || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">المستأجر:</span>
              <span className="font-semibold">{insurance.renter?.name || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">المبلغ:</span>
              <span className="font-semibold text-lg text-gray-700">
                {formatCurrency(insurance.insurance_amount)} د.ع
              </span>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
            <p className="text-yellow-800 text-sm">
              ⚠️ سيتم إرجاع التأمين للمستأجر وستتغير حالة التأمين إلى "مُرجع للمستأجر"
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">ملاحظات </label>
            <textarea
              value={notes_ar}
              onChange={(e) => setNotesAr(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500"
              placeholder="ملاحظات بالعربية..."
            />
          </div>

          {/*<div>
            <label className="block text-sm font-medium text-gray-700 mb-2">ملاحظات (إنجليزي)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-gray-500"
              placeholder="Notes in English..."
            />
          </div>*/}

          <div className="flex gap-3 justify-end pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button type="submit" className="bg-gray-600 hover:bg-gray-700">
              تأكيد الإرجاع
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}










