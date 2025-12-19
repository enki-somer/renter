'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { utilityBillApi } from '@/lib/api';
import { FullPageLoading } from '@/components/ui/UnifiedLoadingSystem';
import { AlertCircle, CheckCircle, Eye } from 'lucide-react';
import BillCard from '@/components/tenant/BillCard';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

type FilterType = 'all' | 'acknowledged' | 'unacknowledged';

export default function TenantBillsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const { data: bills = [], isLoading, error } = useQuery({
    queryKey: ['tenant-bills'],
    queryFn: () => utilityBillApi.getTenantBills(),
  });

  const acknowledgeMutation = useMutation({
    mutationFn: ({ billId, recipientId, response, responseAr }: {
      billId: string;
      recipientId: string;
      response?: string;
      responseAr?: string;
    }) => utilityBillApi.acknowledgeBill(billId, recipientId, response, responseAr),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-bills'] });
    },
  });

  if (isLoading) {
    return <FullPageLoading text="جاري تحميل الفواتير..." />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">فشل في تحميل الفواتير</p>
        </div>
      </div>
    );
  }

  // Filter bills
  const filteredBills = bills.filter((bill: any) => {
    if (filter === 'all') return true;
    const recipient = bill.recipients?.find((r: any) => r.tenant_id);
    if (filter === 'acknowledged') {
      return recipient?.acknowledged === true;
    }
    if (filter === 'unacknowledged') {
      return recipient?.acknowledged === false;
    }
    return true;
  });

  // Get recipient info for each bill
  const billsWithRecipient = filteredBills.map((bill: any) => {
    const recipient = bill.recipients?.find((r: any) => r.tenant_id);
    return {
      ...bill,
      recipient,
    };
  });

  const acknowledgedCount = billsWithRecipient.filter((b: any) => b.recipient?.acknowledged).length;
  const unacknowledgedCount = billsWithRecipient.filter((b: any) => !b.recipient?.acknowledged).length;

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">فواتير الخدمات</h1>
          <p className="text-sm md:text-base text-gray-600 mt-1">
            {billsWithRecipient.length} فاتورة • {acknowledgedCount} مؤكدة • {unacknowledgedCount} غير مؤكدة
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
        >
          الكل ({billsWithRecipient.length})
        </Button>
        <Button
          variant={filter === 'unacknowledged' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('unacknowledged')}
          className="text-orange-600"
        >
          غير مؤكدة ({unacknowledgedCount})
        </Button>
        <Button
          variant={filter === 'acknowledged' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('acknowledged')}
          className="text-green-600"
        >
          مؤكدة ({acknowledgedCount})
        </Button>
      </div>

      {/* Bills List */}
      {billsWithRecipient.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 md:p-12 text-center shadow-sm border border-gray-200">
          <CheckCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">لا توجد فواتير</h3>
          <p className="text-gray-600">
            {filter === 'all'
              ? 'لم يتم رفع أي فواتير بعد'
              : filter === 'acknowledged'
              ? 'لا توجد فواتير مؤكدة'
              : 'جميع الفواتير مؤكدة'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {billsWithRecipient.map((bill: any) => (
            <BillCard
              key={bill.id}
              bill={bill}
              recipient={bill.recipient}
              onAcknowledge={(billId, recipientId, response, responseAr) => {
                acknowledgeMutation.mutate({ billId, recipientId, response, responseAr });
              }}
              onViewImage={(imageUrl) => setSelectedImage(imageUrl)}
              isAcknowledging={acknowledgeMutation.isPending}
            />
          ))}
        </div>
      )}

      {/* Image Viewer */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="max-w-4xl max-h-[90vh] relative" onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-4 right-4 text-white hover:bg-white/20"
              onClick={() => setSelectedImage(null)}
            >
              <Eye className="w-5 h-5" />
            </Button>
            <img
              src={selectedImage}
              alt="Bill"
              className="max-w-full max-h-[90vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
}


