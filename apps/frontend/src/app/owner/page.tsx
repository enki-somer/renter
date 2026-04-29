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
    if (!socket || !isConnected) {
      console.log('⚠️ Socket not connected:', { socket: !!socket, isConnected });
      return;
    }
    
    console.log('✅ Socket connected, setting up event listeners...');

    // Payment recorded event
    const unsubscribePayment = on('payment_recorded', async (data: any) => {
      console.log('🔔 Payment recorded event received:', data);
      
      // Get current financial summary to calculate increase (use total summary for animation)
      const currentSummary = await queryClient.fetchQuery({
        queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear],
        queryFn: () => ownerApi.getTotalFinancialSummary(selectedMonth, selectedYear),
      });
      
      console.log('📊 Current summary before refetch:', currentSummary);
      
      // Aggressively invalidate all owner-related queries (remove from cache)
      queryClient.removeQueries({ queryKey: ['owner-dashboard'] });
      queryClient.removeQueries({ queryKey: ['owner-financial-summary'] });
      queryClient.removeQueries({ queryKey: ['owner-total-financial-summary'] });
      queryClient.removeQueries({ queryKey: ['owner-audit-trail'] });
      queryClient.removeQueries({ queryKey: ['owner-receipts'] });
      queryClient.removeQueries({ queryKey: ['owner-expense-receipts'] });
      
      console.log('🗑️ Cleared all owner query caches');
      
      // Force immediate refetch of active queries
      await queryClient.refetchQueries({ 
        queryKey: ['owner-total-financial-summary'],
        type: 'active',
      });
      await queryClient.refetchQueries({ 
        queryKey: ['owner-financial-summary'],
        type: 'active',
      });
      await queryClient.refetchQueries({ 
        queryKey: ['owner-dashboard'],
        type: 'active',
      });
      
      console.log('🔄 Force refetch completed');
      
      // Wait for queries to stabilize, then calculate increase
      setTimeout(async () => {
        try {
          const newSummary = await queryClient.fetchQuery({
            queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear],
            queryFn: () => ownerApi.getTotalFinancialSummary(selectedMonth, selectedYear),
          });
          
          console.log('📊 New summary after refetch:', newSummary);
          
          const increase = (newSummary?.net_amount || 0) - (currentSummary?.net_amount || 0);
          console.log('📈 Net amount increase:', increase);
          
          if (increase > 0) {
            triggerNetAmountAnimation(increase);
          }
        } catch (error) {
          console.error('Error calculating increase:', error);
        }
      }, 800);
      
      // Show toast notification
      toast.success('تم تسجيل دفعة جديدة', {
        description: `مبلغ: ${data.amount?.toLocaleString() || ''} دينار`,
      });
    });

    // Expense approved event
    const unsubscribeExpenseApproved = on('expense_approved', async (data: any) => {
      console.log('🔔 Expense approved event received:', data);
      
      // Aggressively clear caches
      queryClient.removeQueries({ queryKey: ['owner-dashboard'] });
      queryClient.removeQueries({ queryKey: ['owner-financial-summary'] });
      queryClient.removeQueries({ queryKey: ['owner-total-financial-summary'] });
      queryClient.removeQueries({ queryKey: ['owner-audit-trail'] });
      queryClient.removeQueries({ queryKey: ['owner-expense-receipts'] });
      
      console.log('🗑️ Cleared query caches for expense approval');
      
      // Force refetch active queries
      await queryClient.refetchQueries({ 
        queryKey: ['owner-total-financial-summary'],
        type: 'active',
      });
      await queryClient.refetchQueries({ 
        queryKey: ['owner-financial-summary'],
        type: 'active',
      });
      await queryClient.refetchQueries({ 
        queryKey: ['owner-dashboard'],
        type: 'active',
      });
      await queryClient.refetchQueries({ 
        queryKey: ['owner-expense-receipts'],
        type: 'active',
      });
      
      console.log('🔄 Expense refetch completed');
      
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

    // Advance created event
    const unsubscribeAdvanceCreated = on('advance_created', async (data: any) => {
      console.log('Advance created:', data);
      
      // Invalidate advances summary
      await queryClient.invalidateQueries({ queryKey: ['owner-advances-summary'] });
      await queryClient.refetchQueries({ queryKey: ['owner-advances-summary'] });
      
      // Show toast notification
      toast.info('تم تسجيل سلفة جديدة', {
        description: `مبلغ: ${data.amount?.toLocaleString() || ''} دينار`,
      });
    });

    // Advance auto-settled event (bulk settlements from collection)
    const unsubscribeAdvanceAutoSettled = on('advance_auto_settled', async (data: any) => {
      console.log('🔔 Advance AUTO-SETTLED event received:', data);
      
      // Get current financial summary to calculate change
      const currentSummary = await queryClient.fetchQuery({
        queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear],
        queryFn: () => ownerApi.getTotalFinancialSummary(selectedMonth, selectedYear),
      });
      
      console.log('📊 Current summary before auto-settlement refetch:', currentSummary);
      
      // Aggressively clear all caches
      queryClient.removeQueries({ queryKey: ['owner-dashboard'] });
      queryClient.removeQueries({ queryKey: ['owner-financial-summary'] });
      queryClient.removeQueries({ queryKey: ['owner-total-financial-summary'] });
      queryClient.removeQueries({ queryKey: ['owner-audit-trail'] });
      queryClient.removeQueries({ queryKey: ['owner-advances-summary'] });
      
      console.log('🗑️ Cleared caches for auto-settlement');
      
      // Force refetch all active queries
      await queryClient.refetchQueries({ 
        queryKey: ['owner-total-financial-summary'],
        type: 'active',
      });
      await queryClient.refetchQueries({ 
        queryKey: ['owner-financial-summary'],
        type: 'active',
      });
      await queryClient.refetchQueries({ 
        queryKey: ['owner-dashboard'],
        type: 'active',
      });
      await queryClient.refetchQueries({ 
        queryKey: ['owner-advances-summary'],
        type: 'active',
      });
      
      console.log('🔄 Auto-settlement refetch completed');
      
      // Wait for queries, then calculate change
      setTimeout(async () => {
        try {
          const newSummary = await queryClient.fetchQuery({
            queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear],
            queryFn: () => ownerApi.getTotalFinancialSummary(selectedMonth, selectedYear),
          });
          
          console.log('📊 New summary after auto-settlement:', newSummary);
          
          const change = (newSummary?.net_amount || 0) - (currentSummary?.net_amount || 0);
          console.log('📈 Net amount change:', change);
          
          if (change > 0) {
            triggerNetAmountAnimation(change);
          }
        } catch (error) {
          console.error('Error calculating change after auto-settlement:', error);
        }
      }, 800);
      
      // Show toast notification
      toast.success('تم خصم من السلفة تلقائياً', {
        description: `مبلغ الخصم: ${data.total_deducted?.toLocaleString() || ''} دينار`,
      });
    });

    // Advance settled event (manual settlement)
    const unsubscribeAdvanceSettled = on('advance_settled', async (data: any) => {
      console.log('🔔 Advance settled event received:', data);
      
      // Get current financial summary to calculate change
      const currentSummary = await queryClient.fetchQuery({
        queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear],
        queryFn: () => ownerApi.getTotalFinancialSummary(selectedMonth, selectedYear),
      });
      
      console.log('📊 Current summary before settlement refetch:', currentSummary);
      
      // Aggressively clear all caches
      queryClient.removeQueries({ queryKey: ['owner-dashboard'] });
      queryClient.removeQueries({ queryKey: ['owner-financial-summary'] });
      queryClient.removeQueries({ queryKey: ['owner-total-financial-summary'] });
      queryClient.removeQueries({ queryKey: ['owner-audit-trail'] });
      queryClient.removeQueries({ queryKey: ['owner-advances-summary'] });
      
      console.log('🗑️ Cleared caches for settlement');
      
      // Force refetch all active queries
      await queryClient.refetchQueries({ 
        queryKey: ['owner-total-financial-summary'],
        type: 'active',
      });
      await queryClient.refetchQueries({ 
        queryKey: ['owner-financial-summary'],
        type: 'active',
      });
      await queryClient.refetchQueries({ 
        queryKey: ['owner-dashboard'],
        type: 'active',
      });
      await queryClient.refetchQueries({ 
        queryKey: ['owner-advances-summary'],
        type: 'active',
      });
      
      console.log('🔄 Settlement refetch completed');
      
      // Wait for queries, then calculate increase and animate
      setTimeout(async () => {
        try {
          const newSummary = await queryClient.fetchQuery({
            queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear],
            queryFn: () => ownerApi.getTotalFinancialSummary(selectedMonth, selectedYear),
          });
          
          console.log('📊 New summary after settlement:', newSummary);
          
          const increase = (newSummary?.net_amount || 0) - (currentSummary?.net_amount || 0);
          console.log('📈 Net amount change:', increase);
          
          if (increase > 0) {
            triggerNetAmountAnimation(increase);
          }
        } catch (error) {
          console.error('Error calculating increase after settlement:', error);
        }
      }, 800);
      
      // Show toast notification
      toast.success(data.is_fully_settled ? 'تم تسوية السلفة كاملة' : 'تم تسوية جزء من السلفة', {
        description: `مبلغ التسوية: ${data.settled_amount?.toLocaleString() || ''} دينار`,
      });
    });

    // Admin collection event
    const unsubscribeAdminCollection = on('admin_collection', async (data: any) => {
      console.log('🔔 Admin collection event received:', data);
      
      // Get current financial summary to calculate increase (use total summary for animation)
      const currentSummary = await queryClient.fetchQuery({
        queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear],
        queryFn: () => ownerApi.getTotalFinancialSummary(selectedMonth, selectedYear),
      });
      
      console.log('📊 Current summary before admin collection refetch:', currentSummary);
      
      // Aggressively clear all caches
      queryClient.removeQueries({ queryKey: ['owner-dashboard'] });
      queryClient.removeQueries({ queryKey: ['owner-financial-summary'] });
      queryClient.removeQueries({ queryKey: ['owner-total-financial-summary'] });
      queryClient.removeQueries({ queryKey: ['owner-audit-trail'] });
      queryClient.removeQueries({ queryKey: ['owner-receipts'] });
      queryClient.removeQueries({ queryKey: ['owner-expense-receipts'] });
      
      console.log('🗑️ Cleared caches for admin collection');
      
      // Force refetch all active queries
      await queryClient.refetchQueries({ 
        queryKey: ['owner-total-financial-summary'],
        type: 'active',
      });
      await queryClient.refetchQueries({ 
        queryKey: ['owner-financial-summary'],
        type: 'active',
      });
      await queryClient.refetchQueries({ 
        queryKey: ['owner-dashboard'],
        type: 'active',
      });
      
      console.log('🔄 Admin collection refetch completed');
      
      // Wait for queries to stabilize, then calculate increase
      setTimeout(async () => {
        try {
          const newSummary = await queryClient.fetchQuery({
            queryKey: ['owner-total-financial-summary', selectedMonth, selectedYear],
            queryFn: () => ownerApi.getTotalFinancialSummary(selectedMonth, selectedYear),
          });
          
          console.log('📊 New summary after admin collection:', newSummary);
          
          const increase = (newSummary?.net_amount || 0) - (currentSummary?.net_amount || 0);
          console.log('📈 Net amount increase:', increase);
          
          if (increase > 0) {
            triggerNetAmountAnimation(increase);
          }
        } catch (error) {
          console.error('Error calculating increase:', error);
        }
      }, 800);
      
      // Show toast notification
      toast.success('تم تسجيل مجموعة من الإدارة', {
        description: `مبلغ: ${data.amount?.toLocaleString() || ''} دينار`,
      });
    });

    return () => {
      unsubscribePayment();
      unsubscribeExpenseApproved();
      unsubscribeExpenseRejected();
      unsubscribeAdvanceCreated();
      unsubscribeAdvanceAutoSettled();
      unsubscribeAdvanceSettled();
      unsubscribeAdminCollection();
    };
  }, [socket, isConnected, on, queryClient, selectedMonth, selectedYear, selectedBuildingId, triggerNetAmountAnimation]);

  return (
    <ProtectedRoute allowedRoles={['owner']}>
      <div
        className="flex min-h-screen flex-col bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 ios-safe-area"
        dir="rtl"
      >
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
