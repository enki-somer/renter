'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { insuranceApi } from '@/lib/api';
import { UnitInsuranceWithDetails } from '@/types';
import { Shield, Download, FileText, Building2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { FullPageLoading } from '@/components/ui/UnifiedLoadingSystem';
import InsuranceDepositReceiptPrint from './InsuranceDepositReceiptPrint';

interface MobileOwnerInsuranceDepositsTabProps {
  month: number;
  year: number;
}

export default function MobileOwnerInsuranceDepositsTab({
  month,
  year,
}: MobileOwnerInsuranceDepositsTabProps) {
  const { user } = useAuth();
  const [selectedDeposit, setSelectedDeposit] = useState<UnitInsuranceWithDetails | null>(null);

  // Fetch owner deposits
  const { data: deposits = [], isLoading, error } = useQuery({
    queryKey: ['owner-insurance-deposits', user?.id],
    queryFn: () => {
      if (!user?.id) return [];
      return insuranceApi.getOwnerDeposits(user.id);
    },
    enabled: !!user?.id,
  });

  const formatCurrency = (amount: number | undefined | null): string => {
    if (amount === undefined || amount === null) return '0.00';
    return Number(amount).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatDate = (dateString?: string): string => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleViewReceipt = (deposit: UnitInsuranceWithDetails) => {
    setSelectedDeposit(deposit);
  };

  if (isLoading) {
    return <FullPageLoading text="جاري تحميل الإيداعات..." />;
  }

  if (error) {
    return (
      <div className="p-4">
        <Card className="p-6 text-center">
          <p className="text-red-600">حدث خطأ أثناء تحميل الإيداعات</p>
        </Card>
      </div>
    );
  }

  const totalAmount = deposits.reduce((sum, deposit) => sum + deposit.insurance_amount, 0);

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <Card className="p-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold">إيداعات التأمينات</h2>
            <p className="text-sm text-white/90">جميع التأمينات المودعة لك</p>
          </div>
          <div className="text-left">
            <div className="text-2xl font-bold">{formatCurrency(totalAmount)}</div>
            <div className="text-xs text-white/80">دينار عراقي</div>
          </div>
        </div>
      </Card>

      {/* Info Card */}
      <Card className="p-4 bg-blue-50 border-blue-200">
        <p className="text-sm text-blue-800">
          💡 هذه الإيداعات غير محسوبة في الأرباح والمصروفات. هي مبالغ مودعة لديك كضمانات تأمين.
        </p>
      </Card>

      {/* Deposits List */}
      {deposits.length === 0 ? (
        <Card className="p-8 text-center">
          <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">لا توجد إيداعات</h3>
          <p className="text-gray-600">لم يتم إيداع أي تأمينات لك حتى الآن</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {deposits.map((deposit) => (
            <Card key={deposit.id} className="p-4">
              <div className="space-y-3">
                {/* Building and Unit */}
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Building2 className="w-4 h-4 text-gray-500" />
                      <span className="font-semibold text-gray-900">
                        {deposit.building?.name_ar || '-'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      الوحدة: {deposit.unit?.unit_display_name || deposit.unit?.unit_number || '-'}
                    </p>
                  </div>
                  <div className="text-left">
                    <div className="text-lg font-bold text-purple-600">
                      {formatCurrency(deposit.insurance_amount)} د.ع
                    </div>
                  </div>
                </div>

                {/* Deposit Date */}
                <div className="flex items-center justify-between text-sm text-gray-600 border-t pt-2">
                  <span>تاريخ الإيداع:</span>
                  <span className="font-medium">{formatDate(deposit.deposit_date)}</span>
                </div>

                {/* Receipt */}
                {deposit.deposit_receipt && (
                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FileText className="w-4 h-4" />
                      <span>رقم الإيصال: {deposit.deposit_receipt.receipt_number}</span>
                    </div>
                    <button
                      onClick={() => handleViewReceipt(deposit)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors text-sm font-medium"
                    >
                      <FileText className="w-4 h-4" />
                      عرض الإيصال
                    </button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Receipt Print Modal */}
      {selectedDeposit && (
        <InsuranceDepositReceiptPrint
          deposit={selectedDeposit}
          onClose={() => setSelectedDeposit(null)}
        />
      )}
    </div>
  );
}



