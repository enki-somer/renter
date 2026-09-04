'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Building2, 
  Home, 
  Users, 
  DollarSign, 
  TrendingUp,
  Plus
} from 'lucide-react';
import { Building, OccupiedUnit } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { BuildingFilters } from '../../utils/buildingFilters';

interface BuildingsHeroSectionProps {
  buildings: Building[];
  occupiedUnits?: OccupiedUnit[];
  allUnits?: Array<{
    id: string;
    building_id: string;
  }>;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onCreateBuilding: () => void;
  filters: BuildingFilters;
  onFiltersChange: (filters: BuildingFilters) => void;
}

export default function BuildingsHeroSection({
  buildings,
  occupiedUnits = [],
  allUnits = [],
  searchTerm,
  onSearchChange,
  onCreateBuilding,
  filters,
  onFiltersChange
}: BuildingsHeroSectionProps) {
  const [animatedStats, setAnimatedStats] = useState({
    totalBuildings: 0,
    totalUnits: 0,
    totalRevenue: 0,
    averageOccupancy: 0
  });
  const stats = useMemo(() => {
    if (!buildings.length) {
      return {
        totalBuildings: 0,
        totalUnits: 0,
        totalRevenue: 0,
        averageOccupancy: 0
      };
    }

    const totalUnits = allUnits.length;
    const totalOccupiedUnits = occupiedUnits.length;
    const totalRevenue = occupiedUnits.reduce((total, unit) => {
      const monthlyAmount = unit.rent_type === 'annual' 
        ? unit.rent_amount / 12 
        : unit.rent_amount;
      return total + monthlyAmount;
    }, 0);
    const averageOccupancy = totalUnits > 0 ? (totalOccupiedUnits / totalUnits) * 100 : 0;
    
    return {
      totalBuildings: buildings.length,
      totalUnits,
      totalRevenue,
      averageOccupancy: Math.round(averageOccupancy)
    };
  }, [buildings, occupiedUnits, allUnits]);

  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const stepDuration = duration / steps;

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;
      
      setAnimatedStats({
        totalBuildings: Math.floor(stats.totalBuildings * progress),
        totalUnits: Math.floor(stats.totalUnits * progress),
        totalRevenue: Math.floor(stats.totalRevenue * progress),
        averageOccupancy: Math.floor(stats.averageOccupancy * progress)
      });

      if (currentStep >= steps) {
        clearInterval(timer);
        setAnimatedStats(stats);
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [stats]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'IQD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const occupancyFilterValue = filters.status?.includes('vacant')
    ? (filters.status.length === 1 ? 'vacant' : 'mixed')
    : filters.status && filters.status.length > 0
    ? 'occupied'
    : 'all';

  const handleOccupancyFilter = (value: 'all' | 'vacant' | 'occupied') => {
    const newFilters = { ...filters };
    if (value === 'all') {
      delete newFilters.status;
    } else if (value === 'vacant') {
      newFilters.status = ['vacant'];
    } else {
      newFilters.status = ['full', 'partial', 'attention'];
    }
    onFiltersChange(newFilters);
  };

  const statCards = [
    {
      label: 'إجمالي المباني',
      value: animatedStats.totalBuildings,
      icon: Building2,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
      trend: 'text-green-500',
    },
    {
      label: 'إجمالي الوحدات',
      value: animatedStats.totalUnits.toLocaleString(),
      icon: Home,
      iconBg: 'bg-cyan-50',
      iconColor: 'text-cyan-600',
      trend: 'text-blue-500',
    },
    {
      label: 'الإيراد الشهري',
      value: formatCurrency(animatedStats.totalRevenue),
      icon: DollarSign,
      iconBg: 'bg-violet-50',
      iconColor: 'text-violet-600',
      trend: 'text-purple-500',
      compact: true,
    },
    {
      label: 'متوسط الإشغال',
      value: `${animatedStats.averageOccupancy}%`,
      icon: Users,
      iconBg: 'bg-orange-50',
      iconColor: 'text-orange-600',
      trend: 'text-orange-500',
    },
  ];

  return (
    <div className="relative overflow-hidden">
      <div className="relative z-10">
        <div className="px-6 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-4xl lg:text-5xl font-bold mb-2 text-slate-900">
                إدارة المباني
              </h1>
              <div className="h-1 w-24 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full" />
            </div>
          </div>
        </div>

        <div className="px-6 pb-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 ${card.iconBg} rounded-xl flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 ${card.iconColor}`} />
                    </div>
                    <TrendingUp className={`w-5 h-5 ${card.trend}`} />
                  </div>
                  <p className="text-sm text-slate-500 mb-1">{card.label}</p>
                  <p className={`${card.compact ? 'text-2xl' : 'text-3xl'} font-bold text-slate-900`}>
                    {card.value}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="px-6 pb-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
            <div className="flex flex-col lg:flex-row gap-4 items-stretch">
              <div className="flex-[2] min-w-[200px] relative">
                <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="البحث في المباني..."
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="pr-12 text-right bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-primary/40 focus:ring-primary/20 h-12 w-full"
                />
              </div>

              <Select
                value={filters.buildingId || 'all'}
                onValueChange={(value) => {
                  const newFilters = { ...filters };
                  if (value === 'all') delete newFilters.buildingId;
                  else newFilters.buildingId = value;
                  onFiltersChange(newFilters);
                }}
              >
                <SelectTrigger className="bg-white border-slate-200 text-slate-800 h-12 w-[150px] shrink-0">
                  <SelectValue placeholder="اختر المبنى" />
                </SelectTrigger>
                <SelectContent className="bg-white border-slate-200">
                  <SelectItem value="all" className="text-gray-900">جميع المباني</SelectItem>
                  {buildings.map((b) => (
                    <SelectItem key={b.id} value={b.id} className="text-gray-900">
                      {b.name_ar || b.name || b.id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={occupancyFilterValue === 'mixed' ? 'all' : occupancyFilterValue}
                onValueChange={(v) => handleOccupancyFilter(v as 'all' | 'vacant' | 'occupied')}
              >
                <SelectTrigger className="bg-white border-slate-200 text-slate-800 h-12 w-[110px] shrink-0">
                  <SelectValue placeholder="حالة الإشغال" />
                </SelectTrigger>
                <SelectContent className="bg-white border-slate-200">
                  <SelectItem value="all" className="text-gray-900">الكل</SelectItem>
                  <SelectItem value="vacant" className="text-gray-900">فارغ</SelectItem>
                  <SelectItem value="occupied" className="text-gray-900">مشغول</SelectItem>
                </SelectContent>
              </Select>

              <Button
                onClick={onCreateBuilding}
                className="bg-primary text-white hover:bg-primary/90 h-12 px-5 font-semibold shadow-sm shrink-0 whitespace-nowrap"
              >
                <Plus className="w-4 h-4 ml-2 shrink-0" />
                <span>إنشاء مبنى جديد</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
