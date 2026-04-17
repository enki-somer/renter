'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi, notificationsApi } from '../lib/api';
import { OccupiedUnit, Unit } from '../types';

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

export interface UseBuildingUnreadCountsParams {
  buildings: { id: string }[];
  units: (Unit & { building_id?: string })[];
  occupiedUnits: OccupiedUnit[];
  /** Map floor_id -> building_id when units lack building_id */
  floorToBuilding?: Map<string, string>;
}

export function useBuildingUnreadCounts({
  buildings,
  units,
  occupiedUnits,
  floorToBuilding,
}: UseBuildingUnreadCountsParams): Map<string, number> {
  const { data: complaints = [] } = useQuery({
    queryKey: ['complaints', 'all'],
    queryFn: () => adminApi.getComplaints(),
    staleTime: 60000,
  });

  const { data: fcmNotificationsData } = useQuery({
    queryKey: ['notifications', 'fcm'],
    queryFn: () => notificationsApi.getNotifications({ limit: 100 }),
    staleTime: 30000,
  });
  const fcmNotifications = fcmNotificationsData?.notifications ?? [];

  return useMemo(() => {
    const map = new Map<string, number>();
    const today = new Date();

    const getBuildingId = (u: { building_id?: string; floor_id?: string }) =>
      u.building_id ?? (u.floor_id && floorToBuilding?.get(u.floor_id));

    for (const building of buildings) {
      const buildingUnits = units.filter(
        (u) => getBuildingId(u) === building.id
      );
      let unread = 0;

      for (const unit of buildingUnits) {
        const leaseFromUnit = unit.lease as any;
        const leaseFromApi = occupiedUnits.find(
          (l) =>
            l.unit_id === unit.id ||
            l.id === unit.id ||
            (l.unit_number === unit.unit_number &&
              l.building_id === unit.building_id)
        );
        const lease = leaseFromUnit
          ? { ...leaseFromUnit, lease_end_date: leaseFromUnit.lease_end_date }
          : leaseFromApi
          ? { lease_end_date: leaseFromApi.lease_end_date }
          : null;
        const isOccupied = !!lease;

        // FCM collection (unread)
        const unitFcm = fcmNotifications.filter((n: any) => {
          if (!COLLECTION_NOTIFICATION_TYPES.includes(n.type)) return false;
          const d = n.data || {};
          if (d.building_id !== building.id) return false;
          const matchUnit =
            (d.unit_id && d.unit_id === unit.id) ||
            (d.unit_number &&
              (d.unit_number === unit.unit_number || d.unit_number === unit.unit_display_name));
          return matchUnit;
        });
        for (const n of unitFcm) {
          if (!n.read_at) unread++;
          else if (isWithin72h(n.read_at || n.created_at)) {
            /* read but within 72h - don't count as unread */
          }
        }

        // Complaints (unresolved = unread)
        const unitComplaints = complaints.filter(
          (c: any) => c.unit_id === unit.id && c.building_id === building.id
        );
        for (const c of unitComplaints) {
          const resolved = c.status === 'resolved' || c.status === 'closed';
          if (!resolved) unread++;
        }

        // Lease ending (always unread on list page - no readIds)
        if (isOccupied && lease?.lease_end_date) {
          const leaseEnd = new Date(lease.lease_end_date);
          const daysUntilEnd = Math.ceil(
            (leaseEnd.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
          );
          if (daysUntilEnd >= 0 && daysUntilEnd <= 30) unread++;
        }
      }

      if (unread > 0) map.set(building.id, unread);
    }

    return map;
  }, [buildings, units, occupiedUnits, complaints, fcmNotifications, floorToBuilding]);
}
