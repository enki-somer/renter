'use client';

import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  Home,
  Users,
  DollarSign,
  Plus,
  Settings,
} from 'lucide-react';
import InteractiveUnitCard from './InteractiveUnitCard';

interface FloorData {
  id: string;
  floor_number: number;
  name?: string;
  name_ar?: string;
  units: any[];
  occupiedUnits: any[];
  revenue: number;
}

interface FloorAccordionProps {
  floor: FloorData;
  isExpanded: boolean;
  onToggle: () => void;
  occupiedUnits: any[];
  onAddUnit?: (floorId: string) => void;
  onFloorSettings?: (floorId: string) => void;
  onViewUnitDetails?: (unit: any) => void;
  onEditUnit?: (unit: any) => void;
  onMoreUnitActions?: (unit: any) => void;
  onManageLease?: (unit: any, lease: any) => void;
  onRenterDetails?: (renter: any) => void;
  onAddRenter?: (unit: any) => void;
  onDeleteUnit?: (unit: any) => void;
  onVacateUnit?: (unit: any, lease: any, renter: any) => void;
  onRenewLease?: (unit: any, lease: any, renter: any) => void;
  onCancelLease?: (unit: any, lease: any, renter: any) => void;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('ar-IQ', {
    style: 'currency',
    currency: 'IQD',
    maximumFractionDigits: 0,
  }).format(amount);

export default function FloorAccordion({
  floor,
  isExpanded,
  onToggle,
  occupiedUnits,
  onAddUnit,
  onFloorSettings,
  onViewUnitDetails,
  onEditUnit,
  onMoreUnitActions,
  onManageLease,
  onRenterDetails,
  onAddRenter,
  onDeleteUnit,
  onCancelLease,
}: FloorAccordionProps) {
  const occupancyPct =
    floor.units.length > 0
      ? (floor.occupiedUnits.length / floor.units.length) * 100
      : 0;

  const occColor =
    occupancyPct >= 80
      ? '#34d399'
      : occupancyPct >= 50
      ? '#fbbf24'
      : '#f87171';

  return (
    <div
      id={`floor-${floor.id}`}
      className="rounded-2xl overflow-hidden transition-all duration-300"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: isExpanded
          ? '1px solid rgba(255,255,255,0.1)'
          : '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* ── Floor Header (always visible) ── */}
      <div
        className="px-6 py-4 cursor-pointer select-none"
        onClick={e => {
          e.preventDefault();
          e.stopPropagation();
          onToggle();
        }}
      >
        <div className="flex items-center justify-between gap-4">
          {/* Floor identity */}
          <div className="flex items-center gap-4 min-w-0">
            <div
              className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm"
              style={{
                background: 'rgba(109,22,37,0.25)',
                border: '1px solid rgba(109,22,37,0.4)',
                color: '#e8dcc8',
              }}
            >
              {floor.floor_number}
            </div>
            <div className="min-w-0">
              <h3
                className="text-base font-semibold leading-tight truncate"
                style={{ color: '#e8dcc8' }}
              >
                {floor.name_ar || `طابق ${floor.floor_number}`}
              </h3>
            </div>
          </div>

          {/* Stats + chevron */}
          <div className="flex items-center gap-5 flex-shrink-0">
            {/* Quick stats */}
            <div className="hidden sm:flex items-center gap-5 text-sm">
              <div className="flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5" style={{ color: 'rgba(232,220,200,0.4)' }} />
                <span style={{ color: 'rgba(232,220,200,0.6)' }}>
                  {floor.units.length} وحدة
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" style={{ color: '#34d399' }} />
                <span style={{ color: 'rgba(52,211,153,0.85)' }}>
                  {floor.occupiedUnits.length} مستأجرة
                </span>
              </div>
              {floor.revenue > 0 && (
                <div className="flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5" style={{ color: '#fbbf24' }} />
                  <span style={{ color: 'rgba(251,191,36,0.85)' }}>
                    {formatCurrency(floor.revenue)}
                  </span>
                </div>
              )}
            </div>

            {/* Occupancy mini-bar */}
            <div className="hidden md:flex items-center gap-3">
              <div
                className="w-20 h-1.5 rounded-full overflow-hidden"
                style={{ background: 'rgba(255,255,255,0.08)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${occupancyPct}%`, background: occColor }}
                />
              </div>
              <span
                className="text-xs font-semibold tabular-nums w-9 text-left"
                style={{ color: occColor }}
              >
                {occupancyPct.toFixed(0)}%
              </span>
            </div>

            {/* Chevron */}
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
              style={{
                background: 'rgba(255,255,255,0.05)',
                color: 'rgba(232,220,200,0.5)',
              }}
            >
              {isExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Floor Content (expanded) ── */}
      {isExpanded && (
        <div
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
        >
          {/* Actions bar */}
          <div
            className="px-6 py-3 flex items-center justify-end gap-2"
            style={{ background: 'rgba(0,0,0,0.15)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}
          >
            <button
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                onAddUnit?.(floor.id);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
              style={{
                background: 'rgba(109,22,37,0.4)',
                border: '1px solid rgba(109,22,37,0.6)',
                color: '#e8dcc8',
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              إضافة وحدة
            </button>
            <button
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                onFloorSettings?.(floor.id);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs transition-all"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'rgba(232,220,200,0.6)',
              }}
            >
              <Settings className="w-3.5 h-3.5" />
              إعدادات الطابق
            </button>
          </div>

          {/* Units grid */}
          <div className="p-6">
            {floor.units.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {floor.units.map(unit => (
                  <InteractiveUnitCard
                    key={unit.id}
                    unit={unit}
                    occupiedUnits={occupiedUnits}
                    onViewDetails={onViewUnitDetails}
                    onEditUnit={onEditUnit}
                    onMoreActions={onMoreUnitActions}
                    onManageLease={onManageLease}
                    onRenterDetails={onRenterDetails}
                    onAddRenter={onAddRenter}
                    onDeleteUnit={onDeleteUnit}
                    onCancelLease={onCancelLease}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: 'rgba(255,255,255,0.05)' }}
                >
                  <Home className="w-6 h-6" style={{ color: 'rgba(232,220,200,0.25)' }} />
                </div>
                <p className="text-sm mb-4" style={{ color: 'rgba(232,220,200,0.4)' }}>
                  لا توجد وحدات في هذا الطابق
                </p>
                <button
                  onClick={e => {
                    e.preventDefault();
                    e.stopPropagation();
                    onAddUnit?.(floor.id);
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all"
                  style={{
                    background: 'rgba(109,22,37,0.4)',
                    border: '1px solid rgba(109,22,37,0.6)',
                    color: '#e8dcc8',
                  }}
                >
                  <Plus className="w-4 h-4" />
                  إضافة أول وحدة
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
