// Shared types for frontend - matches backend types

export interface Building {
  id: string;
  name?: string;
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
  created_at: string;
  updated_at: string;
  // Lease information (when unit is occupied)
  lease?: {
    id: string;
    rent_amount: number;
    rent_type: 'monthly' | 'annual';
    rent_type_ar: string;
    status: 'active' | 'expired' | 'terminated';
    status_ar: string;
    lease_start_date: string;
    lease_end_date?: string;
    payment_day: number;
    security_deposit?: number;
    notes?: string;
    notes_ar?: string;
    contract_file?: string;
    renter_id?: string; // For compatibility with Lease type
    renter?: {
      id: string;
      name: string;
      name_ar?: string;
      phone?: string;
      email?: string;
      national_id?: string;
    };
  };
}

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
  profile_picture?: string; // base64 data URL
  profile_picture_mime_type?: string;
  created_at: string;
  updated_at: string;
  // Active lease information (if renter has an active lease)
  active_lease?: {
    id: string;
    rent_amount: number;
    rent_type: 'monthly' | 'annual';
    rent_type_ar: string;
    lease_start_date: string;
    lease_end_date?: string;
    status: 'active' | 'expired' | 'terminated';
    status_ar: string;
    unit: {
      unit_number: string;
      unit_display_name?: string;
      unit_type: 'apartment' | 'shop' | 'office';
      unit_type_ar: string;
      floor_number: number;
      building_name: string;
      building_name_ar: string;
    };
  } | null;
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
  name_ar: string;
  address_ar: string;
  total_floors: number;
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
  unit_display_name: string; // Custom display name for the unit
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
  phone: string;
  email: string;
  national_id: string;
  address: string;
  address_ar: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  notes: string;
  notes_ar: string;
  profile_picture: string; // base64 data URL
  profile_picture_mime_type: string;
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

// Payment-related types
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
  payment_date: string;
  due_date: string;
  period_start: string;
  period_end: string;
  status: 'pending' | 'paid' | 'partial' | 'overdue' | 'partial_overdue';
  status_ar: string;
  paid_amount: number;
  balance: number;
  // Carryover fields for overdue rental management
  carryover_amount: number;
  carryover_from_payment_id?: string;
  penalty_amount: number;
  total_amount: number;
  receipt_number?: string;
  notes?: string;
  notes_ar?: string;
  created_at: string;
  updated_at: string;
}

export interface PaymentTransaction {
  id: string;
  payment_id: string;
  receipt_id?: string;
  amount: number;
  transaction_date: string;
  payment_method: 'cash' | 'bank_transfer' | 'check';
  payment_method_ar: string;
  collector_name?: string;
  notes?: string;
  notes_ar?: string;
  created_at: string;
}

export interface CarryoverHistory {
  to_period_start: any;
  to_period_end: any;
  from_period_end: any;
  from_period_start: any;
  id: string;
  from_payment_id: string;
  to_payment_id: string;
  carryover_amount: number;
  penalty_amount: number;
  carryover_date: string;
  reason: string;
  reason_ar: string;
  notes?: string;
  notes_ar?: string;
  created_at: string;
}

export interface Receipt {
  id: string;
  payment_id: string;
  receipt_number: string;
  receipt_type: 'payment' | 'refund';
  amount: number;
  collector_name?: string;
  collector_name_ar?: string;
  issued_date: string;
  printed_copies: number;
  receipt_data: any;
  created_at: string;
}

export interface PaymentWithDetails extends Payment {
  lease: {
    renter: {
      name: string;
      name_ar?: string;
      phone?: string;
    };
    unit: {
      unit_number: string;
      unit_type_ar: string;
    };
    building: {
      name: string;
      name_ar: string;
    };
    rent_amount: number;
    rent_type: string;
    rent_type_ar: string;
  };
  renter_name: string;
  renter_name_ar?: string;
  renter_phone?: string;
  unit_number: string;
  unit_type_ar: string;
  building_name: string;
  building_name_ar?: string;
  floor_number: number;
  transactions: PaymentTransaction[];
  receipts: Receipt[];
  carryover_breakdown?: CarryoverBreakdown[];
}

// Payment request types
export interface CollectPaymentRequest {
  payment_id: string;
  amount_paid: number;
  collector_name: string;
  notes?: string;
}

export interface GeneratePaymentsRequest {
  month?: number;
  year?: number;
}

// Payment statistics
export interface PaymentStats {
  totalDue: number;
  totalCollected: number;
  totalOverdue: number;
  totalPending: number;
  collectionRate: number;
}

// Payment status options
export const PAYMENT_STATUS = [
  { value: 'pending', label: 'Pending', label_ar: 'معلق', color: 'yellow' },
  { value: 'paid', label: 'Paid', label_ar: 'مدفوع', color: 'green' },
  { value: 'partial', label: 'Partial', label_ar: 'جزئي', color: 'blue' },
  { value: 'partial_overdue', label: 'Partial Overdue', label_ar: 'جزئي متأخر', color: 'orange' },
  { value: 'overdue', label: 'Overdue', label_ar: 'متأخر', color: 'red' },
] as const;

// Payment method options
export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash', label_ar: 'نقدي' },
  { value: 'bank_transfer', label: 'Bank Transfer', label_ar: 'حوالة بنكية' },
  { value: 'check', label: 'Check', label_ar: 'شيك' },
] as const;