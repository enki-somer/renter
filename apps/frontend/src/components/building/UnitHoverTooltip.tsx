'use client';

import React, { useEffect, useRef } from 'react';
import { 
  Home, 
  User, 
  Phone, 
  Mail, 
  DollarSign,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye,
  Edit,
  FileText,
  X
} from 'lucide-react';
import { Unit, Renter, Lease } from '../../types';
import { Card } from '../ui/card';
import { Button } from '../ui/button';

interface UnitHoverTooltipProps {
  unit: Unit;
  renter: Renter;
  lease: Lease;
  position: { x: number; y: number };
  onClose: () => void;
  onViewDetails?: (unit: Unit) => void;
  onManageLease?: (unit: Unit, lease: Lease) => void;
  onPaymentRecords?: (unit: Unit, lease: Lease) => void;
  onRenterDetails?: (renter: Renter) => void;
}

export default function UnitHoverTooltip({ 
  unit, 
  renter, 
  lease, 
  position, 
  onClose,
  onViewDetails,
  onManageLease,
  onPaymentRecords,
  onRenterDetails
}: UnitHoverTooltipProps) {
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  const calculateLeaseDuration = () => {
    const startDate = new Date(lease.lease_start_date);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const years = Math.floor(diffDays / 365);
    const months = Math.floor((diffDays % 365) / 30);
    const days = diffDays % 30;
    
    if (years > 0) {
      return `${years} سنة ${months} شهر ${days} يوم`;
    } else if (months > 0) {
      return `${months} شهر ${days} يوم`;
    } else {
      return `${days} يوم`;
    }
  };

  const getPaymentStatus = () => {
    // This would be calculated based on payment history
    // For now, we'll assume it's up to date
    return {
      status: 'up-to-date' as const,
      nextPayment: new Date(),
      lastPayment: new Date()
    };
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'IQD',
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const paymentStatus = getPaymentStatus();

  return (
    <div
      ref={tooltipRef}
      className="fixed z-50 pointer-events-auto"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: 'translate(-50%, -100%)'
      }}
    >
      <Card className="w-80 p-4 shadow-2xl border-0 bg-white">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Home className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                وحدة {unit.unit_number}
              </h3>
              <p className="text-sm text-gray-600">{unit.unit_type_ar}</p>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="p-1 h-6 w-6"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Renter Information */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <User className="w-4 h-4 text-green-600" />
            <span className="font-medium text-gray-900">{renter.name}</span>
          </div>
          
          <div className="space-y-1 text-sm text-gray-600">
            {renter.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-3 h-3" />
                <span dir="ltr">{renter.phone}</span>
              </div>
            )}
            
            {renter.email && (
              <div className="flex items-center gap-2">
                <Mail className="w-3 h-3" />
                <span>{renter.email}</span>
              </div>
            )}
            
            {renter.national_id && (
              <div className="flex items-center gap-2">
                <span className="text-xs">الهوية:</span>
                <span dir="ltr">{renter.national_id}</span>
              </div>
            )}
          </div>
        </div>

        {/* Lease Information */}
        <div className="mb-4 space-y-2">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-purple-600" />
            <span className="font-medium text-gray-900">
              {formatCurrency(lease.rent_amount)} {lease.rent_type_ar}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span className="text-sm text-gray-600">
              منذ {formatDate(new Date(lease.lease_start_date))}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-orange-600" />
            <span className="text-sm text-gray-600">
              مدة الإيجار: {calculateLeaseDuration()}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">يوم الدفع:</span>
            <span className="font-medium">{lease.payment_day} من كل شهر</span>
          </div>
        </div>

        {/* Payment Status */}
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="font-medium text-gray-900">حالة الدفع</span>
          </div>
          
          <div className="space-y-1 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">الحالة:</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                paymentStatus.status === 'up-to-date' 
                  ? 'bg-green-100 text-green-800'
                  : paymentStatus.status === 'pending'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'
              }`}>
                {paymentStatus.status === 'up-to-date' ? 'محدث' :
                 paymentStatus.status === 'pending' ? 'معلق' : 'متأخر'}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-600">آخر دفع:</span>
              <span>{formatDate(paymentStatus.lastPayment)}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-600">الدفعة التالية:</span>
              <span>{formatDate(paymentStatus.nextPayment)}</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('View details clicked:', unit);
              onViewDetails?.(unit);
            }}
            className="flex-1 flex items-center gap-2"
          >
            <Eye className="w-4 h-4" />
            عرض التفاصيل
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('Manage lease clicked:', unit, lease);
              onManageLease?.(unit, lease);
            }}
            className="flex-1 flex items-center gap-2"
          >
            <Edit className="w-4 h-4" />
            إدارة العقد
          </Button>
        </div>
        
        <div className="flex gap-2 mt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('Payment records clicked:', unit, lease);
              onPaymentRecords?.(unit, lease);
            }}
            className="flex-1 flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            سجل المدفوعات
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('Renter details clicked:', renter);
              onRenterDetails?.(renter);
            }}
            className="flex-1 flex items-center gap-2"
          >
            <User className="w-4 h-4" />
            بيانات المستأجر
          </Button>
        </div>

        {/* Unit Details */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-900 mb-2">تفاصيل الوحدة</h4>
          <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
            {unit.area_sqm && (
              <div>
                <span>المساحة:</span>
                <span className="font-medium mr-1">{unit.area_sqm} م²</span>
              </div>
            )}
            {unit.bedrooms && (
              <div>
                <span>غرف النوم:</span>
                <span className="font-medium mr-1">{unit.bedrooms}</span>
              </div>
            )}
            {unit.bathrooms && (
              <div>
                <span>الحمامات:</span>
                <span className="font-medium mr-1">{unit.bathrooms}</span>
              </div>
            )}
            <div>
              <span>النوع:</span>
              <span className="font-medium mr-1">{unit.unit_type_ar}</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
