import { Building, Floor, Unit, Lease, Payment } from '../types';

export interface BuildingStats {
  totalUnits: number;
  occupiedCount: number;
  vacantCount: number;
  occupancyRate: number;
  monthlyRevenue: number;
  averageRent: number;
  totalFloors: number;
  occupiedFloors: number;
}

export interface FloorStats {
  floorId: string;
  floorNumber: number;
  totalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  occupancyRate: number;
  monthlyRevenue: number;
  averageRent: number;
}

export const calculateBuildingStats = (
  building: Building,
  floors: Floor[],
  units: Unit[],
  occupiedUnits: any[]
): BuildingStats => {
  const totalUnits = units.length;
  const occupiedCount = occupiedUnits.filter(unit => 
    units.some(u => u.id === unit.id)
  ).length;
  const vacantCount = totalUnits - occupiedCount;
  const occupancyRate = totalUnits > 0 ? (occupiedCount / totalUnits) * 100 : 0;
  
  // Calculate total monthly revenue
  const monthlyRevenue = occupiedUnits
    .filter(unit => units.some(u => u.id === unit.id))
    .reduce((total, unit) => {
      const monthlyAmount = unit.rent_type === 'annual' 
        ? unit.rent_amount / 12 
        : unit.rent_amount;
      return total + monthlyAmount;
    }, 0);

  // Calculate average rent
  const averageRent = occupiedCount > 0 ? monthlyRevenue / occupiedCount : 0;

  // Calculate floor statistics
  const totalFloors = floors.length;
  const occupiedFloors = floors.filter(floor => 
    units.some(unit => 
      unit.floor_id === floor.id && 
      occupiedUnits.some(ou => ou.id === unit.id)
    )
  ).length;

  return {
    totalUnits,
    occupiedCount,
    vacantCount,
    occupancyRate,
    monthlyRevenue,
    averageRent,
    totalFloors,
    occupiedFloors
  };
};

export const calculateFloorStats = (
  floor: Floor,
  units: Unit[],
  occupiedUnits: any[]
): FloorStats => {
  const floorUnits = units.filter(unit => unit.floor_id === floor.id);
  const occupiedFloorUnits = occupiedUnits.filter(ou => 
    floorUnits.some(unit => unit.id === ou.id)
  );

  const totalUnits = floorUnits.length;
  const occupiedUnitsCount = occupiedFloorUnits.length;
  const vacantUnits = totalUnits - occupiedUnitsCount;
  const occupancyRate = totalUnits > 0 ? (occupiedUnitsCount / totalUnits) * 100 : 0;

  // Calculate floor revenue
  const monthlyRevenue = occupiedFloorUnits.reduce((total, unit) => {
    const monthlyAmount = unit.rent_type === 'annual' 
      ? unit.rent_amount / 12 
      : unit.rent_amount;
    return total + monthlyAmount;
  }, 0);

  // Calculate average rent for this floor
  const averageRent = occupiedUnitsCount > 0 ? monthlyRevenue / occupiedUnitsCount : 0;

  return {
    floorId: floor.id,
    floorNumber: floor.floor_number,
    totalUnits,
    occupiedUnits: occupiedUnitsCount,
    vacantUnits,
    occupancyRate,
    monthlyRevenue,
    averageRent
  };
};

