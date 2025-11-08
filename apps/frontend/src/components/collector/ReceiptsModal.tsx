'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PaymentReceipt } from '@/types';
import { collectorApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Receipt } from 'lucide-react';

interface ReceiptsModalProps {
  leaseId: string;
  unitNumber: string;
  renterName?: string;
  buildingName?: string;
  rentAmount?: number;
  onClose: () => void;
  onSelectReceipt: (receipt: PaymentReceipt) => void;
}

export default function ReceiptsModal({ leaseId, unitNumber, renterName, buildingName, rentAmount, onClose, onSelectReceipt }: ReceiptsModalProps) {
  const { data: receipts = [], isLoading } = useQuery<PaymentReceipt[]>({
    queryKey: ['receipts', leaseId],
    queryFn: () => collectorApi.getReceiptsByLease(leaseId),
  });

  // Auto-select most recent receipt when loaded
  useEffect(() => {
    if (receipts.length > 0 && !isLoading) {
      // Receipts are already sorted by date DESC from backend, so first one is most recent
      const mostRecentReceipt = receipts[0];
      onSelectReceipt(mostRecentReceipt);
    }
  }, [receipts, isLoading, onSelectReceipt]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-IQ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return '0';
    return amount.toLocaleString('en-US', { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 0 
    });
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <Card className="w-full max-w-md bg-white">
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <p className="text-gray-500">جاري تحميل الإيصالات...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show empty state if no receipts
  if (receipts.length === 0) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <Card className="w-full max-w-md bg-white">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>الإيصالات - الوحدة {unitNumber}</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={onClose}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <Receipt className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">لا توجد إيصالات</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If receipts are loaded, the useEffect will trigger onSelectReceipt
  // This component will be unmounted and replaced by ReceiptPrint
  return null;
}

