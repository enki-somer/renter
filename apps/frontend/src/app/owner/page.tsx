'use client';

import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import MobileOwnerDashboard from '@/components/owner/mobile/MobileOwnerDashboard';
import { useSocket } from '@/hooks/useSocket';
import { toast } from 'sonner';
import { OwnerAnimationProvider, useOwnerAnimation } from '@/contexts/OwnerAnimationContext';
import { ownerApi } from '@/lib/api';

function OwnerDashboardContent() {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { socket, isConnected, on } = useSocket();
  const { triggerNetAmountAnimation } = useOwnerAnimation();

  // Set up real-time event listeners
  useEffect(() => {
    if (!socket || !isConnected) return;

    // Payment recorded event
    const unsubscribePayment = on('payment_recorded', async (data: any) => {
      console.log('Payment recorded:', data);
      
      // Get current financial summary to calculate increase (use total summary for animation)
      const currentSummary = await queryClient.fetchQuery({
        queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear],
        queryFn: () => ownerApi.getTotalFinancialSummary(selectedMonth, selectedYear),
      });
      
      // Invalidate and refetch relevant queries with exact parameters
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['owner-dashboard', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.invalidateQueries({ queryKey: ['owner-dashboard', selectedMonth, selectedYear] }),
        queryClient.invalidateQueries({ queryKey: ['owner-financial-summary', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.invalidateQueries({ queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear] }),
        queryClient.invalidateQueries({ queryKey: ['owner-audit-trail', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.invalidateQueries({ queryKey: ['owner-audit-trail', selectedMonth, selectedYear] }),
        queryClient.invalidateQueries({ queryKey: ['owner-receipts', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.invalidateQueries({ queryKey: ['owner-receipts', selectedMonth, selectedYear] }),
        queryClient.invalidateQueries({ queryKey: ['owner-expense-receipts', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.invalidateQueries({ queryKey: ['owner-expense-receipts', selectedMonth, selectedYear] }),
      ]);
      
      // Force refetch the financial summary queries
      await Promise.all([
        queryClient.refetchQueries({ queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear] }),
        queryClient.refetchQueries({ queryKey: ['owner-financial-summary', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.refetchQueries({ queryKey: ['owner-dashboard', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.refetchQueries({ queryKey: ['owner-dashboard', selectedMonth, selectedYear] }),
      ]);
      
      // Wait a bit for queries to complete, then calculate increase
      setTimeout(async () => {
        try {
          const newSummary = await queryClient.fetchQuery({
            queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear],
            queryFn: () => ownerApi.getTotalFinancialSummary(selectedMonth, selectedYear),
          });
          
          const increase = (newSummary?.net_amount || 0) - (currentSummary?.net_amount || 0);
          if (increase > 0) {
            triggerNetAmountAnimation(increase);
          }
        } catch (error) {
          console.error('Error calculating increase:', error);
        }
      }, 500);
      
      // Show toast notification
      toast.success('تم تسجيل دفعة جديدة', {
        description: `مبلغ: ${data.amount?.toLocaleString() || ''} دينار`,
      });
    });

    // Expense approved event
    const unsubscribeExpenseApproved = on('expense_approved', async (data: any) => {
      console.log('Expense approved:', data);
      // Invalidate and refetch relevant queries with exact parameters
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['owner-dashboard', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.invalidateQueries({ queryKey: ['owner-dashboard', selectedMonth, selectedYear] }),
        queryClient.invalidateQueries({ queryKey: ['owner-financial-summary', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.invalidateQueries({ queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear] }),
        queryClient.invalidateQueries({ queryKey: ['owner-audit-trail', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.invalidateQueries({ queryKey: ['owner-audit-trail', selectedMonth, selectedYear] }),
        queryClient.invalidateQueries({ queryKey: ['owner-expense-receipts', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.invalidateQueries({ queryKey: ['owner-expense-receipts', selectedMonth, selectedYear] }),
      ]);
      
      // Force refetch the financial summary queries
      await Promise.all([
        queryClient.refetchQueries({ queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear] }),
        queryClient.refetchQueries({ queryKey: ['owner-financial-summary', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.refetchQueries({ queryKey: ['owner-dashboard', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.refetchQueries({ queryKey: ['owner-dashboard', selectedMonth, selectedYear] }),
        queryClient.refetchQueries({ queryKey: ['owner-expense-receipts', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.refetchQueries({ queryKey: ['owner-expense-receipts', selectedMonth, selectedYear] }),
      ]);
      
      // Show toast notification
      toast.info('تم اعتماد مصروف', {
        description: `مبلغ: ${data.amount?.toLocaleString() || ''} دينار`,
      });
    });

    // Expense rejected event
    const unsubscribeExpenseRejected = on('expense_rejected', (data: any) => {
      console.log('Expense rejected:', data);
      // Invalidate audit trail with exact parameters
      queryClient.invalidateQueries({ queryKey: ['owner-audit-trail', selectedMonth, selectedYear, selectedBuildingId] });
      queryClient.invalidateQueries({ queryKey: ['owner-audit-trail', selectedMonth, selectedYear] });
      
      // Show toast notification
      toast.warning('تم رفض مصروف', {
        description: data.description_ar || 'تم رفض المصروف',
      });
    });

    // Admin collection event
    const unsubscribeAdminCollection = on('admin_collection', async (data: any) => {
      console.log('Admin collection:', data);
      
      // Get current financial summary to calculate increase (use total summary for animation)
      const currentSummary = await queryClient.fetchQuery({
        queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear],
        queryFn: () => ownerApi.getTotalFinancialSummary(selectedMonth, selectedYear),
      });
      
      // Invalidate and refetch relevant queries with exact parameters
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['owner-dashboard', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.invalidateQueries({ queryKey: ['owner-dashboard', selectedMonth, selectedYear] }),
        queryClient.invalidateQueries({ queryKey: ['owner-financial-summary', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.invalidateQueries({ queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear] }),
        queryClient.invalidateQueries({ queryKey: ['owner-audit-trail', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.invalidateQueries({ queryKey: ['owner-audit-trail', selectedMonth, selectedYear] }),
        queryClient.invalidateQueries({ queryKey: ['owner-receipts', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.invalidateQueries({ queryKey: ['owner-receipts', selectedMonth, selectedYear] }),
        queryClient.invalidateQueries({ queryKey: ['owner-expense-receipts', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.invalidateQueries({ queryKey: ['owner-expense-receipts', selectedMonth, selectedYear] }),
      ]);
      
      // Force refetch the financial summary queries
      await Promise.all([
        queryClient.refetchQueries({ queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear] }),
        queryClient.refetchQueries({ queryKey: ['owner-financial-summary', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.refetchQueries({ queryKey: ['owner-dashboard', selectedMonth, selectedYear, selectedBuildingId] }),
        queryClient.refetchQueries({ queryKey: ['owner-dashboard', selectedMonth, selectedYear] }),
      ]);
      
      // Wait a bit for queries to complete, then calculate increase
      setTimeout(async () => {
        try {
          const newSummary = await queryClient.fetchQuery({
            queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear],
            queryFn: () => ownerApi.getTotalFinancialSummary(selectedMonth, selectedYear),
          });
          
          const increase = (newSummary?.net_amount || 0) - (currentSummary?.net_amount || 0);
          if (increase > 0) {
            triggerNetAmountAnimation(increase);
          }
        } catch (error) {
          console.error('Error calculating increase:', error);
        }
      }, 500);
      
      // Show toast notification
      toast.success('تم تسجيل مجموعة من الإدارة', {
        description: `مبلغ: ${data.amount?.toLocaleString() || ''} دينار`,
      });
    });

    return () => {
      unsubscribePayment();
      unsubscribeExpenseApproved();
      unsubscribeExpenseRejected();
      unsubscribeAdminCollection();
    };
  }, [socket, isConnected, on, queryClient, selectedMonth, selectedYear, selectedBuildingId, triggerNetAmountAnimation]);

  return (
    <ProtectedRoute allowedRoles={['owner']}>
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 min-h-screen ios-safe-area flex flex-col pb-20 md:pb-24" dir="rtl">
        <MobileOwnerDashboard
          month={selectedMonth}
          year={selectedYear}
          onMonthChange={setSelectedMonth}
          onYearChange={setSelectedYear}
          selectedBuildingId={selectedBuildingId}
          onBuildingChange={setSelectedBuildingId}
        />
      </div>
    </ProtectedRoute>
  );
}

export default function OwnerDashboard() {
  return (
    <OwnerAnimationProvider>
      <OwnerDashboardContent />
    </OwnerAnimationProvider>
  );
}