export const filterUnits = (
  units: Unit[],
  filters: {
    searchTerm?: string;
    status?: 'all' | 'occupied' | 'vacant';
    floorId?: string;
    unitType?: string;
    minRent?: number;
    maxRent?: number;
  },
  occupiedUnits: any[]
): Unit[] => {
  return units.filter(unit => {
    // Search filter
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      const matchesSearch = 
        unit.unit_number.toLowerCase().includes(searchLower) ||
        unit.unit_type_ar.toLowerCase().includes(searchLower) ||
        (unit.description_ar && unit.description_ar.toLowerCase().includes(searchLower));
      
      if (!matchesSearch) return false;
    }

    // Status filter
    if (filters.status && filters.status !== 'all') {
      const isOccupied = occupiedUnits.some(ou => ou.id === unit.id);
      if (filters.status === 'occupied' && !isOccupied) return false;
      if (filters.status === 'vacant' && isOccupied) return false;
    }

    // Floor filter
    if (filters.floorId && unit.floor_id !== filters.floorId) {
      return false;
    }

    // Unit type filter
    if (filters.unitType && unit.unit_type !== filters.unitType) {
      return false;
    }

    // Rent range filter
    if (filters.minRent || filters.maxRent) {
      const unitLease = occupiedUnits.find(ou => ou.id === unit.id);
      if (unitLease) {
        const monthlyRent = unitLease.rent_type === 'annual' 
          ? unitLease.rent_amount / 12 
          : unitLease.rent_amount;
        
        if (filters.minRent && monthlyRent < filters.minRent) return false;
        if (filters.maxRent && monthlyRent > filters.maxRent) return false;
      } else if (filters.minRent || filters.maxRent) {
        // If unit is vacant but we're filtering by rent, exclude it
        return false;
      }
    }

    return true;
  });
};

export const sortUnits = (
  units: Unit[],
  sortBy: 'unit_number' | 'area_sqm' | 'rent_amount' | 'occupancy_status',
  sortOrder: 'asc' | 'desc' = 'asc',
  occupiedUnits: any[]
): Unit[] => {
  return [...units].sort((a, b) => {
    let aValue: any;
    let bValue: any;

    switch (sortBy) {
      case 'unit_number':
        aValue = a.unit_number;
        bValue = b.unit_number;
        break;
      case 'area_sqm':
        aValue = a.area_sqm || 0;
        bValue = b.area_sqm || 0;
        break;
      case 'rent_amount':
        const aLease = occupiedUnits.find(ou => ou.id === a.id);
        const bLease = occupiedUnits.find(ou => ou.id === b.id);
        aValue = aLease ? (aLease.rent_type === 'annual' ? aLease.rent_amount / 12 : aLease.rent_amount) : 0;
        bValue = bLease ? (bLease.rent_type === 'annual' ? bLease.rent_amount / 12 : bLease.rent_amount) : 0;
        break;
      case 'occupancy_status':
        const aOccupied = occupiedUnits.some(ou => ou.id === a.id);
        const bOccupied = occupiedUnits.some(ou => ou.id === b.id);
        aValue = aOccupied ? 1 : 0;
        bValue = bOccupied ? 1 : 0;
        break;
      default:
        return 0;
    }

    if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });
};

export const getOccupancyTrend = (
  units: Unit[],
  occupiedUnits: any[],
  months: number = 6
): Array<{ month: string; occupied: number; total: number; rate: number }> => {
  // This would typically fetch historical data
  // For now, we'll return mock data
  const trend = [];
  const now = new Date();
  
  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthName = date.toLocaleDateString('ar-EG', { month: 'long' });
    
    // Mock data - in real implementation, this would come from historical records
    const occupied = Math.floor(occupiedUnits.length * (0.8 + Math.random() * 0.2));
    const total = units.length;
    const rate = total > 0 ? (occupied / total) * 100 : 0;
    
    trend.push({
      month: monthName,
      occupied,
      total,
      rate
    });
  }
  
  return trend;
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'IQD',
  }).format(amount);
};

export const formatDate = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const getOccupancyColor = (percentage: number): string => {
  if (percentage >= 80) return 'bg-green-500';
  if (percentage >= 60) return 'bg-yellow-500';
  if (percentage >= 40) return 'bg-orange-500';
  return 'bg-red-500';
};

export const getOccupancyStatus = (percentage: number): string => {
  if (percentage >= 80) return 'ممتاز';
  if (percentage >= 60) return 'جيد';
  if (percentage >= 40) return 'متوسط';
  return 'ضعيف';
};


