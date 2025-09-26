// Shared types for frontend - matches backend types

export interface Building {
  id: string;
  name: string;
  name_ar: string;
  address?: string;
  address_ar?: string;
  total_floors: number;
  description?: string;
  description_ar?: string;
  created_at: string;
  updated_at: string;
}

export interface Floor {
  id: string;
  building_id: string;
  floor_number: number;
  name?: string;
  name_ar?: string;
  total_units: number;
  floor_plan_image?: string;
  created_at: string;
  updated_at: string;
}

export interface Unit {
  id: string;
  floor_id: string;
  building_id: string;
  unit_number: string;
  unit_type: 'apartment' | 'shop' | 'office';
  unit_type_ar: string;
  area_sqm?: number;
  bedrooms?: number;
  bathrooms?: number;
  description?: string;
  description_ar?: string;
  position_x?: number;
  position_y?: number;
  width?: number;
  height?: number;
  created_at: string;
  updated_at: string;
}

export interface Renter {
  id: string;
  name: string;
  name_ar?: string;
  phone?: string;
  email?: string;
  national_id?: string;
  address?: string;
  address_ar?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
  notes_ar?: string;
  created_at: string;
  updated_at: string;
}

export interface Lease {
  id: string;
  unit_id: string;
  renter_id: string;
  rent_amount: number;
  rent_type: 'monthly' | 'annual';
  rent_type_ar: string;
  security_deposit?: number;
  lease_start_date: string;
  lease_end_date?: string;
  payment_day: number;
  status: 'active' | 'expired' | 'terminated';
  status_ar: string;
  contract_file?: string;
  notes?: string;
  notes_ar?: string;
  created_at: string;
  updated_at: string;
  renter?: Renter;
}

// Request types
export interface CreateBuildingRequest {
  name: string;
  name_ar: string;
  address?: string;
  address_ar?: string;
  total_floors: number;
  description?: string;
  description_ar?: string;
}

export interface UpdateBuildingRequest extends Partial<CreateBuildingRequest> {}

export interface CreateFloorRequest {
  building_id: string;
  floor_number: number;
  name?: string;
  name_ar?: string;
  total_units: number;
  floor_plan_image?: string;
}

export interface UpdateFloorRequest extends Partial<Omit<CreateFloorRequest, 'building_id'>> {}

export interface CreateUnitRequest {
  floor_id: string;
  building_id: string;
  unit_number: string;
  unit_type: 'apartment' | 'shop' | 'office';
  unit_type_ar: string;
  area_sqm?: number;
  bedrooms?: number;
  bathrooms?: number;
  description?: string;
  description_ar?: string;
  position_x?: number;
  position_y?: number;
  width?: number;
  height?: number;
}

export interface UpdateUnitRequest extends Partial<Omit<CreateUnitRequest, 'floor_id' | 'building_id'>> {}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  message_ar?: string;
  error?: string;
  timestamp: string;
}

// Extended types with relations
export interface BuildingWithFloors extends Building {
  floors: FloorWithUnits[];
}

export interface FloorWithUnits extends Floor {
  units: UnitWithLease[];
}

export interface UnitWithLease extends Unit {
  lease?: Lease;
}

// UI State types
export interface BuildingFormData {
  name: string;
  name_ar: string;
  address: string;
  address_ar: string;
  total_floors: number;
  description: string;
  description_ar: string;
}

export interface FloorFormData {
  floor_number: number;
  name: string;
  name_ar: string;
  total_units: number;
}

export interface UnitFormData {
  unit_number: string;
  unit_type: 'apartment' | 'shop' | 'office';
  unit_type_ar: string;
  area_sqm: number | '';
  bedrooms: number | '';
  bathrooms: number | '';
  description: string;
  description_ar: string;
}

// Renter request types
export interface CreateRenterRequest {
  name: string;
  name_ar?: string;
  phone?: string;
  email?: string;
  national_id?: string;
  address?: string;
  address_ar?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
  notes_ar?: string;
}

export interface UpdateRenterRequest extends Partial<CreateRenterRequest> {}

// Lease request types
export interface CreateLeaseRequest {
  unit_id: string;
  renter_id: string;
  rent_amount: number;
  rent_type: 'monthly' | 'annual';
  rent_type_ar: string;
  security_deposit?: number;
  lease_start_date: string; // ISO date string
  lease_end_date?: string; // ISO date string
  payment_day: number;
  status?: 'active' | 'expired' | 'terminated';
  status_ar?: string;
  contract_file?: string;
  notes?: string;
  notes_ar?: string;
}

export interface UpdateLeaseRequest extends Partial<Omit<CreateLeaseRequest, 'unit_id' | 'renter_id'>> {}

// Form data interfaces
export interface RenterFormData {
  name: string;
  name_ar: string;
  phone: string;
  email: string;
  national_id: string;
  address: string;
  address_ar: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  notes: string;
  notes_ar: string;
}

export interface LeaseFormData {
  unit_id: string;
  renter_id: string;
  rent_amount: number | '';
  rent_type: 'monthly' | 'annual';
  rent_type_ar: string;
  security_deposit: number | '';
  lease_start_date: string;
  lease_end_date: string;
  payment_day: number | '';
  status: 'active' | 'expired' | 'terminated';
  status_ar: string;
  contract_file: string;
  notes: string;
  notes_ar: string;
}

// Unit type options
export const UNIT_TYPES = [
  { value: 'apartment', label: 'Apartment', label_ar: 'شقة' },
  { value: 'shop', label: 'Shop', label_ar: 'محل' },
  { value: 'office', label: 'Office', label_ar: 'مكتب' },
] as const;

// Rent type options
export const RENT_TYPES = [
  { value: 'monthly', label: 'Monthly', label_ar: 'شهري' },
  { value: 'annual', label: 'Annual', label_ar: 'سنوي' },
] as const;

// Lease status options
export const LEASE_STATUS = [
  { value: 'active', label: 'Active', label_ar: 'نشط' },
  { value: 'expired', label: 'Expired', label_ar: 'منتهي' },
  { value: 'terminated', label: 'Terminated', label_ar: 'مفسوخ' },
] as const;
