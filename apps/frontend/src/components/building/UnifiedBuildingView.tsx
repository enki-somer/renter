'use client';

import React, {
  useState,
  useMemo,
  useCallback,
  useRef,
  useEffect,
} from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Users,
  User,
  Home,
  DollarSign,
  Search,
  Settings,
  RefreshCw,
  Plus,
  ArrowRight,
  TrendingUp,
  LayoutGrid,
  Layers,
  X,
  Edit,
  Trash2,
  Unlock,
  ChevronLeft,
  ChevronDown,
  MapPin,
  XCircle,
} from 'lucide-react';
import { Building, Unit, Floor } from '../../types';
import { leaseApi, notificationsApi } from '../../lib/api';
import {
  useAssignTenantFlow,
  UseAssignTenantFlowReturn,
} from '../../hooks/useAssignTenantFlow';
import { useUnitNotifications } from '../../hooks/useUnitNotifications';
import AssignTenantModals from './AssignTenantModals';
import UnitNotificationIndicator from './UnitNotificationIndicator';
import UnitNotificationsModal from './UnitNotificationsModal';
import { sortUnitsByFloorAndNumber, sortUnitsByNumber } from '../../utils/floorSequenceUtils';

// ─── Helpers ────────────────────────────────────────────────────────────────

const fmtNum = (n: number) => new Intl.NumberFormat('en-US').format(n);

const fmtCurrency = (n: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'IQD',
    maximumFractionDigits: 0,
  }).format(n);

// ─── Types ──────────────────────────────────────────────────────────────────

interface UnifiedBuildingViewProps {
  building: Building;
  floors: Floor[];
  units: Unit[];
  buildingId?: string;
  assignFlow?: UseAssignTenantFlowReturn;
  onBack?: () => void;
  onRefresh: () => void;
  onAddUnit?: (floorId?: string) => void;
  onBuildingSettings?: () => void;
  onFloorSettings?: (floorId: string) => void;
  onViewUnitDetails?: (unit: Unit) => void;
  onViewUnitDetailsWithOptions?: (
    unit: Unit,
    options: {
      tab?: 'payments' | 'complaints' | 'insurance';
      showTenantProfile?: boolean;
    }
  ) => void;
  onOpenTenantProfile?: (renterId: string, leaseId: string) => void;
  onEditUnit?: (unit: Unit) => void;
  onMoreUnitActions?: (unit: Unit) => void;
  onManageLease?: (unit: Unit, lease: any) => void;
  onRenterDetails?: (renter: any) => void;
  onDeleteUnit?: (unit: Unit) => void;
  onAddRenter?: (unit: Unit) => void;
  onAssignFlowModalClosed?: () => void;
  onAssignFlowLeaseSuccess?: () => void;
  onVacateUnit?: (unit: Unit, renterId: string, renterName: string) => void;
  onRenewLease?: (unit: Unit, renterId: string, leaseId: string) => void;
  onCancelLease?: (unit: Unit, leaseId: string, renterId: string, renterName: string) => void;
}

// ─── Unit Card ──────────────────────────────────────────────────────────────

interface UnitCardProps {
  unit: Unit;
  occupiedUnits: any[];
  unitNotifications?: import('../../hooks/useUnitNotifications').UnitNotification[];
  onOpenNotificationsModal?: (unit: Unit) => void;
  onViewDetails?: (unit: Unit) => void;
  onEditUnit?: (unit: Unit) => void;
  onDeleteUnit?: (unit: Unit) => void;
  onAddRenter?: (unit: Unit) => void;
  isPendingLease?: boolean;
  pendingRenterName?: string;
  onCompleteLease?: () => void;
  onEditTenant?: () => void;
  onVacateUnit?: (unit: Unit, renterId: string, renterName: string) => void;
  onRenewLease?: (unit: Unit, renterId: string, leaseId: string) => void;
  onCancelLease?: (unit: Unit, leaseId: string, renterId: string, renterName: string) => void;
}

