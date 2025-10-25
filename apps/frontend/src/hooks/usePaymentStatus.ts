import { useMemo } from 'react';
import { Lease, Payment } from '../types';

export interface PaymentStatus {
  status: 'up-to-date' | 'pending' | 'overdue';
  daysOverdue?: number;
  nextPaymentDate: Date;
  lastPaymentDate?: Date;
  nextPaymentAmount: number;
  isUpcoming: boolean;
  upcomingDays: number;
}

export const usePaymentStatus = (lease: Lease, payments: Payment[] = []): PaymentStatus => {
  return useMemo(() => {
    const now = new Date();
    const leaseStart = new Date(lease.lease_start_date);
    
    // Calculate next payment date
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const paymentDay = lease.payment_day;
    
    let nextPaymentDate = new Date(currentYear, currentMonth, paymentDay);
    if (nextPaymentDate <= now) {
      nextPaymentDate = new Date(currentYear, currentMonth + 1, paymentDay);
    }
    
    // Calculate upcoming days
    const upcomingDays = Math.ceil((nextPaymentDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const isUpcoming = upcomingDays <= 7;
    
    // Find last payment
    const sortedPayments = payments
      .filter(p => p.status === 'paid')
      .sort((a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime());
    
    const lastPayment = sortedPayments[0];
    const lastPaymentDate = lastPayment ? new Date(lastPayment.payment_date) : null;
    
    // Determine status
    let status: 'up-to-date' | 'pending' | 'overdue' = 'up-to-date';
    let daysOverdue: number | undefined;
    
    if (!lastPaymentDate) {
      // No payments made yet
      const daysSinceStart = Math.floor((now.getTime() - leaseStart.getTime()) / (1000 * 60 * 60 * 24));
      if (daysSinceStart > 30) {
        status = 'overdue';
        daysOverdue = daysSinceStart - 30;
      } else {
        status = 'pending';
      }
    } else {
      // Check if last payment covers the current period
      const daysSinceLastPayment = Math.floor((now.getTime() - lastPaymentDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysSinceLastPayment > 30) {
        status = 'overdue';
        daysOverdue = daysSinceLastPayment - 30;
      } else if (daysSinceLastPayment > 15) {
        status = 'pending';
      }
    }
    
    return {
      status,
      daysOverdue,
      nextPaymentDate,
      lastPaymentDate: lastPaymentDate || undefined,
      nextPaymentAmount: lease.rent_amount,
      isUpcoming,
      upcomingDays
    };
  }, [lease, payments]);
};

export const getPaymentStatusColor = (status: PaymentStatus['status']): string => {
  switch (status) {
    case 'up-to-date':
      return 'text-green-600 bg-green-100';
    case 'pending':
      return 'text-yellow-600 bg-yellow-100';
    case 'overdue':
      return 'text-red-600 bg-red-100';
    default:
      return 'text-gray-600 bg-gray-100';
  }
};

export const getPaymentStatusText = (status: PaymentStatus['status']): string => {
  switch (status) {
    case 'up-to-date':
      return 'محدث';
    case 'pending':
      return 'معلق';
    case 'overdue':
      return 'متأخر';
    default:
      return 'غير محدد';
  }
};








