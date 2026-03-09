'use client';

import { useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Unit, Renter } from '../types';

export interface PendingLease {
  unitId: string;
  renterId: string;
  renterName?: string;
}

export interface UseAssignTenantFlowOptions {
  buildingId?: string;
  onRefresh?: () => void;
}

export interface UseAssignTenantFlowReturn {
  showUnifiedModal: boolean;
  showEditTenant: boolean;
  editRenterId: string | null;
  pendingLease: PendingLease | null;
  selectedUnit: Unit | null;
  handleAddRenter: (unit: Unit) => void;
  handleUnifiedModalClose: () => void;
  handleUnifiedModalSuccess: (renter: Renter) => void;
  handleUnifiedLeaseClosed: (renterId: string, renterName: string) => void;
  handleLeaseClosed: () => void;
  handleLeaseSuccess: () => void;
  handleCompleteLease: (unit: Unit) => void;
  handleEditTenant: (unit: Unit) => void;
  handleEditTenantClose: () => void;
  isPendingLeaseUnit: (unitId: string) => boolean;
}

const STORAGE_KEY_PREFIX = 'assign-tenant-pending';

export function useAssignTenantFlow(
  buildingId?: string,
  onRefresh?: () => void
): UseAssignTenantFlowReturn {
  const queryClient = useQueryClient();

  const [showUnifiedModal, setShowUnifiedModal] = useState(false);
  const [pendingLease, setPendingLease] = useState<PendingLease | null>(() => {
    if (typeof window === 'undefined' || !buildingId) return null;
    try {
      const stored = localStorage.getItem(`${STORAGE_KEY_PREFIX}-${buildingId}`);
      if (stored) return JSON.parse(stored) as PendingLease;
    } catch { /* ignore */ }
    return null;
  });
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [showEditTenant, setShowEditTenant] = useState(false);
  const [editRenterId, setEditRenterId] = useState<string | null>(null);

  const persistPendingLease = useCallback(
    (pl: PendingLease | null) => {
      if (!buildingId) return;
      try {
        const key = `${STORAGE_KEY_PREFIX}-${buildingId}`;
        if (pl) localStorage.setItem(key, JSON.stringify(pl));
        else localStorage.removeItem(key);
      } catch { /* ignore */ }
    },
    [buildingId]
  );

  const handleAddRenter = useCallback((unit: Unit) => {
    setSelectedUnit(unit);
    setShowUnifiedModal(true);
  }, []);

  const handleUnifiedModalClose = useCallback(() => {
    setShowUnifiedModal(false);
    setSelectedUnit(null);
  }, []);

  const handleUnifiedModalSuccess = useCallback(async (renter: Renter) => {
    setPendingLease(null);
    persistPendingLease(null);
    setShowUnifiedModal(false);
    setSelectedUnit(null);
    await new Promise(resolve => setTimeout(resolve, 500));
    if (buildingId) {
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
      queryClient.invalidateQueries({ queryKey: ['units', 'occupied'] });
      queryClient.invalidateQueries({ queryKey: ['renters'] });
    }
    onRefresh?.();
  }, [buildingId, queryClient, onRefresh, persistPendingLease]);

  // Called when user closes the lease step mid-way (tenant already created)
  const handleUnifiedLeaseClosed = useCallback(
    (renterId: string, renterName: string) => {
      if (selectedUnit) {
        const next: PendingLease = { unitId: selectedUnit.id, renterId, renterName };
        setPendingLease(next);
        persistPendingLease(next);
      }
      setShowUnifiedModal(false);
      setSelectedUnit(null);
    },
    [selectedUnit, persistPendingLease]
  );

  // Legacy: for completing a pending lease via UnitDetailsModal (still uses LeaseForm)
  const handleLeaseClosed = useCallback(() => {
    setShowUnifiedModal(false);
    setSelectedUnit(null);
  }, []);

  const handleLeaseSuccess = useCallback(async () => {
    setPendingLease(null);
    persistPendingLease(null);
    setShowUnifiedModal(false);
    setSelectedUnit(null);
    await new Promise(resolve => setTimeout(resolve, 500));
    if (buildingId) {
      queryClient.invalidateQueries({ queryKey: ['building', buildingId] });
      queryClient.invalidateQueries({ queryKey: ['units', 'occupied'] });
      queryClient.invalidateQueries({ queryKey: ['renters'] });
    }
    onRefresh?.();
  }, [buildingId, queryClient, onRefresh, persistPendingLease]);

  const handleCompleteLease = useCallback(
    (unit: Unit) => {
      if (!pendingLease || pendingLease.unitId !== unit.id) return;
      setSelectedUnit(unit);
      setShowUnifiedModal(true);
    },
    [pendingLease]
  );

  const isPendingLeaseUnit = useCallback(
    (unitId: string) => !!pendingLease && pendingLease.unitId === unitId,
    [pendingLease]
  );

  const handleEditTenant = useCallback(
    (unit: Unit) => {
      if (!pendingLease || pendingLease.unitId !== unit.id) return;
      setEditRenterId(pendingLease.renterId);
      setShowEditTenant(true);
    },
    [pendingLease]
  );

  const handleEditTenantClose = useCallback(() => {
    setShowEditTenant(false);
    setEditRenterId(null);
  }, []);

  return {
    showUnifiedModal,
    showEditTenant,
    editRenterId,
    pendingLease,
    selectedUnit,
    handleAddRenter,
    handleUnifiedModalClose,
    handleUnifiedModalSuccess,
    handleUnifiedLeaseClosed,
    handleLeaseClosed,
    handleLeaseSuccess,
    handleCompleteLease,
    handleEditTenant,
    handleEditTenantClose,
    isPendingLeaseUnit,
  };
}
