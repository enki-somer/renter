import { ReactNode } from 'react';
import TenantLayout from '@/components/tenant/TenantLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';

export default function TenantPortalLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={['tenant']}>
      <TenantLayout>{children}</TenantLayout>
    </ProtectedRoute>
  );
}




