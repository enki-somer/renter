// Database model interfaces for Renting Management App

export interface Building {
  id: string;
  name?: string;
  name_ar: string;
  address?: string;
  address_ar?: string;
  total_floors: number;
  description?: string;
  description_ar?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Floor {
  id: string;
  building_id: string;
  floor_number: number;
  name?: string;
  name_ar?: string;
  total_units: number;
  floor_plan_image?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Unit {
  id: string;
  floor_id: string;
  building_id: string;
  unit_number: string;
  unit_display_name?: string; // Custom display name for the unit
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
  created_at: Date;
  updated_at: Date;
}

// Database model interface (with Buffer for profile_picture)
export interface Renter {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  national_id?: string;
  address?: string;
  address_ar?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
  notes_ar?: string;
  profile_picture?: Buffer;
  profile_picture_mime_type?: string;
  created_at: Date;
  updated_at: Date;
}

// API response interface (with string for profile_picture)
export interface RenterResponse {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  national_id?: string;
  address?: string;
  address_ar?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
  notes_ar?: string;
  profile_picture?: string; // base64 data URL
  profile_picture_mime_type?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Lease {
  id: string;
  unit_id: string;
  renter_id: string;
  rent_amount: number;
  rent_type: 'monthly' | 'annual';
  rent_type_ar: string;
  security_deposit?: number;
  lease_start_date: Date;
  lease_end_date?: Date;
  payment_day: number;
  status: 'active' | 'expired' | 'terminated';
  status_ar: string;
  contract_file?: string;
  notes?: string;
  notes_ar?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CarryoverBreakdown {
  paymentId: string;
  periodStart: string;
  periodEnd: string;
  baseAmount: number;
  paidAmount: number;
  unpaidAmount: number;
}

export interface Payment {
  id: string;
  lease_id: string;
  amount: number;
  payment_type: 'rent' | 'deposit' | 'penalty';
  payment_type_ar: string;
  payment_method: 'cash' | 'bank_transfer' | 'check';
  payment_method_ar: string;
  payment_date: Date;
  due_date: Date;
  period_start: Date;
  period_end: Date;
  status: 'pending' | 'paid' | 'partial' | 'overdue' | 'partial_overdue';
  status_ar: string;
  paid_amount: number;
  balance: number;
  // Carryover fields for overdue rental management
  carryover_amount: number;
  carryover_from_payment_id?: string;
  total_amount: number;
  receipt_number?: string;
  notes?: string;
  notes_ar?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Receipt {
  id: string;
  payment_id: string;
  receipt_number: string;
  receipt_type: 'payment' | 'refund';
  amount: number;
  collector_name?: string;
  collector_name_ar?: string;
  issued_date: Date;
  printed_copies: number;
  receipt_data: any; // JSONB data
  created_at: Date;
}

export interface PaymentTransaction {
  id: string;
  payment_id: string;
  receipt_id?: string;
  amount: number;
  transaction_date: Date;
  payment_method: 'cash' | 'bank_transfer' | 'check';
  payment_method_ar: string;
  collector_name?: string;
  notes?: string;
  notes_ar?: string;
  created_at: Date;
}

export interface CarryoverHistory {
  id: string;
  from_payment_id: string;
  to_payment_id: string;
  carryover_amount: number;
  carryover_date: Date;
  reason: string;
  reason_ar: string;
  notes?: string;
  notes_ar?: string;
  created_at: Date;
}

// Contract-related types
export interface ContractData {
  lease_id: string;
  contract_number: string;
  generated_date: string;
  renter: {
    name: string;
    phone?: string;
    email?: string;
    national_id?: string;
    address?: string;
    address_ar?: string;
  };
  unit: {
    unit_number: string;
    unit_type: string;
    unit_type_ar: string;
    building_name: string;
    building_name_ar: string;
    floor_number: number;
    area_sqm?: number;
  };
  financial: {
    rent_amount: number;
    rent_type: string;
    rent_type_ar: string;
    security_deposit?: number;
    payment_day: number;
  };
  dates: {
    lease_start_date: string;
    lease_end_date?: string;
    contract_date: string;
  };
  terms: string;
  notes?: string;
  notes_ar?: string;
}

export interface GenerateContractPDFRequest {
  lease_id: string;
  contract_data: ContractData;
}

// Request/Response DTOs
export interface CreateBuildingRequest {
  name?: string;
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
  unit_display_name?: string; // Custom display name for the unit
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

export interface CreateRenterRequest {
  name: string;
  phone?: string;
  email?: string;
  national_id?: string;
  address?: string;
  address_ar?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
  notes_ar?: string;
  profile_picture?: string; // base64 encoded image
  profile_picture_mime_type?: string;
}

export interface UpdateRenterRequest extends Partial<CreateRenterRequest> {}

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

// Payment request types
export interface CreatePaymentRequest {
  lease_id: string;
  amount: number;
  payment_type?: 'rent' | 'deposit' | 'penalty';
  payment_type_ar?: string;
  due_date: string; // ISO date string
  period_start: string; // ISO date string
  period_end: string; // ISO date string
  notes?: string;
  notes_ar?: string;
}

export interface UpdatePaymentRequest extends Partial<Omit<CreatePaymentRequest, 'lease_id'>> {}

export interface CollectPaymentRequest {
  payment_id: string;
  amount_paid: number;
  collector_name: string;
  notes?: string;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  message_ar?: string;
  error?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Extended types with relations
export interface BuildingWithFloors extends Building {
  floors: FloorWithUnits[];
}

export interface FloorWithUnits extends Floor {
  units: UnitWithLease[];
}

export interface UnitWithLease extends Unit {
  lease?: LeaseWithRenter;
}

export interface LeaseWithRenter extends Lease {
  renter: Renter;
  unit: Unit;
}

export interface PaymentWithDetails extends Payment {
  lease: LeaseWithRenter;
  transactions: PaymentTransaction[];
  receipts: Receipt[];
  carryover_breakdown?: CarryoverBreakdown[];
}
