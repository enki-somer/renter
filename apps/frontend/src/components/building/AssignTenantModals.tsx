'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import RenterForm from '../forms/RenterForm';
import UnifiedCreateTenantModal from './UnifiedCreateTenantModal';
import { Unit, Renter } from '../../types';
import { renterApi } from '../../lib/api';
import { FullPageLoading } from '../ui/UnifiedLoadingSystem';

export interface AssignTenantModalsProps {
  showUnifiedModal: boolean;
  showEditTenant: boolean;
  editRenterId: string | null;
  selectedUnit: Unit | null;
  buildingId: string;
  onUnifiedModalSuccess: (renter: Renter) => void;
  onUnifiedModalClose: () => void;
  onUnifiedLeaseClosed: (renterId: string, renterName: string) => void;
  onEditTenantClose: () => void;
}

export default function AssignTenantModals({
  showUnifiedModal,
  showEditTenant,
  editRenterId,
  selectedUnit,
  buildingId,
  onUnifiedModalSuccess,
  onUnifiedModalClose,
  onUnifiedLeaseClosed,
  onEditTenantClose,
}: AssignTenantModalsProps) {
  const { data: editRenter, isLoading: isLoadingRenter, isFetched } = useQuery({
    queryKey: ['renters', editRenterId],
    queryFn: () => renterApi.getById(editRenterId!),
    enabled: !!showEditTenant && !!editRenterId,
  });

  useEffect(() => {
    if (showEditTenant && editRenterId && isFetched && !isLoadingRenter && !editRenter) {
      onEditTenantClose();
    }
  }, [showEditTenant, editRenterId, isFetched, isLoadingRenter, editRenter, onEditTenantClose]);

  if (showEditTenant && editRenterId) {
    if (isLoadingRenter) {
      return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <FullPageLoading text="جاري تحميل بيانات المستأجر..." />
        </div>
      );
    }
    if (editRenter) {
      return (
        <RenterForm
          renter={editRenter}
          onClose={onEditTenantClose}
          onSuccess={onEditTenantClose}
        />
      );
    }
    return null;
  }

  if (showUnifiedModal && selectedUnit) {
    return (
      <UnifiedCreateTenantModal
        unit={selectedUnit}
        buildingId={buildingId}
        onSuccess={onUnifiedModalSuccess}
        onLeaseClosed={onUnifiedLeaseClosed}
        onClose={onUnifiedModalClose}
      />
    );
  }

  return null;
}
