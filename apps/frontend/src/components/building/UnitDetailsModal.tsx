'use client';

import { useState, useEffect } from 'react';
import { X, User, FileText, AlertCircle } from 'lucide-react';
import { Unit, Renter, Lease } from '../../types';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import TenantProfileModal from './TenantProfileModal';
import UnitTenantRecordsSection from './UnitTenantRecordsSection';
import ContractViewer from '../lease/ContractViewer';

type UnitDetailsInitialTab = 'payments' | 'complaints' | 'insurance';

interface UnitDetailsModalProps {
  unit: Unit;
  renter?: Renter;
  lease?: Lease;
  isOpen: boolean;
  onClose: () => void;
  onManageLease?: (unit: Unit, lease: Lease) => void;
  onRenterDetails?: (renter: Renter) => void;
  isPendingLease?: boolean;
  pendingRenterName?: string;
  onCreateLease?: () => void;
  onEditRenter?: () => void;
  onAddRenter?: (unit: Unit) => void;
  initialActiveTab?: UnitDetailsInitialTab;
  initialShowTenantProfile?: boolean;
}

export default function UnitDetailsModal({
  unit,
  renter,
  lease,
  isOpen,
  onClose,
  onManageLease,
  onRenterDetails,
  isPendingLease,
  pendingRenterName,
  onCreateLease,
  onEditRenter,
  onAddRenter,
  initialActiveTab,
  initialShowTenantProfile,
}: UnitDetailsModalProps) {
  const [showTenantProfile, setShowTenantProfile] = useState(!!initialShowTenantProfile);
  const [showContractViewer, setShowContractViewer] = useState(false);

  useEffect(() => {
    if (isOpen && initialShowTenantProfile) {
      setShowTenantProfile(true);
    }
  }, [isOpen, initialShowTenantProfile]);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <Card className="w-full max-w-3xl overflow-hidden flex flex-col max-h-[94vh]">

          {/* ── Header ─────────────────────────────────────────────────────── */}
          <div className="flex items-center justify-between px-7 py-5 border-b bg-gradient-to-r from-primary/5 to-primary/10">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full overflow-hidden bg-primary/10 flex items-center justify-center shrink-0 border-2 border-primary/20">
                {renter?.profile_picture ? (
                  <img src={renter.profile_picture} alt="" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-7 h-7 text-primary" />
                )}
              </div>
              <div>
                <h2 className="text-xl font-bold text-black">
                  {renter
                    ? renter.name
                    : isPendingLease
                    ? pendingRenterName || 'مستأجر'
                    : 'الوحدة فارغة'}
                </h2>
                <p className="text-base text-maroon mt-0.5">
                  وحدة {unit.unit_display_name || unit.unit_number}
                </p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-lg h-9 w-9 shrink-0">
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* ── Body ───────────────────────────────────────────────────────── */}
          <div className="px-7 py-6 overflow-y-auto flex-1">

            {/* Pending lease state */}
            {isPendingLease && (onCreateLease || onEditRenter) ? (
              <div className="text-center py-4 space-y-4">
                <p className="text-sm text-muted-foreground">
                  تم إنشاء المستأجر ولكن لم يتم إنشاء العقد بعد.
                </p>
                <div className="flex flex-wrap gap-3 justify-center">
                  {onCreateLease && (
                    <Button onClick={() => { onClose(); onCreateLease(); }} className="flex items-center gap-2 h-9 text-sm">
                      <FileText className="w-4 h-4" />
                      إنشاء العقد
                    </Button>
                  )}
                  {onEditRenter && (
                    <Button variant="outline" onClick={() => { onClose(); onEditRenter(); }} className="flex items-center gap-2 h-9 text-sm">
                      <User className="w-4 h-4" />
                      تعديل المستأجر
                    </Button>
                  )}
                </div>
              </div>

            /* Occupied state */
            ) : renter && lease ? (
              <div className="space-y-4">
                {/* Records section */}
                <UnitTenantRecordsSection
                  renterId={renter.id}
                  renter={renter}
                  lease={lease}
                  unit={unit}
                  initialActiveTab={initialActiveTab}
                />

                {/* Action buttons */}
                <div className="flex gap-3">
                  <Button
                    className="flex-1 flex items-center justify-center gap-2 h-11 text-base"
                    onClick={() => setShowTenantProfile(true)}
                  >
                    <User className="w-4 h-4" />
                    بيانات المستأجر
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 flex items-center justify-center gap-2 h-11 text-base"
                    onClick={() => setShowContractViewer(true)}
                  >
                    <FileText className="w-4 h-4" />
                    إدارة العقد
                  </Button>
                </div>
              </div>

            /* Empty state */
            ) : !isPendingLease ? (
              <div className="text-center py-6 space-y-2">
                <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium text-black">الوحدة فارغة</p>
                
                <div className="space-y-2 pt-2 flex flex-col items-center ">
                  <p className="text-xs" style={{ color: '#9ca3af' }}>
                    متاحة للإيجار
                  </p>
                  {onAddRenter && (
                    <Button
                      onClick={e => {
                        e.stopPropagation();
                        onAddRenter(unit);
                      }}
                      className="flex items-center gap-2 h-9 text-sm cursor-pointer"
                    >
                      <User className="w-4 h-4" />
                      تعيين مستأجر
                    </Button>
                  )}
                </div>
              </div>
            ) : null}

          </div>
        </Card>
      </div>

      {/* Tenant profile modal */}
      {showTenantProfile && renter?.id && (
        <TenantProfileModal
          renterId={renter.id}
          leaseId={lease?.id}
          unit={unit}
          onClose={() => setShowTenantProfile(false)}
        />
      )}

      {/* Contract viewer modal */}
      {showContractViewer && lease?.id && (
        <ContractViewer
          leaseId={lease.id}
          onClose={() => setShowContractViewer(false)}
        />
      )}
    </>
  );
}
