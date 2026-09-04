'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { buildingApi, renterApi, ownerApi, floorApi, unitApi, leaseApi } from '../lib/api';
import { 
  Building2, Users, Briefcase, Home as HomeIcon, Square
} from 'lucide-react';
import AdminLayout from '../components/layout/AdminLayout';
import { LoadingSpinner } from '../components/ui/UnifiedLoadingSystem';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import { useIsMobile } from '../hooks/useMediaQuery';
import { useAuth } from '../hooks/useAuth';

// Animated counter component
function AnimatedNumber({ value, duration = 1000 }: { value: number; duration?: number }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTime: number;
    const startValue = displayValue;
    const endValue = value;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const current = Math.floor(startValue + (endValue - startValue) * easeOutQuart);
      
      setDisplayValue(current);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setDisplayValue(endValue);
      }
    };

    requestAnimationFrame(animate);
  }, [value, duration]);

  return <>{displayValue}</>;
}

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  gradient: string;
  iconBg: string;
  iconColor: string;
  delay?: number;
}

function StatCard({ title, value, icon: Icon, gradient, iconBg, iconColor, delay = 0 }: StatCardProps) {
  const isUnitCard = title.includes('مستاجره') || title.includes('فارغه');
  const occupancyRate = title.includes('مستاجره') && value > 0 ? 100 : title.includes('فارغه') ? 0 : undefined;

  return (
    <div
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white/80 backdrop-blur-sm border border-slate-200/80 p-6 shadow-sm transition-all duration-500 hover:scale-[1.02] hover:shadow-lg hover:border-slate-300"
      style={{
        animationDelay: `${delay}ms`,
        animation: 'fadeInUp 0.6s ease-out forwards',
        opacity: 0,
      }}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-[0.07] transition-opacity duration-500`} />
      
      <div className="relative z-10 flex h-full flex-col">
        <div className="flex items-center justify-between mb-6">
          <div className={`relative p-4 rounded-2xl ${iconBg} shadow-sm group-hover:scale-110 transition-transform duration-300`}>
            <Icon className={`relative h-7 w-7 ${iconColor}`} />
          </div>
          {occupancyRate !== undefined && (
            <div className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
              {occupancyRate}%
            </div>
          )}
        </div>

        <div className="mb-2">
          <div className="text-4xl lg:text-5xl font-bold text-slate-900 mb-1 tracking-tight">
            <AnimatedNumber value={value} />
          </div>
        </div>

        <div className="text-sm font-medium text-slate-500 group-hover:text-slate-700 transition-colors duration-300">
          {title}
        </div>

        <div className="mt-auto pt-4 border-t border-slate-100">
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            {isUnitCard ? (
              <div
                className={`h-full bg-gradient-to-r ${gradient} rounded-full transition-all duration-1000 ease-out`}
                style={{
                  width: occupancyRate !== undefined ? `${occupancyRate}%` : '0%',
                }}
              />
            ) : (
              <div className={`h-full bg-gradient-to-r ${gradient} rounded-full w-1/3 opacity-40`} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden isolate"
      style={{ contain: 'paint', transform: 'translateZ(0)' }}
    >
      <div className="dashboard-mesh absolute inset-0" />
      <div className="dashboard-blob dashboard-blob-1 top-[-12%] left-[8%] h-[28rem] w-[28rem] bg-blue-400/45" />
      <div className="dashboard-blob dashboard-blob-2 top-[18%] left-[-10%] h-[24rem] w-[24rem] bg-emerald-400/40" />
      <div className="dashboard-blob dashboard-blob-3 bottom-[-14%] left-[28%] h-[26rem] w-[26rem] bg-violet-400/40" />
      <div className="dashboard-blob dashboard-blob-4 bottom-[8%] left-[12%] h-[22rem] w-[22rem] bg-rose-400/35" />
      <div className="dashboard-blob dashboard-blob-5 top-[42%] left-[42%] h-[20rem] w-[20rem] bg-amber-300/35" />
    </div>
  );
}

export default function Home() {
  const router = useRouter();
  const isMobile = useIsMobile();
  const { user } = useAuth();

  // Redirect admin users on mobile devices to collectors page
  useEffect(() => {
    if (isMobile && user?.role === 'admin') {
      router.replace('/collectors');
    }
  }, [isMobile, router, user]);

  // Fetch buildings
  const { data: buildings = [], isLoading: isLoadingBuildings } = useQuery({
    queryKey: ['buildings'],
    queryFn: buildingApi.getAll,
  });

  // Fetch renters
  const { data: renters = [], isLoading: isLoadingRenters } = useQuery({
    queryKey: ['renters'],
    queryFn: renterApi.getAll,
  });

  // Fetch owners
  const { data: owners = [], isLoading: isLoadingOwners } = useQuery({
    queryKey: ['owners'],
    queryFn: ownerApi.getAll,
  });

  // Fetch all floors for all buildings
  const { data: allFloors = [] } = useQuery({
    queryKey: ['floors', 'all'],
    queryFn: async () => {
      if (!buildings?.length) return [];
      const floorsPromises = buildings.map(building => 
        floorApi.getByBuildingId(building.id)
      );
      const floorsArrays = await Promise.all(floorsPromises);
      return floorsArrays.flat();
    },
    enabled: !!buildings?.length,
    staleTime: 5 * 60 * 1000,
  });

  // Fetch all units
  const { data: allUnits = [] } = useQuery({
    queryKey: ['units', 'all'],
    queryFn: async () => {
      if (!allFloors?.length) return [];
      const unitsPromises = allFloors.map(floor => 
        unitApi.getByFloorId(floor.id, false)
      );
      const unitsArrays = await Promise.all(unitsPromises);
      return unitsArrays.flat();
    },
    enabled: !!allFloors?.length,
    staleTime: 5 * 60 * 1000,
  });

  // Fetch occupied units
  const { data: occupiedUnits = [] } = useQuery({
    queryKey: ['units', 'occupied'],
    queryFn: leaseApi.getOccupiedUnits,
    staleTime: 5 * 60 * 1000,
  });

  // Calculate statistics
  const stats = useMemo(() => {
    const totalBuildings = buildings.length;
    const totalRenters = renters.length;
    const totalOwners = owners.length;
    const totalUnits = allUnits.length;
    const rentedUnits = occupiedUnits.length;
    const emptyUnits = totalUnits - rentedUnits;

    return {
      totalBuildings,
      totalRenters,
      totalOwners,
      totalUnits,
      rentedUnits,
      emptyUnits,
    };
  }, [buildings, renters, owners, allUnits, occupiedUnits]);

  const isLoading = isLoadingBuildings || isLoadingRenters || isLoadingOwners;

  if (isLoading) {
    return (
      <ProtectedRoute allowedRoles={['admin']}>
        <AdminLayout>
          <div className="relative flex h-[100dvh] max-h-[100dvh] items-center justify-center overflow-hidden">
            <DashboardBackdrop />
            <div className="relative z-10 [&_p]:text-slate-600">
              <LoadingSpinner size="xl" text="جاري تحميل البيانات..." />
            </div>
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  const occupancyRate = stats.totalUnits > 0 ? Math.round((stats.rentedUnits / stats.totalUnits) * 100) : 0;

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminLayout>
        <div className="relative flex min-h-[100dvh] flex-col overflow-x-hidden xl:h-[100dvh] xl:max-h-[100dvh] xl:overflow-hidden">
          <DashboardBackdrop />

          <div className="relative z-10 flex min-h-0 flex-1 items-center px-6 py-8 lg:px-12">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 lg:gap-7">
              <div className="shrink-0">
                <h1 className="mb-3 text-4xl font-bold text-slate-900 lg:text-5xl">
                  لوحة التحكم الرئيسية
                </h1>
                <div className="h-1 w-24 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
                <p className="mt-4 text-lg text-slate-500">
                  نظرة شاملة على إحصائيات وإدارة النظام
                </p>
              </div>

              <div className="grid shrink-0 grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-5">
                <StatCard
                  title="عدد المباني"
                  value={stats.totalBuildings}
                  icon={Building2}
                  gradient="from-blue-500 to-cyan-500"
                  iconBg="bg-gradient-to-br from-blue-50 to-cyan-50"
                  iconColor="text-blue-600"
                  delay={0}
                />

                <StatCard
                  title="كم مستاجر"
                  value={stats.totalRenters}
                  icon={Users}
                  gradient="from-green-500 to-emerald-500"
                  iconBg="bg-gradient-to-br from-green-50 to-emerald-50"
                  iconColor="text-green-600"
                  delay={100}
                />

                <StatCard
                  title="كم مالك"
                  value={stats.totalOwners}
                  icon={Briefcase}
                  gradient="from-orange-500 to-amber-500"
                  iconBg="bg-gradient-to-br from-orange-50 to-amber-50"
                  iconColor="text-orange-600"
                  delay={200}
                />

                <StatCard
                  title="كم وحده مستاجره"
                  value={stats.rentedUnits}
                  icon={HomeIcon}
                  gradient="from-purple-500 to-pink-500"
                  iconBg="bg-gradient-to-br from-purple-50 to-pink-50"
                  iconColor="text-purple-600"
                  delay={300}
                />

                <StatCard
                  title="كم وحده فارغه"
                  value={stats.emptyUnits}
                  icon={Square}
                  gradient="from-red-500 to-rose-500"
                  iconBg="bg-gradient-to-br from-red-50 to-rose-50"
                  iconColor="text-red-600"
                  delay={400}
                />
              </div>

              <div className="shrink-0 rounded-2xl border border-slate-200/80 bg-white/80 px-8 py-6 shadow-sm backdrop-blur-sm">
                <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
                  <div className="w-full min-w-0 flex-1">
                    <h3 className="mb-1 text-xl font-bold text-slate-900">نسبة الإشغال الإجمالية</h3>
                    <p className="mb-4 text-sm text-slate-500">
                      {stats.rentedUnits} من {stats.totalUnits} وحدة مستأجرة
                    </p>
                    <div className="h-2.5 w-full max-w-xl overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 transition-all duration-1000 ease-out"
                        style={{ width: `${occupancyRate}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-6">
                    <div className="text-right">
                      <div className="mb-1 text-4xl font-bold tabular-nums text-slate-900">
                        {occupancyRate}%
                      </div>
                      <div className="text-sm text-slate-500">نسبة الإشغال</div>
                    </div>
                    <div className="relative h-28 w-28">
                      <svg className="h-28 w-28 -rotate-90 transform" viewBox="0 0 112 112">
                        <circle
                          cx="56"
                          cy="56"
                          r="48"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="none"
                          className="text-slate-200"
                        />
                        <circle
                          cx="56"
                          cy="56"
                          r="48"
                          stroke="url(#occupancy-gradient)"
                          strokeWidth="8"
                          fill="none"
                          strokeDasharray={`${2 * Math.PI * 48}`}
                          strokeDashoffset={`${2 * Math.PI * 48 * (1 - occupancyRate / 100)}`}
                          className="transition-all duration-1000 ease-out"
                          strokeLinecap="round"
                        />
                        <defs>
                          <linearGradient id="occupancy-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#3b82f6" />
                            <stop offset="50%" stopColor="#a855f7" />
                            <stop offset="100%" stopColor="#ec4899" />
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
}
