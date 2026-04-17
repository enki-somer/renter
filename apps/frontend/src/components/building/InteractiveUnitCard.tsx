 'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Home,
  User,
  Phone,
  DollarSign,
  CheckCircle,
  AlertCircle,
  Eye,
  Edit,
  Trash2,
  RefreshCw,
  Unlock,
  XCircle,
} from 'lucide-react';
import { OccupiedUnit, Unit } from '../../types';
import { renterApi, leaseApi } from '../../lib/api';

interface InteractiveUnitCardProps {
  unit: Unit;
  occupiedUnits: OccupiedUnit[];
  onViewDetails?: (unit: Unit) => void;
  onEditUnit?: (unit: Unit) => void;
  onMoreActions?: (unit: Unit) => void;
  onManageLease?: (unit: Unit, lease: any) => void;
  onRenterDetails?: (renter: any) => void;
  onAddRenter?: (unit: Unit) => void;
  onDeleteUnit?: (unit: Unit) => void;
  onVacateUnit?: (unit: Unit, lease: any, renter: any) => void;
  onRenewLease?: (unit: Unit, lease: any, renter: any) => void;
  onCancelLease?: (unit: Unit, lease: any, renter: any) => void;
}

export default function InteractiveUnitCard({
  unit,
  occupiedUnits,
  onViewDetails,
  onEditUnit,
  onMoreActions,
  onManageLease,
  onRenterDetails,
  onAddRenter,
  onDeleteUnit,
  onVacateUnit,
  onRenewLease,
  onCancelLease,
}: InteractiveUnitCardProps) {
  const activeLease = occupiedUnits.find(
    l =>
      l.unit_id === unit.id ||
      l.id === unit.id ||
      (l.unit_number === unit.unit_number &&
        l.building_id === unit.building_id)
  );
  const isOccupied = !!activeLease;

  const { data: renter } = useQuery({
    queryKey: ['renters', activeLease?.renter_id],
    queryFn: () => renterApi.getById(activeLease!.renter_id),
    enabled: !!activeLease?.renter_id,
  });

  // When vacant, check if the unit has a recent expired/terminated lease
  const { data: unitLeases } = useQuery({
    queryKey: ['unit-leases', unit.id],
    queryFn: () => leaseApi.getByUnitId(unit.id),
    enabled: !isOccupied,
    staleTime: 30000,
  });
  const lastExpiredLease = !isOccupied
    ? unitLeases?.find(l => l.status === 'expired' || l.status === 'terminated')
    : undefined;

  const { data: expiredRenter } = useQuery({
    queryKey: ['renters', lastExpiredLease?.renter_id],
    queryFn: () => renterApi.getById(lastExpiredLease!.renter_id),
    enabled: !!lastExpiredLease?.renter_id,
  });

  return (
    <div
      className="flex flex-col rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5"
      style={{
        background: isOccupied
          ? 'rgba(16,185,129,0.07)'
          : lastExpiredLease
          ? 'rgba(251,191,36,0.05)'
          : 'rgba(255,255,255,0.04)',
        border: isOccupied
          ? '1px solid rgba(52,211,153,0.2)'
          : lastExpiredLease
          ? '1px solid rgba(251,191,36,0.2)'
          : '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
      }}
    >
      {/* Card Header */}
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2 min-w-0">
            <Home className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'rgba(232,220,200,0.4)' }} />
            <span
              className="text-sm font-semibold truncate"
              style={{ color: '#e8dcc8' }}
            >
              {unit.unit_display_name || `وحدة ${unit.unit_number}`}
            </span>
          </div>
          {/* Status badge */}
          <div className="flex-shrink-0 flex items-center gap-1">
            <span
              className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium"
              style={
                isOccupied
                  ? { background: 'rgba(52,211,153,0.15)', color: '#34d399' }
                  : lastExpiredLease
                  ? { background: 'rgba(251,191,36,0.12)', color: '#fbbf24' }
                  : { background: 'rgba(255,255,255,0.07)', color: 'rgba(232,220,200,0.45)' }
              }
            >
              {isOccupied ? (
                <CheckCircle className="w-3 h-3" />
              ) : (
                <AlertCircle className="w-3 h-3" />
              )}
              {isOccupied ? 'مستأجرة' : lastExpiredLease ? 'منتهي العقد' : 'فارغة'}
            </span>
            {activeLease?.status === 'renewed' && (
              <span
                className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24' }}
              >
                عقد مُجدد
              </span>
            )}
          </div>
        </div>

        {/* Unit meta */}
        <div className="flex items-center gap-3 text-xs" style={{ color: 'rgba(232,220,200,0.4)' }}>
          <span>{unit.unit_type_ar}</span>
          {unit.area_sqm && <span>· {unit.area_sqm} م²</span>}
          {unit.bedrooms && <span>· {unit.bedrooms} غرف</span>}
        </div>
      </div>

      {/* Tenant / Vacant info */}
      <div
        className="px-4 py-3 flex-1"
        style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
      >
        {isOccupied && renter && activeLease ? (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <User className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#34d399' }} />
              <span className="text-sm font-medium truncate" style={{ color: '#e8dcc8' }}>
                {(renter as { name_ar?: string }).name_ar || renter.name}
              </span>
            </div>
            {renter.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'rgba(232,220,200,0.3)' }} />
                <span className="text-xs" style={{ color: 'rgba(232,220,200,0.5)' }} dir="ltr">
                  {renter.phone}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <DollarSign className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#fbbf24' }} />
              <span className="text-xs" style={{ color: 'rgba(251,191,36,0.8)' }}>
                {new Intl.NumberFormat('ar-IQ', {
                  style: 'currency',
                  currency: 'IQD',
                  maximumFractionDigits: 0,
                }).format(activeLease.rent_amount)}{' '}
                {activeLease.rent_type_ar}
              </span>
            </div>
          </div>
        ) : lastExpiredLease && expiredRenter ? (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <User className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#fbbf24' }} />
              <span className="text-sm font-medium truncate" style={{ color: '#e8dcc8' }}>
                {(expiredRenter as { name_ar?: string }).name_ar || expiredRenter.name}
              </span>
            </div>
            {expiredRenter.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'rgba(232,220,200,0.3)' }} />
                <span className="text-xs" style={{ color: 'rgba(232,220,200,0.5)' }} dir="ltr">
                  {expiredRenter.phone}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#fbbf24' }} />
              <span className="text-xs" style={{ color: 'rgba(251,191,36,0.7)' }}>
                {lastExpiredLease.status_ar || 'منتهي العقد'}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5" style={{ color: 'rgba(232,220,200,0.25)' }} />
            <span className="text-xs" style={{ color: 'rgba(232,220,200,0.35)' }}>
              متاحة للإيجار
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div
        className="px-4 py-3 flex items-center gap-2"
        style={{ borderTop: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.1)' }}
      >
        {isOccupied && activeLease && renter ? (
          // Active/renewed lease: show فسخ العقد + edit
          <>
            <button
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                onCancelLease?.(unit, activeLease, renter);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-all"
              style={{
                background: 'rgba(239,68,68,0.12)',
                border: '1px solid rgba(239,68,68,0.25)',
                color: '#f87171',
              }}
            >
              <XCircle className="w-3 h-3" />
              فسخ العقد
            </button>
            <button
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                onEditUnit?.(unit);
              }}
              className="mr-auto flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-all"
              style={{
                background: 'rgba(109,22,37,0.35)',
                border: '1px solid rgba(109,22,37,0.5)',
                color: '#e8dcc8',
              }}
            >
              <Edit className="w-3 h-3" />
              تعديل
            </button>
          </>
        ) : lastExpiredLease && expiredRenter ? (
          // Expired-lease unit: show فسح and تجديد
          <>
            <button
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                onVacateUnit?.(unit, lastExpiredLease, expiredRenter);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-all"
              style={{
                background: 'rgba(239,68,68,0.12)',
                border: '1px solid rgba(239,68,68,0.25)',
                color: '#f87171',
              }}
            >
              <Unlock className="w-3 h-3" />
              فسح
            </button>
            <button
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                onRenewLease?.(unit, lastExpiredLease, expiredRenter);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-all"
              style={{
                background: 'rgba(52,211,153,0.12)',
                border: '1px solid rgba(52,211,153,0.25)',
                color: '#34d399',
              }}
            >
              <RefreshCw className="w-3 h-3" />
              تجديد
            </button>
            <button
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                onEditUnit?.(unit);
              }}
              className="mr-auto flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-all"
              style={{
                background: 'rgba(109,22,37,0.35)',
                border: '1px solid rgba(109,22,37,0.5)',
                color: '#e8dcc8',
              }}
            >
              <Edit className="w-3 h-3" />
              تعديل
            </button>
          </>
        ) : (
          // Normal: view / edit / delete
          <>
            <button
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                onViewDetails?.(unit);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-all"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'rgba(232,220,200,0.7)',
              }}
            >
              <Eye className="w-3 h-3" />
              عرض
            </button>
            <button
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                onEditUnit?.(unit);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-all"
              style={{
                background: 'rgba(109,22,37,0.35)',
                border: '1px solid rgba(109,22,37,0.5)',
                color: '#e8dcc8',
              }}
            >
              <Edit className="w-3 h-3" />
              تعديل
            </button>
            {onDeleteUnit && (
              <button
                onClick={e => {
                  e.preventDefault();
                  e.stopPropagation();
                  onDeleteUnit(unit);
                }}
                className="mr-auto flex items-center justify-center w-7 h-7 rounded-lg transition-all"
                style={{
                  background: 'rgba(239,68,68,0.1)',
                  border: '1px solid rgba(239,68,68,0.2)',
                  color: '#f87171',
                }}
                title="حذف الوحدة"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
