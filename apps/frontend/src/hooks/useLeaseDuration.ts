import { useMemo } from 'react';
import { Lease, Payment } from '../types';

export interface LeaseDuration {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  formatted: string;
}

export interface PaymentStatus {
  status: 'up-to-date' | 'pending' | 'overdue';
  daysOverdue?: number;
  nextPaymentDate: Date;
  lastPaymentDate?: Date;
  nextPaymentAmount: number;
}

export const useLeaseDuration = (leaseStartDate: string): LeaseDuration => {
  return useMemo(() => {
    const startDate = new Date(leaseStartDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - startDate.getTime());
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const years = Math.floor(totalDays / 365);
    const months = Math.floor((totalDays % 365) / 30);
    const days = totalDays % 30;
    
    let formatted = '';
    if (years > 0) {
      formatted += `${years} سنة `;
    }
    if (months > 0) {
      formatted += `${months} شهر `;
    }
    if (days > 0) {
      formatted += `${days} يوم`;
    }
    
    if (!formatted) {
      formatted = 'أقل من يوم';
    }
    
    return {
      years,
      months,
      days,
      totalDays,
      formatted: formatted.trim()
    };
  }, [leaseStartDate]);
};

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
      nextPaymentAmount: lease.rent_amount
    };
  }, [lease, payments]);
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'IQD',
  }).format(amount);
};

export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const getOccupancyColor = (percentage: number): string => {
  if (percentage >= 80) return 'bg-green-500';
  if (percentage >= 60) return 'bg-yellow-500';
  if (percentage >= 40) return 'bg-orange-500';
  return 'bg-red-500';
};

export const getOccupancyStatus = (percentage: number): string => {
  if (percentage >= 80) return 'ممتاز';
  if (percentage >= 60) return 'جيد';
  if (percentage >= 40) return 'متوسط';
  return 'ضعيف';
};


