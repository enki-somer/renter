'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, ArrowUpCircle, Building2 } from 'lucide-react';
import { ownerApi } from '../../lib/api';
import { UnitInsuranceWithDetails } from '../../types';
import { Button } from '../ui/button';
import { Card } from '../ui/card';

interface DepositToOwnerModalProps {
  insurance?: UnitInsuranceWithDetails;
  buildingId?: string;
  /** When set (e.g. unit/tenant context), only owners linked to this building; options show name only. */
  restrictOwnersToBuildingId?: string;
  onClose: () => void;
  onDeposit: (ownerId: string, notes?: string, notes_ar?: string) => void;
}

export default function DepositToOwnerModal({
  insurance,
  buildingId,
  restrictOwnersToBuildingId,
  onClose,
  onDeposit,
}: DepositToOwnerModalProps) {
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>('');
  const [notes_ar, setNotesAr] = useState('');

  const { data: owners = [] } = useQuery({
    queryKey: ['owners'],
    queryFn: ownerApi.getAll,
  });

  const ownersForSelect = useMemo(() => {
    if (!restrictOwnersToBuildingId) return owners;
    return owners.filter((o) =>
      (o.owner_buildings || []).some((ob) => ob.building?.id === restrictOwnersToBuildingId),
    );
  }, [owners, restrictOwnersToBuildingId]);

  const showPhoneInOption = !restrictOwnersToBuildingId;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOwnerId) {
      return;
    }
    onDeposit(selectedOwnerId, undefined, notes_ar || undefined);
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
              disabled={restrictOwnersToBuildingId ? ownersForSelect.length === 0 : false}
            >
              <option value="">-- اختر المالك --</option>
              {ownersForSelect.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {showPhoneInOption
                    ? `${owner.name || owner.username || '—'}${owner.phone ? ` (${owner.phone})` : ''}`
                    : owner.name || owner.username || '—'}
                </option>
              ))}
            </select>
            {restrictOwnersToBuildingId && ownersForSelect.length === 0 && (
              <p className="mt-2 text-sm text-amber-700">
                لا يوجد ملاك مرتبطون بهذا المبنى. أضف مالكاً للمبنى أولاً.
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">ملاحظات </label>
            <textarea
              value={notes_ar}
              onChange={(e) => setNotesAr(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              placeholder="ملاحظات بالعربية..."
            />
          </div>


          <div className="flex gap-3 justify-end pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button
              type="submit"
              className="bg-purple-600 hover:bg-purple-700"
              disabled={!selectedOwnerId || (Boolean(restrictOwnersToBuildingId) && ownersForSelect.length === 0)}
            >
              تأكيد الإيداع
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}










