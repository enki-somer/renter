import { Building } from '../types';

export interface BuildingFilters {
  buildingId?: string;
  occupancyRange?: { min: number; max: number };
  revenueRange?: { min: number; max: number };
  unitCountRange?: { min: number; max: number };
  floorCountRange?: { min: number; max: number };
  status?: ('full' | 'partial' | 'attention' | 'vacant')[];
}

export interface BuildingSortOption {
  field: 'name' | 'name_ar' | 'occupancy' | 'revenue' | 'units' | 'floors';
  order: 'asc' | 'desc';
}

export interface BuildingWithStats extends Building {
  stats: {
    totalUnits: number;
    occupiedUnits: number;
    monthlyRevenue: number;
    occupancyRate: number;
  };
}

export interface FilterPreset {
  id: string;
  name: string;
  name_ar: string;
  filters: BuildingFilters;
}

// Filter buildings based on criteria
export const filterBuildings = (
  buildings: BuildingWithStats[],
  filters: BuildingFilters
): BuildingWithStats[] => {
  return buildings.filter(building => {
    const { stats } = building;

    // Building ID filter
    if (filters.buildingId && building.id !== filters.buildingId) {
      return false;
    }

    // Occupancy rate filter
    if (filters.occupancyRange) {
      const { min, max } = filters.occupancyRange;
      if (stats.occupancyRate < min || stats.occupancyRate > max) {
        return false;
      }
    }

    // Revenue range filter
    if (filters.revenueRange) {
      const { min, max } = filters.revenueRange;
      if (stats.monthlyRevenue < min || stats.monthlyRevenue > max) {
        return false;
      }
    }

    // Unit count range filter
    if (filters.unitCountRange) {
      const { min, max } = filters.unitCountRange;
      if (stats.totalUnits < min || stats.totalUnits > max) {
        return false;
      }
    }

    // Floor count range filter
    if (filters.floorCountRange) {
      const { min, max } = filters.floorCountRange;
      if (building.total_floors < min || building.total_floors > max) {
        return false;
      }
    }

    // Status filter (vacant = 0%, occupied = full/partial/attention)
    if (filters.status && filters.status.length > 0) {
      const isVacant = stats.occupancyRate === 0;
      const wantsVacant = filters.status.includes('vacant');
      const wantsOccupied = filters.status.some(s => ['full', 'partial', 'attention'].includes(s));

      if (wantsVacant && !wantsOccupied && !isVacant) return false;
      if (wantsOccupied && !wantsVacant && isVacant) return false;
    }

    return true;
  });
};

// Sort buildings based on criteria
export const sortBuildings = (
  buildings: BuildingWithStats[],
  sortOption: BuildingSortOption
): BuildingWithStats[] => {
  return [...buildings].sort((a, b) => {
    let aValue: string | number;
    let bValue: string | number;

    switch (sortOption.field) {
      case 'name':
        aValue = (a.name || '').toLowerCase();
        bValue = (b.name || '').toLowerCase();
        break;
      case 'name_ar':
        aValue = (a.name_ar || '').toLowerCase();
        bValue = (b.name_ar || '').toLowerCase();
        break;
      case 'occupancy':
        aValue = a.stats.occupancyRate;
        bValue = b.stats.occupancyRate;
        break;
      case 'revenue':
        aValue = a.stats.monthlyRevenue;
        bValue = b.stats.monthlyRevenue;
        break;
      case 'units':
        aValue = a.stats.totalUnits;
        bValue = b.stats.totalUnits;
        break;
      case 'floors':
        aValue = a.total_floors;
        bValue = b.total_floors;
        break;
      default:
        return 0;
    }

    if (aValue < bValue) return sortOption.order === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortOption.order === 'asc' ? 1 : -1;
    return 0;
  });
};

// Check if filters are active
export const hasActiveFilters = (filters: BuildingFilters): boolean => {
  return !!(
    filters.buildingId ||
    filters.occupancyRange ||
    filters.revenueRange ||
    filters.unitCountRange ||
    filters.floorCountRange ||
    (filters.status && filters.status.length > 0)
  );
};

// Get active filter count
export const getActiveFilterCount = (filters: BuildingFilters): number => {
  let count = 0;
  if (filters.buildingId) count++;
  if (filters.occupancyRange) count++;
  if (filters.revenueRange) count++;
  if (filters.unitCountRange) count++;
  if (filters.floorCountRange) count++;
  if (filters.status && filters.status.length > 0) count++;
  return count;
};

// Clear all filters
export const clearAllFilters = (): BuildingFilters => {
  return {};
};