function UnitCard({
  unit,
  occupiedUnits,
  unitNotifications,
  onOpenNotificationsModal,
  onViewDetails,
  onEditUnit,
  onDeleteUnit,
  onAddRenter,
  isPendingLease,
  pendingRenterName,
  onCompleteLease,
  onEditTenant,
  onVacateUnit,
  onRenewLease,
  onCancelLease,
}: UnitCardProps) {
  const leaseFromUnit = unit.lease as any;
  const leaseFromApi = occupiedUnits.find(
    l => l.unit_id === unit.id || l.id === unit.id
  );
  const renterProfilePicture =
    leaseFromUnit?.renter?.profile_picture &&
    leaseFromUnit?.renter?.profile_picture_mime_type
      ? `data:${leaseFromUnit.renter.profile_picture_mime_type};base64,${leaseFromUnit.renter.profile_picture}`
      : ((leaseFromApi as any)?.renter_profile_picture ?? null);

  const lease = leaseFromUnit
    ? {
        renter_name_ar: leaseFromUnit.renter?.name,
        renter_name: leaseFromUnit.renter?.name,
        rent_amount: leaseFromUnit.rent_amount,
        rent_type: leaseFromUnit.rent_type,
        rent_type_ar: leaseFromUnit.rent_type_ar,
      }
    : leaseFromApi;
  const isOccupied = !!leaseFromUnit || !!leaseFromApi;

  // Card state for background highlight (priority order)
  const today = new Date();
  const todayDate = today.getDate();
  const paymentDay =
    leaseFromUnit?.payment_day ?? leaseFromApi?.payment_day ?? 1;
  const paymentStatus =
    leaseFromUnit?.payment_status ?? leaseFromApi?.payment_status;
  const isPromotional = leaseFromUnit?.is_promotional ?? false;
  const leaseEndDate =
    leaseFromUnit?.lease_end_date ?? leaseFromApi?.lease_end_date;
  const leaseEnd = leaseEndDate ? new Date(leaseEndDate) : null;
  const daysUntilEnd = leaseEnd
    ? Math.ceil((leaseEnd.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  const isOverdue =
    isOccupied &&
    (paymentStatus === 'unpaid' || paymentStatus === 'partial') &&
    todayDate > paymentDay;
  const isLeaseEnded =
    isOccupied && leaseEnd && daysUntilEnd !== null && daysUntilEnd < 0;
  const isLeaseEndingSoon =
    isOccupied &&
    leaseEnd &&
    daysUntilEnd !== null &&
    daysUntilEnd >= 0 &&
    daysUntilEnd <= 30;

  const cardState = isPendingLease
    ? 'pending_lease'
    : !isOccupied
      ? 'vacant'
      : isOverdue
        ? 'overdue'
        : isPromotional
          ? 'promotional'
          : isLeaseEnded
            ? 'ended'
            : isLeaseEndingSoon
              ? 'ending_soon'
              : 'occupied';

  const cardStyles: Record<
    string,
    {
      bg: string;
      border: string;
      accent: string;
      badgeBg: string;
      badgeBorder: string;
    }
  > = {
    vacant: {
      bg: '#f0f4f8',
      border: '#bfdbfe',
      accent: '#1e3a8a',
      badgeBg: 'rgba(30,58,138,0.15)',
      badgeBorder: 'rgba(30,58,138,0.4)',
    },
    pending_lease: {
      bg: '#fffbeb',
      border: '#fde68a',
      accent: '#d97706',
      badgeBg: 'rgba(217,119,6,0.12)',
      badgeBorder: 'rgba(217,119,6,0.35)',
    },
    occupied: {
      bg: '#f0fdf4',
      border: '#bbf7d0',
      accent: '#22c55e',
      badgeBg: 'rgba(34,197,94,0.12)',
      badgeBorder: 'rgba(34,197,94,0.35)',
    },
    overdue: {
      bg: '#fef2f2',
      border: '#fecaca',
      accent: '#dc2626',
      badgeBg: 'rgba(220,38,38,0.12)',
      badgeBorder: 'rgba(220,38,38,0.35)',
    },
    promotional: {
      bg: '#faf5ff',
      border: '#e9d5ff',
      accent: '#9333ea',
      badgeBg: 'rgba(147,51,234,0.12)',
      badgeBorder: 'rgba(147,51,234,0.35)',
    },
    ending_soon: {
      bg: '#fffbeb',
      border: '#fde68a',
      accent: '#d97706',
      badgeBg: 'rgba(217,119,6,0.12)',
      badgeBorder: 'rgba(217,119,6,0.35)',
    },
    ended: {
      bg: '#f1f5f9',
      border: '#cbd5e1',
      accent: '#64748b',
      badgeBg: 'rgba(100,116,139,0.12)',
      badgeBorder: 'rgba(100,116,139,0.35)',
    },
  };
  const style = cardStyles[cardState];

  return (
    <div
      className="relative overflow-hidden cursor-pointer"
      style={{
        borderRadius: 6,
        border: `2px solid ${style.accent}`,
        background: style.bg,
        boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = style.accent;
        e.currentTarget.style.boxShadow =
          '0 4px 12px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = style.accent;
        e.currentTarget.style.boxShadow = '0 1px 2px rgba(0,0,0,0.04)';
      }}
      onClick={() => onViewDetails?.(unit)}
    >
      {/* Edit + Notifications — top-left */}
      {(onEditUnit ||
        onDeleteUnit ||
        (unitNotifications &&
          unitNotifications.length > 0 &&
          onOpenNotificationsModal)) && (
        <div
          className="absolute top-2 left-2 flex items-center gap-2 z-10"
          onClick={e => e.stopPropagation()}
        >
          {unitNotifications &&
            unitNotifications.length > 0 &&
            onOpenNotificationsModal && (
              <UnitNotificationIndicator
                unit={unit}
                notifications={unitNotifications}
                onOpenModal={e => {
                  e.stopPropagation();
                  onOpenNotificationsModal(unit);
                }}
              />
            )}
          {onEditUnit && (
            <button
              onClick={e => {
                e.stopPropagation();
                onEditUnit(unit);
              }}
              className="flex items-center justify-center w-7 h-7 rounded text-xs transition-colors"
              style={{
                background: '#6d1625',
                color: '#fff',
                border: '1px solid #6d1625',
              }}
              title="تعديل"
            >
              <Edit className="w-3.5 h-3.5" />
            </button>
          )}

          {onDeleteUnit && (
            <button
              onClick={e => {
                e.stopPropagation();
                onDeleteUnit(unit);
              }}
              className="flex items-center justify-center w-7 h-7 rounded text-xs transition-colors"
              style={{
                background: '#fff',
                color: '#dc2626',
                border: '1px solid #fecaca',
              }}
              title="حذف"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      <div className="p-4 pr-5">
        {/* Status badge — semantic colors, hierarchy, icon + text */}
        <div className="mb-3">
          <span
            className="inline-flex items-center gap-2 px-3 py-1 rounded-lg text-base font-bold"
            style={{
              background: style.badgeBg,
              color: style.accent,
              border: `1px solid ${style.badgeBorder}`,
            }}
          >
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ background: style.accent }}
            />
            {cardState === 'pending_lease'
              ? 'بانتظار انشاء العقد'
              : cardState === 'overdue'
                ? 'متأخر'
                : cardState === 'promotional'
                  ? 'ترويجي'
                  : cardState === 'ending_soon'
                    ? 'ينتهي قريباً'
                    : cardState === 'ended'
                      ? 'منتهي'
                      : isOccupied
                        ? 'مستأجرة'
                        : 'فارغة'}
          </span>
        </div>

        {/* Unit number */}
        <p
          className="text-2xl font-bold tabular-nums leading-none mb-0.5"
          style={{ color: '#111827' }}
        >
          {unit.unit_number}
        </p>
        <p className="text-sm mb-4 font-medium" style={{ color: '#64748b' }}>
          {unit.unit_type_ar}
          {unit.area_sqm ? ` · ${fmtNum(unit.area_sqm)} م²` : ''}
          {unit.bedrooms ? ` · ${unit.bedrooms} غرف` : ''}
        </p>

        {/* Tenant / Vacancy info */}
        {isPendingLease && (onCompleteLease || onEditTenant) ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div
                className="flex-shrink-0 w-10 h-10 rounded-full overflow-hidden bg-amber-100 flex items-center justify-center"
                style={{ border: '2px solid #fde68a' }}
              >
                <User className="w-5 h-5 text-amber-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className="text-sm font-semibold truncate"
                  style={{ color: '#374151' }}
                >
                  {pendingRenterName || 'مستأجر'}
                </p>
                <p
                  className="text-xs font-semibold px-2 py-0.5 rounded"
                  style={{
                    color: '#b45309',
                    background: 'rgba(217,119,6,0.1)',
                  }}
                >
                  لا يوجد عقد بعد
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {onCompleteLease && (
                <button
                  onClick={e => {
                    e.stopPropagation();
                    onCompleteLease();
                  }}
                  className="text-sm px-3 py-1.5 rounded-lg border transition-all font-semibold hover:shadow-sm"
                  style={{
                    borderColor: '#d97706',
                    color: '#b45309',
                    background: '#fffbeb',
                  }}
                >
                  إنشاء العقد
                </button>
              )}
              {onEditTenant && (
                <button
                  onClick={e => {
                    e.stopPropagation();
                    onEditTenant();
                  }}
                  className="text-sm px-3 py-1.5 rounded-lg border transition-all font-medium hover:bg-slate-50"
                  style={{
                    borderColor: '#e2e8f0',
                    color: '#475569',
                    background: '#fff',
                  }}
                >
                  تعديل المستأجر
                </button>
              )}
            </div>
          </div>
        ) : isOccupied && lease ? (
          <>
            <div className="flex items-center gap-3">
              <div
                className="flex-shrink-0 w-10 h-10 rounded-full overflow-hidden bg-slate-200 flex items-center justify-center"
                style={{ border: `2px solid ${style.border}` }}
              >
                {renterProfilePicture ? (
                  <img
                    src={renterProfilePicture}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-5 h-5 text-slate-400" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className="text-base font-bold truncate"
                  style={{ color: '#1e293b' }}
                >
                  {lease.renter_name_ar || lease.renter_name || '—'}
                </p>
                <p
                  className="text-sm tabular-nums font-bold"
                  style={{ color: style.accent }}
                >
                  {fmtCurrency(lease.rent_amount)}
                  {lease.rent_type_ar ? ` / ${lease.rent_type_ar}` : ''}
                </p>
              </div>
            </div>
            {/* Active/renewed lease: فسخ العقد */}
            {cardState !== 'ended' && isOccupied && onCancelLease &&
              (() => {
                const renterId = leaseFromUnit?.renter?.id ?? leaseFromApi?.renter_id;
                const renterName = lease.renter_name_ar || lease.renter_name || '';
                const leaseId = leaseFromUnit?.id ?? leaseFromApi?.lease_id;
                return renterId && leaseId ? (
                  <div className="flex gap-2 mt-3" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        onCancelLease(unit, leaseId, renterId, renterName);
                      }}
                      className="flex items-center gap-1.5 text-sm px-3 py-2 rounded-lg border font-semibold transition-all hover:shadow-sm cursor-pointer"
                      style={{
                        borderColor: 'rgba(220,38,38,0.4)',
                        color: '#dc2626',
                        background: '#fef2f2',
                      }}
                    >
                      <XCircle className="w-4 h-4" />
                      فسخ العقد
                    </button>
                  </div>
                ) : null;
              })()}
            {/* Ended lease actions: فسح and تجديد */}
            {cardState === 'ended' &&
              (onVacateUnit || onRenewLease) &&
              (() => {
                const renterId =
                  leaseFromUnit?.renter?.id ?? leaseFromApi?.renter_id;
                const renterName =
                  lease.renter_name_ar || lease.renter_name || '';
                const leaseId = leaseFromUnit?.id ?? leaseFromApi?.lease_id;
                return renterId ? (
                  <div
                    className="flex gap-2 mt-3"
                    onClick={e => e.stopPropagation()}
                  >
                    {onVacateUnit && (
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          onVacateUnit(unit, renterId, renterName);
                        }}
                        className="flex items-center gap-1.5 text-sm px-3 py-2 rounded-lg border font-semibold transition-all hover:shadow-sm cursor-pointer"
                        style={{
                          borderColor: 'rgba(220,38,38,0.4)',
                          color: '#dc2626',
                          background: '#fef2f2',
                        }}
                      >
                        <Unlock className="w-4 h-4" />
                        فسح
                      </button>
                    )}
                    {onRenewLease && leaseId && (
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          onRenewLease(unit, renterId, leaseId);
                        }}
                        className="flex items-center gap-1.5 text-sm px-3 py-2 rounded-lg border font-semibold transition-all hover:shadow-sm cursor-pointer"
                        style={{
                          borderColor: 'rgba(34,197,94,0.4)',
                          color: '#059669',
                          background: '#f0fdf4',
                        }}
                      >
                        <RefreshCw className="w-4 h-4" />
                        تجديد
                      </button>
                    )}
                  </div>
                ) : null;
              })()}
          </>
        ) : (
          <div className="flex flex-col gap-4">
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold w-fit"
              style={{
                background: 'rgba(59,130,246,0.1)',
                color: '#2563eb',
                border: '1px solid rgba(59,130,246,0.25)',
              }}
            >
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              متاحة للإيجار
            </div>
            {onAddRenter && (
              <button
                onClick={e => {
                  e.stopPropagation();
                  onAddRenter(unit);
                }}
                className="text-sm font-medium px-3 py-2 rounded-lg border transition-all hover:shadow-sm"
                style={{
                  borderColor: '#6d1625',
                  color: '#6d1625',
                  background: '#fdf2f4',
                }}
              >
                تعيين مستأجر
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Ghost Add Tile ──────────────────────────────────────────────────────────
// Glassy/frosted CTA — gradient runs behind glass, content on top

function GhostAddTile({ onClick }: { onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative flex flex-col items-center justify-center gap-3 rounded-xl overflow-hidden focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${!hovered ? 'ghost-add-wave' : ''} ${hovered ? 'scale-[1.012]' : ''}`}
      style={{
        minHeight: 155,
        border: `2px dashed ${hovered ? '#3b82f6' : '#93c5fd'}`,
        boxShadow: hovered ? '0 4px 14px rgba(59,130,246,0.2)' : undefined,
        transition:
          'border-color 0.35s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.35s cubic-bezier(0.4, 0, 0.2, 1), transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      {/* Animated gradient — runs behind the glass */}
      <div
        className={`absolute inset-0 ${!hovered ? 'ghost-add-gradient-flow' : ''}`}
        style={{
          background: hovered
            ? 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 50%, #bfdbfe 100%)'
            : undefined,
        }}
      />
      {/* Frosted glass overlay */}
      <div
        className="absolute inset-0 rounded-[10px]"
        style={{
          background: hovered
            ? 'rgba(255,255,255,0.5)'
            : 'rgba(255,255,255,0.35)',
          backdropFilter: 'blur(12px) saturate(1.2)',
          WebkitBackdropFilter: 'blur(12px) saturate(1.2)',
          transition: 'background 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      />
      {/* Content — on top of glass */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-3">
        <span
          className="flex items-center justify-center w-12 h-12 rounded-full"
          style={{
            background: hovered
              ? 'rgba(59,130,246,0.2)'
              : 'rgba(59,130,246,0.12)',
            color: hovered ? '#2563eb' : '#3b82f6',
            transform: hovered
              ? 'translateY(-2px) scale(1.05)'
              : 'translateY(0) scale(1)',
            transition:
              'transform 0.35s cubic-bezier(0.4, 0, 0.2, 1), background 0.35s cubic-bezier(0.4, 0, 0.2, 1), color 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          <Plus className="w-7 h-7" strokeWidth={2.5} />
        </span>
        <span
          className="text-sm font-semibold"
          style={{
            color: hovered ? '#1d4ed8' : '#3b82f6',
            transition: 'color 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          إضافة وحدة
        </span>
        <span
          className="text-xs font-medium"
          style={{
            color: '#60a5fa',
            transition: 'color 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          انقر للإضافة
        </span>
      </div>
    </button>
  );
}

// ─── Empty State ─────────────────────────────────────────────────────────────

function EmptyState({
  searchTerm,
  onAddUnit,
}: {
  searchTerm: string;
  onAddUnit?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
        style={{ background: '#f1f5f9' }}
      >
        <Home className="w-5 h-5 text-slate-300" />
      </div>
      <p className="text-sm font-medium text-slate-500 mb-1">
        {searchTerm ? 'لا توجد نتائج' : 'لا توجد وحدات'}
      </p>
      <p className="text-xs text-slate-400 mb-5">
        {searchTerm
          ? 'حاول تغيير كلمة البحث أو الفلتر'
          : 'ابدأ بإضافة وحدة جديدة'}
      </p>
      {!searchTerm && onAddUnit && (
        <button
          onClick={onAddUnit}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white"
          style={{ background: '#6d1625' }}
        >
          <Plus className="w-3.5 h-3.5" />
          إضافة وحدة
        </button>
      )}
    </div>
  );
}

// ─── Go-to-Floor Banner (search found units on other floors) ───────────────────

function GoToFloorBanner({
  floor,
  isAllFloorsFilter,
  onGoToFloor,
  onDismiss,
}: {
  floor: Floor;
  isAllFloorsFilter: boolean;
  onGoToFloor: () => void;
  onDismiss: () => void;
}) {
  const label = `الوحدة التي تبحث عنها في الطابق ${floor.floor_number}`;

  return (
    <div
      role="status"
      className="flex items-center justify-between gap-4 px-5 py-3.5 rounded-xl border animate-in fade-in slide-in-from-top-2 duration-300"
      style={{
        background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
        borderColor: 'rgba(217,119,6,0.35)',
        boxShadow: '0 2px 8px rgba(217,119,6,0.12)',
      }}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'rgba(217,119,6,0.2)', color: '#b45309' }}
        >
          <MapPin className="w-5 h-5" />
        </span>
        <p className="text-sm font-bold" style={{ color: '#92400e' }}>
          {label}
        </p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={onGoToFloor}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
          style={{
            background: '#d97706',
            color: '#fff',
            boxShadow: '0 2px 4px rgba(217,119,6,0.3)',
          }}
        >
          {isAllFloorsFilter ? (
            <ChevronDown className="w-4 h-4" aria-hidden />
          ) : (
            <ChevronLeft className="w-4 h-4" aria-hidden />
          )}
          الانتقال للطابق
        </button>
        <button
          onClick={onDismiss}
          aria-label="إغلاق"
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-amber-200/50"
          style={{ color: '#92400e' }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function UnifiedBuildingView({
  building,
  floors,
  units,
  buildingId,
  assignFlow: assignFlowProp,
  onBack,
  onRefresh,
  onAddUnit,
  onBuildingSettings,
  onFloorSettings,
  onViewUnitDetails,
  onViewUnitDetailsWithOptions,
  onOpenTenantProfile,
  onEditUnit,
  onMoreUnitActions,
  onManageLease,
  onRenterDetails,
  onDeleteUnit,
  onAddRenter,
  onAssignFlowModalClosed,
  onAssignFlowLeaseSuccess,
  onVacateUnit,
  onRenewLease,
  onCancelLease,
}: UnifiedBuildingViewProps) {
  const internalAssignFlow = useAssignTenantFlow(
    buildingId && !assignFlowProp ? buildingId : undefined,
    onRefresh
  );
  const assignFlow = assignFlowProp ?? internalAssignFlow;
  const effectiveOnAddRenter = buildingId
    ? assignFlow.handleAddRenter
    : onAddRenter;
  const queryClient = useQueryClient();

  const handleMarkFcmAsRead = useCallback(
    async (notificationId: string) => {
      try {
        await notificationsApi.markAsRead(notificationId);
        queryClient.invalidateQueries({ queryKey: ['notifications', 'fcm'] });
      } catch {
        /* ignore */
      }
    },
    [queryClient]
  );

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<
    'all' | 'occupied' | 'vacant'
  >('all');
  const [activeFloorId, setActiveFloorId] = useState<string>('all');
  const [workspaceMode, setWorkspaceMode] = useState<'by-floor' | 'global'>(
    'by-floor'
  );
  const [notificationsModalUnit, setNotificationsModalUnit] =
    useState<Unit | null>(null);
  const [readNotificationIds, setReadNotificationIds] = useState<Set<string>>(
    new Set()
  );

  const { data: occupiedUnits = [] } = useQuery({
    queryKey: ['units', 'occupied'],
    queryFn: leaseApi.getOccupiedUnits,
  });

  const unitNotificationsMap = useUnitNotifications({
    buildingId,
    units,
    occupiedUnits,
    readIds: readNotificationIds,
  });

  // Helper: unit is occupied if it has lease (from building) OR matches occupiedUnits API
  const isOccupiedUnit = (u: Unit) =>
    !!u.lease ||
    occupiedUnits.some(ou => ou.id === u.id || ou.unit_id === u.id);

  // ── Stats (use building's unit.lease as primary; fallback to occupiedUnits) ──
  const stats = useMemo(() => {
    const total = units.length;
    const occupied = units.filter(isOccupiedUnit).length;
    const vacant = total - occupied;
    const occupancyRate = total > 0 ? (occupied / total) * 100 : 0;
    const monthlyRevenue = units.reduce((sum, u) => {
      if (u.lease) {
        return (
          sum +
          (u.lease.rent_type === 'annual'
            ? u.lease.rent_amount / 12
            : u.lease.rent_amount)
        );
      }
      const ou = occupiedUnits.find(o => o.id === u.id || o.unit_id === u.id);
      if (ou)
        return (
          sum +
          (ou.rent_type === 'annual' ? ou.rent_amount / 12 : ou.rent_amount)
        );
      return sum;
    }, 0);
    return { total, occupied, vacant, occupancyRate, monthlyRevenue };
  }, [units, occupiedUnits]);

  // ── Per-floor stats for rail ──────────────────────────────────────────────
  const floorStats = useMemo(
    () =>
      Object.fromEntries(
        floors.map(f => {
          const floorUnits = units.filter(u => u.floor_id === f.id);
          const occ = floorUnits.filter(isOccupiedUnit).length;
          return [
            f.id,
            { total: floorUnits.length, occ, vacant: floorUnits.length - occ },
          ];
        })
      ),
    [floors, units, occupiedUnits]
  );

  // ── Filtered units ────────────────────────────────────────────────────────
  const filteredUnits = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return units
      .filter(unit => {
        const matchSearch =
          !q ||
          unit.unit_number.toLowerCase().includes(q) ||
          unit.unit_display_name?.toLowerCase().includes(q);
        const isOcc = isOccupiedUnit(unit);
        const matchStatus =
          filterStatus === 'all' ||
          (filterStatus === 'occupied' && isOcc) ||
          (filterStatus === 'vacant' && !isOcc);
        // When searching, ignore floor filter — search globally across entire building
        const matchFloor =
          q || activeFloorId === 'all' || unit.floor_id === activeFloorId;
        return matchSearch && matchStatus && matchFloor;
      })
      .filter((u, i, arr) => i === arr.findIndex(x => x.id === u.id));
  }, [units, searchTerm, filterStatus, activeFloorId, occupiedUnits]);

  const sortedFilteredUnits = useMemo(
    () => sortUnitsByFloorAndNumber(filteredUnits, floors),
    [filteredUnits, floors]
  );

  // ── Floor groups for Mode A ───────────────────────────────────────────────
  const floorGroups = useMemo(
    () =>
      [...floors]
        .filter(f => activeFloorId === 'all' || f.id === activeFloorId)
        .sort((a, b) => a.floor_number - b.floor_number)
        .map(f => ({
          ...f,
          units: sortUnitsByNumber(filteredUnits.filter(u => u.floor_id === f.id)),
        })),
    [floors, filteredUnits, activeFloorId]
  );

  // ── Target floor for banner (when searching) ───────────────────────────────
  const targetFloorForBanner = useMemo(() => {
    if (!searchTerm.trim() || filteredUnits.length === 0) return null;
    if (activeFloorId === 'all') {
      const floorIds = [...new Set(filteredUnits.map(u => u.floor_id))];
      const floorList = floorIds
        .map(fid => floors.find(f => f.id === fid))
        .filter((f): f is Floor => !!f)
        .sort((a, b) => a.floor_number - b.floor_number);
      return floorList.length > 0 ? floorList.map(f => ({ floor: f })) : null;
    }
    const onOtherFloors = filteredUnits.filter(
      u => u.floor_id !== activeFloorId
    );
    if (onOtherFloors.length === 0) return null;
    const floorIds = [...new Set(onOtherFloors.map(u => u.floor_id))];
    return floorIds
      .map(fid => {
        const floor = floors.find(f => f.id === fid);
        return floor ? { floor } : null;
      })
      .filter((x): x is { floor: Floor } => !!x)
      .sort((a, b) => a.floor.floor_number - b.floor.floor_number);
  }, [searchTerm, activeFloorId, filteredUnits, floors]);

  const floorButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const floorSectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const [goToFloorBannerDismissed, setGoToFloorBannerDismissed] =
    useState(false);
  useEffect(() => {
    setGoToFloorBannerDismissed(false);
  }, [searchTerm]);
  const showGoToFloorBanner =
    workspaceMode === 'by-floor' &&
    !!targetFloorForBanner &&
    targetFloorForBanner.length > 0 &&
    !goToFloorBannerDismissed;

  const handleGoToFloor = useCallback(
    (floorId: string) => {
      if (activeFloorId === 'all') {
        setGoToFloorBannerDismissed(true);
        floorSectionRefs.current[floorId]?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      } else {
        setActiveFloorId(floorId);
        setGoToFloorBannerDismissed(true);
        requestAnimationFrame(() => {
          floorButtonRefs.current[floorId]?.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'nearest',
          });
        });
      }
    },
    [activeFloorId]
  );

  const occPct = Math.round(stats.occupancyRate);

  const pillActive = {
    background: '#6d1625',
    color: '#fff',
    border: '1px solid #6d1625',
    boxShadow: '0 1px 2px rgba(109,22,37,0.2)',
  };
  const pillInactive = {
    background: '#fff',
    color: '#475569',
    border: '1px solid #e2e8f0',
  };

  return (
    <div
      className="flex flex-col h-full"
      dir="rtl"
      style={{ background: '#F8F9FB' }}
    >
      {/* ══════════════════════════════════════════════════════════════
          UNIFIED HEADER — Identity + KPIs + Actions (single cohesive bar)
      ══════════════════════════════════════════════════════════════ */}
      <header
        className="flex-shrink-0 select-none"
        style={{
          background: 'linear-gradient(180deg, #0f172a 0%, #0c1322 100%)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 lg:gap-6 px-6 py-5">
          {/* Row 1: Identity + Actions */}
          <div className="flex items-center justify-between lg:justify-start gap-4 min-w-0">
            <div className="flex items-center gap-4 min-w-0">
              {onBack && (
                <button
                  onClick={onBack}
                  aria-label="العودة"
                  className="shrink-0 h-14 px-6 rounded-2xl flex items-center gap-3 cursor-pointer min-w-[140px] focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-[#0f172a] bg-white/12 border border-white/20 text-slate-100 hover:bg-white/22 hover:text-white hover:border-white/30 hover:shadow-lg hover:shadow-white/5 active:scale-[0.98] transition-all duration-200 ease-out"
                >
                  <ArrowRight className="w-6 h-6 shrink-0" />
                  <span className="text-base font-semibold">العودة</span>
                </button>
              )}
              <div className="min-w-0">
                <h1 className="text-xl font-bold text-slate-50 truncate">
                  {building.name_ar}
                </h1>
                {building.address_ar && (
                  <p className="text-base text-slate-400 truncate mt-1">
                    {building.address_ar}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 lg:hidden">
              <button
                onClick={onRefresh}
                aria-label="تحديث"
                className="w-12 h-12 rounded-xl flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-[#0f172a]"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: '#e2e8f0',
                }}
              >
                <RefreshCw className="w-5 h-5" />
              </button>
              <button
                onClick={onBuildingSettings}
                aria-label="الإعدادات"
                className="w-12 h-12 rounded-xl flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-[#0f172a]"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: '#e2e8f0',
                }}
              >
                <Settings className="w-5 h-5" />
              </button>
              <button
                onClick={() => onAddUnit?.()}
                aria-label="إضافة وحدة"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-base font-semibold bg-[#6d1625] text-white hover:bg-[#7a1a2e] focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-[#0f172a] transition-all hover:-translate-y-0.5 active:translate-y-0"
              >
                <Plus className="w-5 h-5" />
                إضافة
              </button>
            </div>
          </div>

          {/* Row 2: KPI metrics — inline stat cards */}
          <div className="flex flex-wrap items-center gap-4 lg:gap-5">
            {[
              {
                icon: <Home className="w-5 h-5" />,
                label: 'إجمالي',
                value: fmtNum(stats.total),
                valueColor: '#f8fafc',
                iconColor: '#94a3b8',
              },
              {
                icon: <Users className="w-5 h-5" />,
                label: 'مستأجرة',
                value: fmtNum(stats.occupied),
                valueColor: '#86efac',
                iconColor: '#22c55e',
              },
              {
                icon: <Home className="w-5 h-5" />,
                label: 'فارغة',
                value: fmtNum(stats.vacant),
                valueColor: stats.vacant > 0 ? '#fde047' : '#94a3b8',
                iconColor: stats.vacant > 0 ? '#fbbf24' : '#64748b',
              },
              {
                icon: <DollarSign className="w-5 h-5" />,
                label: 'الإيراد/شهر',
                value: fmtCurrency(stats.monthlyRevenue),
                valueColor: '#fde047',
                iconColor: '#fbbf24',
              },
            ].map((s, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-5 py-3 rounded-xl transition-all hover:shadow-lg"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <span style={{ color: s.iconColor }}>{s.icon}</span>
                <div className="flex items-baseline gap-2">
                  <span
                    className="text-lg font-bold tabular-nums leading-tight"
                    style={{ color: s.valueColor }}
                  >
                    {s.value}
                  </span>
                  <span
                    className="text-sm font-medium"
                    style={{ color: '#94a3b8' }}
                  >
                    {s.label}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop actions — right aligned */}
          <div className="hidden lg:flex items-center gap-3 flex-shrink-0">
            <button
              onClick={onRefresh}
              aria-label="تحديث البيانات"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-base font-medium focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-[#0f172a] transition-all min-h-[48px]"
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#e2e8f0',
              }}
            >
              <RefreshCw className="w-5 h-5" />
              تحديث
            </button>
            <button
              onClick={onBuildingSettings}
              aria-label="إعدادات المبنى"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-base font-medium focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-[#0f172a] transition-all min-h-[48px]"
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: '#e2e8f0',
              }}
            >
              <Settings className="w-5 h-5" />
              الإعدادات
            </button>
            <button
              onClick={() => onAddUnit?.()}
              aria-label="إضافة وحدة"
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-base font-semibold bg-[#6d1625] text-white hover:bg-[#7a1a2e] focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-[#0f172a] transition-all hover:-translate-y-0.5 min-h-[48px] shadow-md"
            >
              <Plus className="w-5 h-5" />
              إضافة وحدة
            </button>
          </div>
        </div>

        {/* Occupancy bar — visual indicator */}
        <div className="px-6 pb-4 pt-0">
          <div className="flex items-center gap-4">
            <span
              className="text-sm font-medium shrink-0"
              style={{ color: '#94a3b8' }}
            >
              نسبة الإشغال
            </span>
            <div
              className="flex-1 h-3 rounded-full overflow-hidden"
              style={{ background: 'rgba(255,255,255,0.1)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${occPct}%`,
                  background:
                    occPct >= 80
                      ? 'linear-gradient(90deg, #22c55e, #16a34a)'
                      : occPct >= 50
                        ? 'linear-gradient(90deg, #fbbf24, #d97706)'
                        : 'linear-gradient(90deg, #f87171, #dc2626)',
                }}
              />
            </div>
            <span
              className="text-base font-bold tabular-nums shrink-0 w-12 text-right"
              style={{
                color:
                  occPct >= 80
                    ? '#86efac'
                    : occPct >= 50
                      ? '#fde047'
                      : '#fca5a5',
              }}
            >
              {fmtNum(occPct)}%
            </span>
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════════════════════════
          ZONES 3 + 4 — FLOOR RAIL + UNIT WORKSPACE
      ══════════════════════════════════════════════════════════════ */}
      <div className="flex flex-1 min-h-0">
        {/* ── ZONE 3: FLOOR RAIL ──────────────────────────────────── */}
        <aside
          className="flex-shrink-0 flex flex-col"
          style={{
            width: 228,
            background: '#fff',
            borderLeft: '1px solid #e2e8f0',
            overflow: 'hidden',
          }}
        >
          {/* Rail header */}
          <div
            className="flex items-center justify-between px-4 py-3.5 flex-shrink-0"
            style={{ borderBottom: '1px solid #f1f5f9' }}
          >
            <span
              className="text-sm font-semibold tracking-wide"
              style={{ color: '#64748b' }}
            >
              الطوابق
            </span>
            <button
              onClick={onBuildingSettings}
              className="flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg transition-all hover:bg-[#fce7ea] focus:outline-none focus:ring-2 focus:ring-[#6d1625] focus:ring-offset-1"
              style={{ color: '#6d1625', background: '#fdf2f4' }}
              title="إدارة الطوابق"
            >
              <Plus className="w-4 h-4" />
              طابق
            </button>
          </div>

          {/* Scroll area */}
          <div className="flex-1 overflow-y-auto scrollbar-none">
            {/* All floors */}
            <button
              ref={el => {
                floorButtonRefs.current['all'] = el;
              }}
              onClick={() => setActiveFloorId('all')}
              className="w-full text-right px-4 py-3.5 transition-all rounded-r-md"
              style={{
                borderRight:
                  activeFloorId === 'all'
                    ? '3px solid #6d1625'
                    : '3px solid transparent',
                background: activeFloorId === 'all' ? '#fdf2f4' : 'transparent',
              }}
            >
              <div className="flex items-center gap-2.5">
                <Layers
                  className="w-4 h-4 flex-shrink-0"
                  style={{
                    color: activeFloorId === 'all' ? '#6d1625' : '#94a3b8',
                  }}
                />
                <span
                  className="text-base font-semibold"
                  style={{
                    color: activeFloorId === 'all' ? '#6d1625' : '#374151',
                  }}
                >
                  جميع الطوابق
                </span>
              </div>
              <p
                className="text-sm mt-1 font-medium"
                style={{ color: '#64748b', paddingInlineStart: '1.5rem' }}
              >
                {fmtNum(stats.occupied)} / {fmtNum(stats.total)} وحدة
              </p>
            </button>

            <div
              className="mx-4 my-1"
              style={{ borderTop: '1px solid #f1f5f9' }}
            />

            {/* Individual floors */}
            {floors.map(floor => {
              const fs = floorStats[floor.id] ?? {
                total: 0,
                occ: 0,
                vacant: 0,
              };
              const isActive = activeFloorId === floor.id;
              const floorOccPct =
                fs.total > 0 ? Math.round((fs.occ / fs.total) * 100) : 0;
              const SEGMENTS = 8;
              const filled = Math.round((floorOccPct / 100) * SEGMENTS);
              const barColor =
                floorOccPct >= 80
                  ? '#16a34a'
                  : floorOccPct >= 50
                    ? '#d97706'
                    : '#dc2626';

              return (
                <button
                  key={floor.id}
                  ref={el => {
                    floorButtonRefs.current[floor.id] = el;
                  }}
                  onClick={() => setActiveFloorId(floor.id)}
                  className="w-full text-right px-4 py-3.5 transition-all rounded-r-md"
                  style={{
                    borderRight: isActive
                      ? '3px solid #6d1625'
                      : '3px solid transparent',
                    background: isActive ? '#fdf2f4' : 'transparent',
                  }}
                >
                  {/* Line 1: badge + name */}
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <span
                      className="flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center text-sm font-bold tabular-nums"
                      style={
                        isActive
                          ? { background: '#6d1625', color: '#fff' }
                          : { background: '#f1f5f9', color: '#64748b' }
                      }
                    >
                      {floor.floor_number}
                    </span>
                    <span
                      className="text-base font-semibold truncate"
                      style={{ color: isActive ? '#6d1625' : '#374151' }}
                    >
                      {floor.name_ar || `طابق ${floor.floor_number}`}
                    </span>
                  </div>

                  {/* Line 2: segmented bar + X/Y */}
                  <div
                    className="flex items-center gap-2.5"
                    style={{ paddingInlineStart: '2rem' }}
                  >
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: SEGMENTS }).map((_, i) => (
                        <span
                          key={i}
                          className="w-3 h-2 rounded-sm"
                          style={{
                            background: i < filled ? barColor : '#e2e8f0',
                          }}
                        />
                      ))}
                    </div>
                    <span
                      className="text-sm font-medium tabular-nums"
                      style={{ color: '#64748b' }}
                    >
                      {fmtNum(fs.occ)}/{fmtNum(fs.total)}
                    </span>
                  </div>

                  {/* Line 3: vacancy count */}
                  {fs.vacant > 0 && (
                    <p
                      className="text-sm font-medium mt-1"
                      style={{
                        color: '#d97706',
                        paddingInlineStart: '2rem',
                      }}
                    >
                      <span
                        className="font-semibold"
                        style={{ color: '#d97706' }}
                      >
                        {fmtNum(fs.vacant)}
                      </span>{' '}
                      شاغرة
                    </p>
                  )}
                </button>
              );
            })}

            {/* Bottom spacer */}
            <div className="h-4" />
          </div>
        </aside>

        {/* ── ZONE 4: UNIT WORKSPACE ──────────────────────────────── */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Workspace toolbar */}
          <div
            className="flex-shrink-0 flex items-center gap-4 px-6 py-3.5 bg-white flex-wrap"
            style={{ borderBottom: '1px solid #e2e8f0' }}
          >
            {/* Mode toggle */}
            <div
              className="flex items-center rounded-xl p-1 flex-shrink-0"
              style={{ background: '#f1f5f9' }}
            >
              <button
                onClick={() => setWorkspaceMode('by-floor')}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
                style={
                  workspaceMode === 'by-floor'
                    ? {
                        background: '#fff',
                        color: '#0f172a',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                      }
                    : { color: '#64748b' }
                }
              >
                <Layers className="w-4 h-4" />
                حسب الطابق
              </button>
              <button
                onClick={() => setWorkspaceMode('global')}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
                style={
                  workspaceMode === 'global'
                    ? {
                        background: '#fff',
                        color: '#0f172a',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                      }
                    : { color: '#64748b' }
                }
              >
                <LayoutGrid className="w-4 h-4" />
                جميع الوحدات
              </button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="بحث عن وحدة..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pr-10 pl-10 py-2 text-sm rounded-xl border border-slate-200 bg-white outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100 transition-colors w-48"
                style={{ color: '#1e293b' }}
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                  aria-label="مسح البحث"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Status filters */}
            <div className="flex items-center gap-2">
              {(
                [
                  ['all', 'الكل'],
                  ['occupied', 'مستأجرة'],
                  ['vacant', 'فارغة'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setFilterStatus(key)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold transition-all min-h-[40px]"
                  style={filterStatus === key ? pillActive : pillInactive}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Count */}
            <span
              className="text-sm font-semibold tabular-nums"
              style={{ color: '#64748b', marginInlineStart: 'auto' }}
            >
              {fmtNum(filteredUnits.length)} وحدة
            </span>
          </div>

          {/* Workspace content */}
          <div className="flex-1 overflow-y-auto px-6 py-6">
            {showGoToFloorBanner && targetFloorForBanner?.[0] && (
              <div className="mb-5">
                <GoToFloorBanner
                  floor={targetFloorForBanner[0].floor}
                  isAllFloorsFilter={activeFloorId === 'all'}
                  onGoToFloor={() =>
                    handleGoToFloor(targetFloorForBanner[0].floor.id)
                  }
                  onDismiss={() => setGoToFloorBannerDismissed(true)}
                />
              </div>
            )}
            {workspaceMode === 'by-floor' ? (
              /* ── Mode A: By Floor ── */
              floorGroups.some(f => f.units.length > 0) ||
              floorGroups.length === 0 ? (
                floorGroups.length > 0 ? (
                  <div className="space-y-8">
                    {floorGroups.map(floor => (
                      <section
                        key={floor.id}
                        ref={el => {
                          floorSectionRefs.current[floor.id] = el;
                        }}
                      >
                        {/* Floor section header */}
                        <div className="flex items-center justify-between mb-5">
                          <div className="flex items-center gap-3">
                            <span
                              className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-sm font-bold tabular-nums"
                              style={{
                                background: 'rgba(109,22,37,0.08)',
                                color: '#6d1625',
                              }}
                            >
                              {floor.floor_number}
                            </span>
                            <h2
                              className="text-base font-bold"
                              style={{ color: '#1e293b' }}
                            >
                              {floor.name_ar || `طابق ${floor.floor_number}`}
                            </h2>
                            <span
                              className="text-sm font-medium tabular-nums"
                              style={{ color: '#64748b' }}
                            >
                              {fmtNum(floor.units.length)} وحدة
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => onFloorSettings?.(floor.id)}
                              className="flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-xl border transition-colors"
                              style={{
                                color: '#64748b',
                                borderColor: '#e2e8f0',
                                background: '#fff',
                              }}
                            >
                              <Settings className="w-4 h-4" />
                              إعدادات
                            </button>
                            <button
                              onClick={() => onAddUnit?.(floor.id)}
                              className="flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-xl transition-colors"
                              style={{ background: '#6d1625', color: '#fff' }}
                            >
                              <Plus className="w-4 h-4" />
                              وحدة
                            </button>
                          </div>
                        </div>

                        {/* Unit grid */}
                        <div className="grid grid-cols-4 gap-3">
                          {floor.units.map(unit => (
                            <UnitCard
                              key={unit.id}
                              unit={unit}
                              occupiedUnits={occupiedUnits}
                              unitNotifications={unitNotificationsMap.get(
                                unit.id
                              )}
                              onOpenNotificationsModal={
                                buildingId
                                  ? setNotificationsModalUnit
                                  : undefined
                              }
                              onViewDetails={onViewUnitDetails}
                              onEditUnit={onEditUnit}
                              onDeleteUnit={onDeleteUnit}
                              onAddRenter={effectiveOnAddRenter}
                              isPendingLease={
                                buildingId
                                  ? assignFlow.isPendingLeaseUnit(unit.id)
                                  : false
                              }
                              pendingRenterName={
                                buildingId &&
                                assignFlow.pendingLease?.unitId === unit.id
                                  ? assignFlow.pendingLease.renterName
                                  : undefined
                              }
                              onCompleteLease={
                                buildingId
                                  ? () => assignFlow.handleCompleteLease(unit)
                                  : undefined
                              }
                              onEditTenant={
                                buildingId
                                  ? () => assignFlow.handleEditTenant(unit)
                                  : undefined
                              }
                              onVacateUnit={onVacateUnit}
                              onRenewLease={onRenewLease}
                              onCancelLease={onCancelLease}
                            />
                          ))}
                          <GhostAddTile onClick={() => onAddUnit?.(floor.id)} />
                        </div>

                        <div className="mt-8 border-t border-slate-100" />
                      </section>
                    ))}
                  </div>
                ) : (
                  <EmptyState searchTerm={searchTerm} onAddUnit={onAddUnit} />
                )
              ) : (
                <EmptyState searchTerm={searchTerm} onAddUnit={onAddUnit} />
              )
            ) : /* ── Mode B: Global Units ── */
            sortedFilteredUnits.length > 0 ? (
              <div className="grid grid-cols-4 gap-3">
                {sortedFilteredUnits.map(unit => (
                  <UnitCard
                    key={unit.id}
                    unit={unit}
                    occupiedUnits={occupiedUnits}
                    unitNotifications={unitNotificationsMap.get(unit.id)}
                    onOpenNotificationsModal={
                      buildingId ? setNotificationsModalUnit : undefined
                    }
                    onViewDetails={onViewUnitDetails}
                    onEditUnit={onEditUnit}
                    onDeleteUnit={onDeleteUnit}
                    onAddRenter={effectiveOnAddRenter}
                    isPendingLease={
                      buildingId
                        ? assignFlow.isPendingLeaseUnit(unit.id)
                        : false
                    }
                    pendingRenterName={
                      buildingId && assignFlow.pendingLease?.unitId === unit.id
                        ? assignFlow.pendingLease.renterName
                        : undefined
                    }
                    onCompleteLease={
                      buildingId
                        ? () => assignFlow.handleCompleteLease(unit)
                        : undefined
                    }
                    onEditTenant={
                      buildingId
                        ? () => assignFlow.handleEditTenant(unit)
                        : undefined
                    }
                    onVacateUnit={onVacateUnit}
                    onRenewLease={onRenewLease}
                    onCancelLease={onCancelLease}
                  />
                ))}
              </div>
            ) : (
              <EmptyState searchTerm={searchTerm} onAddUnit={onAddUnit} />
            )}
          </div>
        </main>
      </div>

      {notificationsModalUnit && (
        <UnitNotificationsModal
          unit={notificationsModalUnit}
          notifications={
            unitNotificationsMap.get(notificationsModalUnit.id) ?? []
          }
          open={!!notificationsModalUnit}
          onClose={() => setNotificationsModalUnit(null)}
          onViewUnitDetails={u => {
            setNotificationsModalUnit(null);
            onViewUnitDetails?.(u);
          }}
          onViewUnitDetailsWithOptions={(u, opts) => {
            setNotificationsModalUnit(null);
            onViewUnitDetailsWithOptions?.(u, opts);
          }}
          onOpenTenantProfile={(renterId, leaseId) => {
            setNotificationsModalUnit(null);
            onOpenTenantProfile?.(renterId, leaseId);
          }}
          onManageLease={(u, lease) => {
            setNotificationsModalUnit(null);
            onManageLease?.(u, lease);
          }}
          onMarkFcmAsRead={handleMarkFcmAsRead}
          onMarkAsRead={n => {
            if (!n.fcmNotificationId) {
              setReadNotificationIds(prev => new Set(prev).add(n.id));
            }
          }}
        />
      )}

      {buildingId && (
        <AssignTenantModals
          showUnifiedModal={assignFlow.showUnifiedModal}
          showEditTenant={assignFlow.showEditTenant}
          editRenterId={assignFlow.editRenterId}
          selectedUnit={assignFlow.selectedUnit}
          buildingId={buildingId}
          onUnifiedModalSuccess={renter => {
            assignFlow.handleUnifiedModalSuccess(renter);
            onAssignFlowLeaseSuccess?.();
          }}
          onUnifiedModalClose={() => {
            assignFlow.handleUnifiedModalClose();
            onAssignFlowModalClosed?.();
          }}
          onUnifiedLeaseClosed={(renterId, renterName) => {
            assignFlow.handleUnifiedLeaseClosed(renterId, renterName);
            onAssignFlowModalClosed?.();
          }}
          onEditTenantClose={() => {
            assignFlow.handleEditTenantClose();
            onAssignFlowModalClosed?.();
          }}
        />
      )}
    </div>
  );
}
