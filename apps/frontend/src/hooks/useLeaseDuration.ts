import { useMemo } from 'react';
import { Lease } from '../types';

export interface LeaseDuration {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  formatted: string;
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


