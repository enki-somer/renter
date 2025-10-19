import { useQuery } from '@tanstack/react-query';
import { leaseApi } from '../lib/api';
import { Lease } from '../types';

export function useUnitLease(unitId: string) {
  const { data: leases = [], isLoading, error, refetch } = useQuery({
    queryKey: ['leases', 'unit', unitId],
    queryFn: async () => {
      console.log(`🔍 Frontend: Fetching leases for unit ${unitId}`);
      const result = await leaseApi.getByUnitId(unitId);
      console.log(`📊 Frontend: Received ${result.length} leases for unit ${unitId}:`, result);
      return result;
    },
    staleTime: 0, // Always fetch fresh data
    refetchOnWindowFocus: true,
    retry: 3,
  });

  const activeLease = leases.find(lease => lease.status === 'active');
  const isOccupied = !!activeLease;

  console.log(`🏠 Unit ${unitId} status:`, {
    totalLeases: leases.length,
    activeLease: activeLease ? 'Found' : 'Not found',
    isOccupied,
    leases: leases.map(l => ({ id: l.id, status: l.status, renter_id: l.renter_id }))
  });

  return {
    leases,
    activeLease,
    isOccupied,
    isLoading,
    error,
    refetch,
  };
}
