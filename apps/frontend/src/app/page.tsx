'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { buildingApi, renterApi, ownerApi, floorApi, unitApi, leaseApi } from '../lib/api';
import { 
  Building2, Users, Briefcase, Home as HomeIcon, Square
} from 'lucide-react';
import AdminLayout from '../components/layout/AdminLayout';
import { FullPageLoading } from '../components/ui/UnifiedLoadingSystem';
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
  const occupancyRate = title.includes('مستاجره') && value > 0 ? 100 : title.includes('فارغه') ? 0 : undefined;
  const totalUnits = title.includes('مستاجره') || title.includes('فارغه') ? value : undefined;

  return (
    <div
      className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white/10 via-white/5 to-transparent backdrop-blur-xl border border-white/10 p-6 shadow-2xl transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:border-white/20"
      style={{
        animationDelay: `${delay}ms`,
        animation: 'fadeInUp 0.6s ease-out forwards',
        opacity: 0,
      }}
    >
      {/* Animated gradient background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
      
      {/* Glowing effect */}
      <div className="absolute -inset-1 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500" />
      
      {/* Content */}
      <div className="relative z-10">
        {/* Icon */}
        <div className="flex items-center justify-between mb-6">
          <div className={`relative p-4 rounded-2xl ${iconBg} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-2xl" />
            <Icon className={`relative h-7 w-7 ${iconColor} drop-shadow-lg`} />
          </div>
          {occupancyRate !== undefined && (
            <div className="text-xs font-semibold text-gray-300 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
              {occupancyRate}%
            </div>
          )}
        </div>

        {/* Value */}
        <div className="mb-2">
          <div className="text-4xl lg:text-5xl font-bold text-white mb-1 tracking-tight">
            <AnimatedNumber value={value} />
          </div>
        </div>

        {/* Title */}
        <div className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors duration-300">
          {title}
        </div>

        {/* Progress bar for units */}
        {(title.includes('مستاجره') || title.includes('فارغه')) && totalUnits !== undefined && (
          <div className="mt-4 pt-4 border-t border-white/10">
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div
                className={`h-full bg-gradient-to-r ${gradient} rounded-full transition-all duration-1000 ease-out`}
                style={{
                  width: occupancyRate !== undefined ? `${occupancyRate}%` : '0%',
                }}
              />
            </div>
          </div>
        )}
      </div>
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
    return <FullPageLoading text="جاري تحميل البيانات..." />;
  }

  const occupancyRate = stats.totalUnits > 0 ? Math.round((stats.rentedUnits / stats.totalUnits) * 100) : 0;

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <AdminLayout>
        <div className="relative min-h-screen p-6 lg:p-10 overflow-hidden">
          {/* Animated background elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 -left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-0 -right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-red-500/5 rounded-full blur-3xl" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto">
            {/* Page Header */}
            <div className="mb-10 lg:mb-12">
              <div className="inline-block mb-4">
                <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-3 bg-gradient-to-r from-white via-gray-100 to-gray-300 bg-clip-text text-transparent">
                  لوحة التحكم الرئيسية
                </h1>
                <div className="h-1 w-24 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full" />
              </div>
              <p className="text-lg text-gray-400 mt-4">
                نظرة شاملة على إحصائيات وإدارة النظام
              </p>
            </div>

            {/* Statistics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 lg:gap-8">
              <StatCard
                title="عدد المباني"
                value={stats.totalBuildings}
                icon={Building2}
                gradient="from-blue-500 to-cyan-500"
                iconBg="bg-gradient-to-br from-blue-500/30 to-cyan-500/20"
                iconColor="text-blue-300"
                delay={0}
              />

              <StatCard
                title="كم مستاجر"
                value={stats.totalRenters}
                icon={Users}
                gradient="from-green-500 to-emerald-500"
                iconBg="bg-gradient-to-br from-green-500/30 to-emerald-500/20"
                iconColor="text-green-300"
                delay={100}
              />

              <StatCard
                title="كم مالك"
                value={stats.totalOwners}
                icon={Briefcase}
                gradient="from-orange-500 to-amber-500"
                iconBg="bg-gradient-to-br from-orange-500/30 to-amber-500/20"
                iconColor="text-orange-300"
                delay={200}
              />

              <StatCard
                title="كم وحده مستاجره"
                value={stats.rentedUnits}
                icon={HomeIcon}
                gradient="from-purple-500 to-pink-500"
                iconBg="bg-gradient-to-br from-purple-500/30 to-pink-500/20"
                iconColor="text-purple-300"
                delay={300}
              />

              <StatCard
                title="كم وحده فارغه"
                value={stats.emptyUnits}
                icon={Square}
                gradient="from-red-500 to-rose-500"
                iconBg="bg-gradient-to-br from-red-500/30 to-rose-500/20"
                iconColor="text-red-300"
                delay={400}
              />
            </div>

            {/* Summary Card */}
            {stats.totalUnits > 0 && (
              <div className="mt-10 lg:mt-12 rounded-2xl bg-gradient-to-br from-white/10 via-white/5 to-transparent backdrop-blur-xl border border-white/10 p-8 shadow-2xl">
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white mb-2">نسبة الإشغال الإجمالية</h3>
                    <p className="text-gray-400 text-sm">
                      {stats.rentedUnits} من {stats.totalUnits} وحدة مستأجرة
                    </p>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-4xl font-bold text-white mb-1">
                        {occupancyRate}%
                      </div>
                      <div className="text-sm text-gray-400">نسبة الإشغال</div>
                    </div>
                    <div className="w-32 h-32 relative">
                      <svg className="transform -rotate-90 w-32 h-32">
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="none"
                          className="text-white/10"
                        />
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="url(#gradient)"
                          strokeWidth="8"
                          fill="none"
                          strokeDasharray={`${2 * Math.PI * 56}`}
                          strokeDashoffset={`${2 * Math.PI * 56 * (1 - occupancyRate / 100)}`}
                          className="transition-all duration-1000 ease-out"
                          strokeLinecap="round"
                        />
                        <defs>
                          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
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
            )}
          </div>

          <style jsx>{`
            @keyframes fadeInUp {
              from {
                opacity: 0;
                transform: translateY(20px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
          `}</style>
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
}