// Filter presets
export const FILTER_PRESETS: FilterPreset[] = [
  {
    id: 'high-performers',
    name: 'High Performers',
    name_ar: 'الأداء العالي',
    filters: {
      occupancyRange: { min: 90, max: 100 },
    }
  },
  {
    id: 'needs-attention',
    name: 'Needs Attention',
    name_ar: 'يحتاج انتباه',
    filters: {
      occupancyRange: { min: 0, max: 50 },
    }
  },
  {
    id: 'new-buildings',
    name: 'New Buildings',
    name_ar: 'مباني جديدة',
    filters: {
      unitCountRange: { min: 1, max: 5 },
    }
  },
  {
    id: 'large-properties',
    name: 'Large Properties',
    name_ar: 'عقارات كبيرة',
    filters: {
      unitCountRange: { min: 50, max: 1000 },
    }
  },
  {
    id: 'fully-occupied',
    name: 'Fully Occupied',
    name_ar: 'ممتلئة بالكامل',
    filters: {
      occupancyRange: { min: 95, max: 100 },
    }
  },
];

// Sort options
export const SORT_OPTIONS = [
  { value: 'name_asc', label: 'Name A-Z', label_ar: 'الاسم أ-ي', field: 'name' as const, order: 'asc' as const },
  { value: 'name_desc', label: 'Name Z-A', label_ar: 'الاسم ي-أ', field: 'name' as const, order: 'desc' as const },
  { value: 'name_ar_asc', label: 'الاسم أ-ي', label_ar: 'الاسم أ-ي', field: 'name_ar' as const, order: 'asc' as const },
  { value: 'name_ar_desc', label: 'الاسم ي-أ', label_ar: 'الاسم ي-أ', field: 'name_ar' as const, order: 'desc' as const },
  { value: 'occupancy_desc', label: 'Occupancy High-Low', label_ar: 'الإشغال عالي-منخفض', field: 'occupancy' as const, order: 'desc' as const },
  { value: 'occupancy_asc', label: 'Occupancy Low-High', label_ar: 'الإشغال منخفض-عالي', field: 'occupancy' as const, order: 'asc' as const },
  { value: 'revenue_desc', label: 'Revenue High-Low', label_ar: 'الإيراد عالي-منخفض', field: 'revenue' as const, order: 'desc' as const },
  { value: 'revenue_asc', label: 'Revenue Low-High', label_ar: 'الإيراد منخفض-عالي', field: 'revenue' as const, order: 'asc' as const },
  { value: 'units_desc', label: 'Units Most-Least', label_ar: 'الوحدات أكثر-أقل', field: 'units' as const, order: 'desc' as const },
  { value: 'units_asc', label: 'Units Least-Most', label_ar: 'الوحدات أقل-أكثر', field: 'units' as const, order: 'asc' as const },
  { value: 'floors_desc', label: 'Floors Most-Least', label_ar: 'الطوابق أكثر-أقل', field: 'floors' as const, order: 'desc' as const },
  { value: 'floors_asc', label: 'Floors Least-Most', label_ar: 'الطوابق أقل-أكثر', field: 'floors' as const, order: 'asc' as const },
];

// Helper function to get sort option from value
export const getSortOptionFromValue = (value: string): BuildingSortOption => {
  const option = SORT_OPTIONS.find(opt => opt.value === value);
  if (!option) {
    return { field: 'name_ar', order: 'asc' };
  }
  return { field: option.field, order: option.order };
};

// Helper function to get sort value from option
export const getSortValueFromOption = (option: BuildingSortOption): string => {
  return SORT_OPTIONS.find(opt => 
    opt.field === option.field && opt.order === option.order
  )?.value || 'name_ar_asc';
};

// Format currency for display
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'IQD',
    minimumFractionDigits: 0,
  }).format(amount);
};

// Format number with commas
export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-US').format(num);
};

// Get occupancy status label
export const getOccupancyStatusLabel = (rate: number): string => {
  if (rate >= 95) return 'ممتلئ';
  if (rate >= 70) return 'نشط';
  if (rate >= 50) return 'عادي';
  if (rate > 0) return 'يحتاج انتباه';
  return 'فارغ';
};

// Get occupancy status color
export const getOccupancyStatusColor = (rate: number): string => {
  if (rate >= 95) return 'bg-green-100 text-green-800';
  if (rate >= 70) return 'bg-blue-100 text-blue-800';
  if (rate >= 50) return 'bg-gray-100 text-gray-800';
  if (rate > 0) return 'bg-red-100 text-red-800';
  return 'bg-gray-100 text-gray-600';
};
