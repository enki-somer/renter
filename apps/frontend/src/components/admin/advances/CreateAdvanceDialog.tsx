'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { X, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { advanceApi, ownerApi, buildingApi } from '@/lib/api';
import { CreateAdvanceRequest } from '@/types';
import { toast } from 'sonner';

interface CreateAdvanceDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  preselectedOwnerId?: string;
}

export default function CreateAdvanceDialog({ open, onClose, onSuccess, preselectedOwnerId }: CreateAdvanceDialogProps) {
  const [formData, setFormData] = useState<CreateAdvanceRequest>({
    owner_id: preselectedOwnerId || '',
    transaction_type: 'loan',
    amount: 0,
    notes_ar: '',
    auto_deduct: true,
  });

  // Fetch owners (only if no preselected owner)
  const { data: ownersResponse } = useQuery({
    queryKey: ['owners'],
    queryFn: () => ownerApi.getAll(),
    enabled: open && !preselectedOwnerId,
  });

  const owners = ownersResponse || [];

  // Fetch selected owner details if preselected
  const { data: selectedOwnerResponse } = useQuery({
    queryKey: ['owners', preselectedOwnerId],
    queryFn: () => ownerApi.getById(preselectedOwnerId!),
    enabled: open && !!preselectedOwnerId,
  });

  const selectedOwner = selectedOwnerResponse;

  // Get owner buildings from selected owner data
  const ownerBuildings = selectedOwner?.owner_buildings?.map((ob: any) => ob.building) || [];

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: CreateAdvanceRequest) => advanceApi.create(data),
    onSuccess: () => {
      toast.success('تم تسجيل المعاملة بنجاح');
      onSuccess();
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message_ar || 'فشل في تسجيل المعاملة');
    },
  });

  const resetForm = () => {
    setFormData({
      owner_id: preselectedOwnerId || '',
      transaction_type: 'loan',
      amount: 0,
      notes_ar: '',
      auto_deduct: true,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.owner_id || formData.amount <= 0) {
      toast.error('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    createMutation.mutate(formData);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-gray-800 text-white border-gray-700">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">تسجيل معاملة جديدة</h2>
            <button
              onClick={handleClose}
              className="inline-flex items-center justify-center w-9 h-9 text-gray-400 bg-gray-700 rounded-lg hover:bg-gray-600 hover:text-gray-200 transition-all duration-200 hover:scale-105"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
          {/* Owner Info (when preselected) */}
          {preselectedOwnerId && selectedOwner ? (
            <div className="bg-gray-700/50 border border-gray-600 rounded-lg p-4">
              <label className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wide">المالك</label>
              <p className="text-lg font-semibold text-white">{selectedOwner.name || 'غير محدد'}</p>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">المالك *</label>
              <select
                value={formData.owner_id}
                onChange={(e) => setFormData({ ...formData, owner_id: e.target.value, building_id: undefined })}
                className="w-full mt-1 px-3 py-2 rounded-md bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">اختر المالك</option>
                {owners.map((owner: any) => (
                  <option key={owner.id} value={owner.id}>
                    {owner.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Building Selection (Optional) - Only show if owner has multiple buildings */}
          {formData.owner_id && ownerBuildings.length > 1 && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">المبنى (اختياري)</label>
              <select
                value={formData.building_id || ''}
                onChange={(e) => setFormData({ ...formData, building_id: e.target.value || undefined })}
                className="w-full mt-1 px-3 py-2 rounded-md bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">جميع المباني</option>
                {ownerBuildings.map((building: any) => (
                  <option key={building.id} value={building.id}>
                    {building.name_ar}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-1">اختر مبنى محدد أو اترك الحقل فارغاً لتطبيق السلفة على جميع المباني</p>
            </div>
          )}

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">المبلغ (د.ع) *</label>
            <div className="relative">
              <Input
                type="number"
                value={formData.amount || ''}
                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                className="bg-gray-700 border-gray-600 text-white mt-1 text-lg font-semibold focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
                step="1000"
                required
                placeholder="0"
              />
              {formData.amount > 0 && (
                <div className="mt-2 text-sm text-gray-400">
                  <span className="font-medium text-white">
                    {new Intl.NumberFormat('ar-IQ').format(formData.amount)}
                  </span> دينار عراقي
                </div>
              )}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">ملاحظات (اختياري)</label>
            <textarea
              value={formData.notes_ar || ''}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({ ...formData, notes_ar: e.target.value })}
              className="w-full px-3 py-2 rounded-md bg-gray-700 border border-gray-600 text-white mt-1 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              placeholder="أدخل أي ملاحظات إضافية..."
            />
          </div>

          {/* Auto Deduct */}
          <div className="bg-gray-700/30 border border-gray-600 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="auto_deduct"
                checked={formData.auto_deduct}
                onChange={(e) => setFormData({ ...formData, auto_deduct: e.target.checked })}
                className="w-5 h-5 mt-0.5 rounded border-gray-500 text-blue-600 focus:ring-blue-500 focus:ring-offset-gray-800"
              />
              <div className="flex-1">
                <label htmlFor="auto_deduct" className="text-sm font-medium text-gray-200 cursor-pointer block">
                  تفعيل الخصم التلقائي
                </label>
                <p className="text-xs text-gray-400 mt-1">
                  سيتم خصم المبلغ تلقائياً من حصة المالك عند تحصيل الإيجارات
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-700">
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium text-gray-300 bg-transparent border-2 border-gray-600 rounded-lg hover:bg-gray-700 hover:border-gray-500 transition-all duration-200"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || !formData.owner_id || formData.amount <= 0}
              className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-[#6d1625] to-[#8a1c2f] rounded-lg shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-sm"
            >
              {createMutation.isPending ? 'جاري الحفظ...' : 'حفظ السلفة'}
            </button>
          </div>
        </form>
        </div>
      </Card>
    </div>
  );
}

