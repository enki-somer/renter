'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Building2, 
  Home, 
  Users, 
  DollarSign, 
  TrendingUp,
  Plus,
  RefreshCw,
  Grid3X3,
  List,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Building } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import BuildingAdvancedFilters from './BuildingAdvancedFilters';
import BuildingFilterChips from './BuildingFilterChips';
import { BuildingFilters, BuildingSortOption, getActiveFilterCount } from '../../utils/buildingFilters';

interface BuildingsHeroSectionProps {
  buildings: Building[];
  occupiedUnits?: Array<{
    id: string;
    rent_amount: number;
    rent_type: 'monthly' | 'annual';
  }>;
  allUnits?: Array<{
    id: string;
    building_id: string;
  }>;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onCreateBuilding: () => void;
  onRefresh: () => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  filters: BuildingFilters;
  onFiltersChange: (filters: BuildingFilters) => void;
  sortOption: BuildingSortOption;
  onSortChange: (sortOption: BuildingSortOption) => void;
}

export default function BuildingsHeroSection({
  buildings,
  occupiedUnits = [],
  allUnits = [],
  searchTerm,
  onSearchChange,
  onCreateBuilding,
  onRefresh,
  viewMode,
  onViewModeChange,
  filters,
  onFiltersChange,
  sortOption,
  onSortChange
}: BuildingsHeroSectionProps) {
  const [animatedStats, setAnimatedStats] = useState({
    totalBuildings: 0,
    totalUnits: 0,
    totalRevenue: 0,
    averageOccupancy: 0
  });
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Calculate stats from buildings data
  const stats = useMemo(() => {
    if (!buildings.length) {
      return {
        totalBuildings: 0,
        totalUnits: 0,
        totalRevenue: 0,
        averageOccupancy: 0
      };
    }

    // Calculate total units across all buildings using real data
    const totalUnits = allUnits.length;

    // Calculate occupied units for all buildings
    const totalOccupiedUnits = occupiedUnits.length;

    // Calculate total monthly revenue
    const totalRevenue = occupiedUnits.reduce((total, unit) => {
      const monthlyAmount = unit.rent_type === 'annual' 
        ? unit.rent_amount / 12 
        : unit.rent_amount;
      return total + monthlyAmount;
    }, 0);

    // Calculate average occupancy rate
    const averageOccupancy = totalUnits > 0 ? (totalOccupiedUnits / totalUnits) * 100 : 0;
    
    return {
      totalBuildings: buildings.length,
      totalUnits,
      totalRevenue,
      averageOccupancy: Math.round(averageOccupancy)
    };
  }, [buildings, occupiedUnits, allUnits]);

  // Animate stats on mount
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

  const activeFilterCount = getActiveFilterCount(filters);

  const handleRemoveFilter = (filterType: keyof BuildingFilters) => {
    const newFilters = { ...filters };
    delete newFilters[filterType];
    onFiltersChange(newFilters);
  };

  const handleClearAllFilters = () => {
    onFiltersChange({});
  };

  const handleApplyPreset = (presetFilters: BuildingFilters) => {
    onFiltersChange(presetFilters);
  };

  const handleResetFilters = () => {
    onFiltersChange({});
    onSortChange({ field: 'name_ar', order: 'asc' });
  };

  return (
    <div className="relative overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 gradient-hero" />
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-accent/20" />
      
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-48 translate-x-48" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/10 rounded-full translate-y-32 -translate-x-32" />
      
      <div className="relative z-10">
        {/* Main Header */}
        <div className="px-6 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            {/* Title Section */}
            <div className="text-white">
              <h1 className="text-4xl lg:text-5xl font-bold mb-2">
                إدارة المباني
              </h1>
              <p className="text-white/80 text-lg">
                إدارة شاملة لمباني العقارات والوحدات السكنية
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={onRefresh}
                className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20"
              >
                <RefreshCw className="w-4 h-4 ml-2" />
                تحديث
              </Button>
              
              <div className="flex bg-white/10 backdrop-blur-sm rounded-lg border border-white/20">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onViewModeChange('grid')}
                  className={`text-white hover:bg-white/20 ${
                    viewMode === 'grid' ? 'bg-white/20' : ''
                  }`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onViewModeChange('list')}
                  className={`text-white hover:bg-white/20 ${
                    viewMode === 'list' ? 'bg-white/20' : ''
                  }`}
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics Dashboard */}
        <div className="px-6 pb-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Buildings */}
            <div className="glass-card-dark bg-white/10 backdrop-blur-md border-white/20 p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-400" />
              </div>
              <div className="text-white">
                <p className="text-sm text-white/70 mb-1">إجمالي المباني</p>
                <p className="text-3xl font-bold">{animatedStats.totalBuildings}</p>
              </div>
            </div>

            {/* Total Units */}
            <div className="glass-card-dark bg-white/10 backdrop-blur-md border-white/20 p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Home className="w-6 h-6 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-blue-400" />
              </div>
              <div className="text-white">
                <p className="text-sm text-white/70 mb-1">إجمالي الوحدات</p>
                <p className="text-3xl font-bold">{animatedStats.totalUnits.toLocaleString()}</p>
              </div>
            </div>

            {/* Total Revenue */}
            <div className="glass-card-dark bg-white/10 backdrop-blur-md border-white/20 p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-purple-400" />
              </div>
              <div className="text-white">
                <p className="text-sm text-white/70 mb-1">الإيراد الشهري</p>
                <p className="text-2xl font-bold">{formatCurrency(animatedStats.totalRevenue)}</p>
              </div>
            </div>

            {/* Average Occupancy */}
            <div className="glass-card-dark bg-white/10 backdrop-blur-md border-white/20 p-6 rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-orange-400" />
              </div>
              <div className="text-white">
                <p className="text-sm text-white/70 mb-1">متوسط الإشغال</p>
                <p className="text-3xl font-bold">{animatedStats.averageOccupancy}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="px-6 pb-6">
          <div className="glass-card-dark bg-white/10 backdrop-blur-md border-white/20 rounded-2xl p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search Input */}
              <div className="flex-1 relative">
                <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/60 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="البحث في المباني..."
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="pr-12 text-right bg-white/10 backdrop-blur-sm border-white/20 text-white placeholder:text-white/60 focus:border-white/40 focus:ring-white/20 h-12"
                />
              </div>

              {/* Filter Button */}
              <div className="flex flex-col items-center">
                <Button
                  variant="outline"
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className={`bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 h-12 px-4 relative ${
                    showAdvancedFilters ? 'bg-white/20 shadow-lg' : ''
                  }`}
                >
                  <Filter className="w-4 h-4 ml-2" />
                  فلترة
                  {activeFilterCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {activeFilterCount}
                    </span>
                  )}
                  {showAdvancedFilters ? (
                    <ChevronUp className="w-4 h-4 mr-2" />
                  ) : (
                    <ChevronDown className="w-4 h-4 mr-2" />
                  )}
                </Button>
                {activeFilterCount === 0 && (
                  <span className="text-white/60 text-xs mt-1">فلترة سريعة</span>
                )}
              </div>

              {/* Create Building Button */}
              <Button
                onClick={onCreateBuilding}
                className="bg-white text-primary hover:bg-white/90 h-12 px-6 font-semibold shadow-lg"
              >
                <Plus className="w-4 h-4 ml-2" />
                إنشاء مبنى جديد
              </Button>
            </div>
          </div>
        </div>

        {/* Advanced Filters Panel */}
        {showAdvancedFilters && (
          <div className="px-6 pb-4">
            <BuildingAdvancedFilters
              filters={filters}
              sortOption={sortOption}
              onFiltersChange={onFiltersChange}
              onSortChange={onSortChange}
              onApplyPreset={handleApplyPreset}
              onReset={handleResetFilters}
            />
          </div>
        )}

        {/* Filter Chips */}
        <BuildingFilterChips
          filters={filters}
          sortOption={sortOption}
          onRemoveFilter={handleRemoveFilter}
          onClearAllFilters={handleClearAllFilters}
          onSortChange={onSortChange}
        />
      </div>
    </div>
  );
}
