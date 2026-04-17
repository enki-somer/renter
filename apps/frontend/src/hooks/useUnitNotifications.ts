'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi, notificationsApi } from '../lib/api';
import { OccupiedUnit, Unit } from '../types';

export type UnitNotificationType = 'collection' | 'complaint' | 'complaint_resolved' | 'lease_ending';

export interface UnitNotification {
  type: UnitNotificationType;
  id: string;
  title_ar: string;
  created_at: string;
  isRead: boolean;
  read_at?: string;
  /** Complaint ID for navigation */
  complaintId?: string;
  /** Lease ID for navigation */
  leaseId?: string;
  /** Renter ID for navigation (e.g. TenantProfileModal) */
  renterId?: string;
  /** FCM notification ID for marking as read */
  fcmNotificationId?: string;
}

const COLLECTION_NOTIFICATION_TYPES = [
  'payment_collected',
  'promotional_payment_collected',
  'insurance_collected',
];

const HOURS_72_MS = 72 * 60 * 60 * 1000;

function isWithin72h(dateStr: string): boolean {
  const d = new Date(dateStr).getTime();
  return Date.now() - d < HOURS_72_MS;
}

export interface UseUnitNotificationsParams {
  buildingId: string | undefined;
  units: Unit[];
  occupiedUnits: OccupiedUnit[];
  /** Local read IDs (complaints, lease) - no backend; mark when admin clicks view */
  readIds?: Set<string>;
}

export function useUnitNotifications({
  buildingId,
  units,
  occupiedUnits,
  readIds,
}: UseUnitNotificationsParams): Map<string, UnitNotification[]> {
  const { data: complaints = [] } = useQuery({
    queryKey: ['complaints', 'building', buildingId],
    queryFn: () => adminApi.getComplaints(undefined, buildingId),
    enabled: !!buildingId,
    staleTime: 60000,
  });

  const { data: fcmNotificationsData } = useQuery({
    queryKey: ['notifications', 'fcm'],
    queryFn: () => notificationsApi.getNotifications({ limit: 100 }),
    staleTime: 30000,
  });
  const fcmNotifications = fcmNotificationsData?.notifications ?? [];

  return useMemo(() => {
    const map = new Map<string, UnitNotification[]>();
    const today = new Date();
    const todayDate = today.getDate();

    for (const unit of units) {
      const leaseFromUnit = unit.lease as any;
      const leaseFromApi = occupiedUnits.find(
        (l) =>
          l.unit_id === unit.id ||
          l.id === unit.id ||
          (l.unit_number === unit.unit_number &&
            l.building_id === unit.building_id)
      );
      // Normalize lease: occupiedUnits has flat structure (payment_day, payment_status, lease_id at top level)
      const lease = leaseFromUnit
        ? { ...leaseFromUnit, id: leaseFromUnit.id, renter_id: leaseFromUnit.renter_id ?? leaseFromUnit.renter?.id }
        : leaseFromApi
        ? {
            payment_day: leaseFromApi.payment_day,
            payment_status: leaseFromApi.payment_status,
            lease_end_date: leaseFromApi.lease_end_date,
            id: leaseFromApi.lease_id || leaseFromApi.id,
            renter_id: leaseFromApi.renter_id,
          }
        : null;
      const isOccupied = !!lease;

      const notifs: UnitNotification[] = [];

      // 1. Collection notifications from FCM panel (when collector collects payment for this unit)
      const unitFcmCollections = fcmNotifications.filter((n: any) => {
        if (!COLLECTION_NOTIFICATION_TYPES.includes(n.type)) return false;
        const d = n.data || {};
        if (d.building_id !== buildingId) return false;
        const matchByUnitId = d.unit_id && d.unit_id === unit.id;
        const matchByUnitNumber =
          d.unit_number &&
          (d.unit_number === unit.unit_number || d.unit_number === unit.unit_display_name);
        return matchByUnitId || matchByUnitNumber;
      });
      for (const n of unitFcmCollections) {
        const isRead = !!n.read_at || (readIds?.has(n.id) ?? false);
        if (!isRead || isWithin72h(n.read_at || n.created_at)) {
          notifs.push({
            type: 'collection',
            id: n.id,
            title_ar: n.title_ar || n.body_ar || 'تحصيل جديد',
            created_at: n.created_at,
            isRead,
            read_at: n.read_at || undefined,
            leaseId: (n.data as any)?.lease_id,
            fcmNotificationId: n.id,
          });
        }
      }

      // 2. Complaints (unresolved or resolved within 72h)
      const unitComplaints = complaints.filter(
        (c: any) => c.unit_id === unit.id && c.building_id === unit.building_id
      );
      for (const c of unitComplaints) {
        const isResolved = c.status === 'resolved' || c.status === 'closed';
        if (!isResolved) {
          notifs.push({
            type: c.status === 'resolved' ? 'complaint_resolved' : 'complaint',
            id: c.id,
            title_ar: c.status === 'resolved'
              ? `شكوى من ${c.tenant_name || 'مستأجر'} - بانتظار موافقة المستأجر`
              : `شكوى من ${c.tenant_name || 'مستأجر'}`,
            created_at: c.created_at,
            isRead: readIds?.has(c.id) ?? false,
            complaintId: c.id,
          });
        } else if (isWithin72h(c.updated_at || c.created_at)) {
          notifs.push({
            type: c.status === 'resolved' ? 'complaint_resolved' : 'complaint',
            id: c.id,
            title_ar: c.status === 'resolved'
              ? `شكوى من ${c.tenant_name || 'مستأجر'} - بانتظار موافقة المستأجر`
              : `شكوى من ${c.tenant_name || 'مستأجر'} (مغلقة)`,
            created_at: c.created_at,
            isRead: true,
            read_at: c.updated_at,
            complaintId: c.id,
          });
        }
      }

      // 3. Lease ending soon (within 30 days)
      if (isOccupied && lease.lease_end_date) {
        const leaseEnd = new Date(lease.lease_end_date);
        const daysUntilEnd = Math.ceil(
          (leaseEnd.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
        );
        if (daysUntilEnd >= 0 && daysUntilEnd <= 30) {
          const leaseEndingId = `lease-ending-${unit.id}`;
          notifs.push({
            type: 'lease_ending',
            id: leaseEndingId,
            title_ar: `العقد ينتهي خلال ${daysUntilEnd} يوم`,
            created_at: lease.lease_end_date,
            isRead: readIds?.has(leaseEndingId) ?? false,
            leaseId: lease.id,
            renterId: (lease as any).renter_id,
          });
        }
      }

      if (notifs.length > 0) {
        map.set(unit.id, notifs);
      }
    }

    return map;
  }, [units, occupiedUnits, complaints, fcmNotifications, buildingId, readIds]);
}
