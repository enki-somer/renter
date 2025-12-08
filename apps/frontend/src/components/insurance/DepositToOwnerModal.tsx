'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, ArrowUpCircle, Building2 } from 'lucide-react';
import { ownerApi } from '../../lib/api';
import { UnitInsuranceWithDetails, Owner } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';

interface DepositToOwnerModalProps {
  insurance?: UnitInsuranceWithDetails;
  buildingId?: string;
  onClose: () => void;
  onDeposit: (ownerId: string, notes?: string, notes_ar?: string) => void;
}

export default function DepositToOwnerModal({
  insurance,
  buildingId,
  onClose,
  onDeposit,
}: DepositToOwnerModalProps) {
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [notes_ar, setNotesAr] = useState('');

  // Fetch owners
  const { data: owners = [] } = useQuery({
    queryKey: ['owners'],
    queryFn: ownerApi.getAll,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOwnerId) {
      return;
    }
    onDeposit(selectedOwnerId, notes || undefined, notes_ar || undefined);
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
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between z-10">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ArrowUpCircle className="w-5 h-5 text-purple-600" />
            {buildingId ? 'إيداع جميع تأمينات المبنى' : 'إيداع التأمين للمالك'}
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {insurance && (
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
                <span className="text-gray-600">المبلغ:</span>
                <span className="font-semibold text-lg text-purple-600">
                  {formatCurrency(insurance.insurance_amount)} د.ع
                </span>
              </div>
            </div>
          )}

          {buildingId && (
            <div className="bg-blue-50 p-4 rounded-lg flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-600" />
              <span className="text-blue-800 font-medium">
                سيتم إيداع جميع التأمينات المحفوظة لهذا المبنى للمالك المحدد
              </span>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              اختر المالك <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedOwnerId}
              onChange={(e) => setSelectedOwnerId(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              required
            >
              <option value="">-- اختر المالك --</option>
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name || owner.username} {owner.phone && `(${owner.phone})`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">ملاحظات (عربي)</label>
            <textarea
              value={notes_ar}
              onChange={(e) => setNotesAr(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              placeholder="ملاحظات بالعربية..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">ملاحظات (إنجليزي)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              placeholder="Notes in English..."
            />
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button type="submit" className="bg-purple-600 hover:bg-purple-700" disabled={!selectedOwnerId}>
              تأكيد الإيداع
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}










