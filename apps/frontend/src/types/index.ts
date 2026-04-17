// Shared types for frontend - matches backend types

// Owner Advances types
export type AdvanceTransactionType = 'loan' | 'debt';
export type AdvanceStatus = 'pending' | 'partially_settled' | 'fully_settled' | 'awaiting_approval' | 'rejected';
export type AdvanceSettlementType = 'auto' | 'manual';

export interface OwnerAdvance {
  id: string;
  owner_id: string;
  building_id?: string;
  admin_id: string | null;
  transaction_type: AdvanceTransactionType;
  amount: number;
  remaining_balance: number;
  status: AdvanceStatus;
  auto_deduct: boolean;
  transaction_date: string;
  notes?: string;
  notes_ar?: string;
  receipt_url?: string;
  metadata?: any;
  // Collector-initiated loan audit trail
  requested_by_collector_id?: string;
  approved_by_admin_id?: string;
  rejection_reason?: string;
  approved_at?: string;
  rejected_at?: string;
  created_at: string;
  updated_at: string;
  // With relations
  owner?: {
    id: string;
    name?: string;
  };
  building?: {
    id: string;
    name_ar: string;
  };
  admin?: {
    id: string;
    name?: string;
  };
  requested_by_collector?: {
    id: string;
    name?: string;
  };
  settlements?: OwnerAdvanceSettlement[];
  total_settled_amount?: number;
}

export interface OwnerAdvanceSettlement {
  id: string;
  advance_id: string;
  payment_transaction_id?: string;
  settled_amount: number;
  settlement_type: AdvanceSettlementType;
  settled_date: string;
  settled_by_admin_id?: string;
  notes?: string;
  notes_ar?: string;
  created_at: string;
  // With relations
  advance?: OwnerAdvance;
  payment_transaction?: {
    id: string;
    amount: number;
    transaction_date: string;
  };
  settled_by_admin?: {
    id: string;
    name?: string;
  };
}

export interface CreateAdvanceRequest {
  owner_id: string;
  building_id?: string;
  transaction_type: AdvanceTransactionType;
  amount: number;
  notes?: string;
  notes_ar?: string;
  receipt_file?: string;
  auto_deduct?: boolean;
}

export interface UpdateAdvanceRequest {
  notes?: string;
  notes_ar?: string;
  auto_deduct?: boolean;
}

export interface SettleAdvanceRequest {
  amount: number;
  settlement_type?: AdvanceSettlementType;
  notes?: string;
  notes_ar?: string;
}

export interface AdvanceSummary {
  total_pending_loans: number;
  total_pending_debts: number;
  total_settled_loans: number;
  total_settled_debts: number;
  pending_advances_count: number;
  settled_advances_count: number;
}

export type AdvanceReceiptType = 'loan_creation' | 'deduction';

export interface OwnerAdvanceReceipt {
  id: string;
  advance_id: string;
  settlement_id?: string;
  receipt_type: AdvanceReceiptType;
  receipt_number: string;
  owner_id: string;
  admin_id: string;
  amount: number;
  remaining_balance?: number;
  building_id?: string;
  settlement_type?: 'auto' | 'manual';
  receipt_data: any;
  issued_date: string;
  created_at: string;
  owner?: {
    id: string;
    name?: string;
  };
  admin?: {
    id: string;
    name?: string;
  };
  building?: {
    id: string;
    name_ar?: string;
  };
}

export interface Building {
  id: string;
  name?: string;
  name_ar: string;
  address?: string;
  address_ar?: string;
  total_floors: number;
  total_area_sqm?: number;
  description?: string;
  description_ar?: string;
  building_number?: string;
  mahalla?: string;
  zuqaq?: string;
  street?: string;
  qit3a?: string;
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
    status: 'active' | 'expired' | 'terminated' | 'cancelled' | 'renewed';
    status_ar: string;
    lease_start_date: string;
    lease_end_date?: string;
    payment_day: number;
    security_deposit?: number;
    notes?: string;
    notes_ar?: string;
    contract_file?: string;
    renter_id?: string; // For compatibility with Lease type
    payment_status?: 'paid' | 'paid_advance' | 'partial' | 'unpaid';
    is_promotional?: boolean;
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

export interface RenterDocument {
  name: string;
  data: string; // base64 data URL
  mime_type: string;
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
  documents?: RenterDocument[];
  user_id?: string;
  deleted_at?: string | null;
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
    status: 'active' | 'expired' | 'terminated' | 'cancelled' | 'renewed';
    status_ar: string;
    insurance_amount?: number;
    has_unpaid_insurance?: boolean;
    lease_ending_soon?: boolean;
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
  // Most recent non-active lease (expired / cancelled / terminated)
  last_lease?: {
    id: string;
    status: string;
    status_ar: string;
    unit?: {
      unit_number: string;
      unit_display_name?: string;
      unit_type: string;
      unit_type_ar: string;
      floor_number: number;
      building_name: string;
      building_name_ar: string;
    };
  } | null;
}

export interface Lease {
  building_id: string;
  id: string;
  unit_id: string;
  renter_id: string;
  rent_amount: number;
  rent_type: 'monthly' | 'annual';
  rent_type_ar: string;
  security_deposit?: number;
  insurance_amount?: number;
  services_fee?: number;
  lease_start_date: string;
  lease_end_date?: string;
  payment_day: number;
  status: 'active' | 'expired' | 'terminated' | 'cancelled' | 'renewed';
  status_ar: string;
  contract_file?: string;
  notes?: string;
  notes_ar?: string;
  payment_type?: 'basic' | 'promotional';
  promotional_rent_amount?: number;
  promotional_period_months?: number;
  regular_rent_amount?: number;
  actual_move_in_date?: string;
  prorata_amount?: number;
  prorata_days?: number;
  prorata_waived?: boolean;
  created_at: string;
  updated_at: string;
  renter?: Renter;
}

/** Flat row from GET /units/occupied (denormalized lease + unit fields). */
export interface OccupiedUnit {
  unit_id: string;
  /** Lease id */
  id: string;
  lease_id?: string;
  unit_number: string;
  building_id: string;
  renter_id: string;
  payment_day: number;
  payment_status?: 'paid' | 'paid_advance' | 'partial' | 'unpaid';
  lease_end_date?: string;
  renter_name?: string;
  renter_name_ar?: string;
  renter_phone?: string;
  renter_profile_picture?: string;
  rent_amount: number;
  rent_type: 'monthly' | 'annual' | string;
  rent_type_ar?: string;
  is_promotional?: boolean;
  status?: Lease['status'];
  status_ar?: string;
  security_deposit?: number;
  insurance_amount?: number;
  services_fee?: number;
  lease_start_date?: string;
  notes?: string;
  notes_ar?: string;
  contract_file?: string;
  lease_created_at?: string;
  lease_updated_at?: string;
  building_name_ar?: string;
}

export interface LeaseWithRenter extends Lease {
  renter: Renter;
  unit: Unit;
}

// Request types
export interface CreateBuildingRequest {
  name?: string;
  name_ar: string;
  address?: string;
  address_ar?: string;
  total_floors: number;
  total_area_sqm?: number;
  description?: string;
  description_ar?: string;
  building_number?: string;
  mahalla?: string;
  zuqaq?: string;
  street?: string;
  qit3a?: string;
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
  documents?: RenterDocument[];
  username?: string; // For creating tenant user account
  password?: string; // For creating tenant user account
}

export interface UpdateRenterRequest extends Partial<CreateRenterRequest> {}

// Tenant-specific types
export interface TenantDashboard {
  renter: Renter;
  lease?: LeaseWithRenter;
  unit?: Unit;
  building?: Building;
  current_payment?: {
    id: string;
    amount: number;
    due_date: string;
    status: string;
    status_ar: string;
    days_remaining: number;
  };
  next_payment_due_date?: string;
  days_until_next_payment?: number;
}

export interface TenantPaymentHistory {
  month: number;
  year: number;
  month_name: string;
  month_name_ar: string;
  payments: Array<{
    id: string;
    amount: number;
    paid_amount: number;
    status: string;
    status_ar: string;
    payment_date?: string;
    due_date: string;
    receipt_number?: string;
    payment_method?: string;
    receipt_data?: any;
  }>;
  total_amount: number;
  total_paid: number;
}

export interface BuildingRule {
  id: string;
  building_id: string;
  section: 'noise' | 'visitors' | 'parking' | 'pets' | 'procedures' | 'penalties' | 'payment_policy';
  title?: string;
  title_ar?: string;
  content?: string;
  content_ar?: string;
  created_at: string;
  updated_at: string;
}

// Lease request types
export interface CreateLeaseRequest {
  unit_id: string;
  renter_id: string;
  rent_amount: number;
  rent_type: 'monthly' | 'annual';
  rent_type_ar: string;
  security_deposit?: number;
  insurance_amount?: number;
  services_fee?: number;
  lease_start_date: string; // ISO date string
  lease_end_date?: string; // ISO date string
  payment_day: number;
  status?: 'active' | 'expired' | 'terminated' | 'cancelled' | 'renewed';
  status_ar?: string;
  contract_file?: string;
  notes?: string;
  notes_ar?: string;
  payment_type?: 'basic' | 'promotional';
  promotional_rent_amount?: number;
  promotional_period_months?: number;
  regular_rent_amount?: number;
  actual_move_in_date?: string; // ISO date string
  prorata_days?: number;
  prorata_amount?: number;
  prorata_waived?: boolean;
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
  documents?: RenterDocument[];
  username?: string; // For creating tenant user account
  password?: string; // For creating tenant user account
}

export interface LeaseFormData {
  unit_id: string;
  renter_id: string;
  rent_amount: number | '';
  rent_type: 'monthly' | 'annual';
  rent_type_ar: string;
  security_deposit: number | '';
  insurance_amount: number | '';
  services_fee: number | '';
  lease_start_date: string;
  lease_end_date: string;
  payment_day: number | '';
  status: 'active' | 'expired' | 'terminated' | 'cancelled' | 'renewed';
  status_ar: string;
  notes: string;
  notes_ar: string;
  payment_type: 'basic' | 'promotional';
  promotional_rent_amount: number | '';
  promotional_period_months: number | '';
  regular_rent_amount: number | '';
  actual_move_in_date: string;
  prorata_days: number | '';
  prorata_amount: number | '';
  prorata_waived: boolean;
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
  { value: 'cancelled', label: 'Cancelled', label_ar: 'عقد مفسوخ' },
  { value: 'renewed', label: 'Renewed', label_ar: 'عقد مُجدد' },
] as const;

// User and Collector types
export type UserRole = 'admin' | 'collector' | 'owner' | 'tenant';

export interface User {
  id: string;
  email_or_phone: string;
  role: UserRole;
  status: 'active' | 'inactive';
  name?: string;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface Collector {
  id: string;
  name: string;
  phone?: string;
  username: string;
  role: 'collector';
  status: 'active' | 'inactive';
  buildings?: Building[];
  units?: UnitWithRenter[];
  owners?: Array<{ id: string; name: string }>;
  total_collections_amount?: number;
  total_collections_count?: number;
  total_expected_collection?: number;
  documents?: RenterDocument[];
  national_id?: string;
  created_at: string;
  updated_at: string;
}

export interface OwnerBuilding {
  building: Building;
  owner_area_sqm: number;
  share_percentage: number;
  is_visible: boolean;
}

export interface Owner {
  id: string;
  name?: string;
  phone?: string;
  username?: string;
  national_id?: string;
  role: 'owner';
  status: 'active' | 'inactive';
  buildings?: Building[];
  owner_buildings?: OwnerBuilding[];
  total_area_owned?: number;
  total_buildings_count?: number;
  total_collections_share?: number;
  total_expenses_share?: number;
  net_amount?: number;
  cancellation_refunds_share?: number;
  cancellation_refunds_rent_services_share?: number;
  cancellation_refunds_insurance_share?: number;
  documents?: { name: string; data: string; mime_type: string }[];
  created_at: string;
  updated_at: string;
}

export interface UnitWithRenter extends Unit {
  building_name_ar?: string;
  floor_number?: number;
  renter?: Renter;
  lease?: Lease;
  payment_status?: 'paid' | 'paid_advance' | 'partial' | 'unpaid' | null;
  payment_details?: {
    paid_amount: number;
    total_amount: number;
    balance: number;
    amount: number;
    carryover_amount: number;
    penalty_amount: number;
  } | null;
  has_unpaid_insurance?: boolean;
  advance_payment_info?: {
    advance_period_months?: number;
    advance_start_month?: number;
    advance_start_year?: number;
    original_payment_date?: string;
  };
}

export interface CreateCollectorRequest {
  name: string;
  phone?: string;
  username: string;
  password: string;
  building_ids?: string[];
  documents?: RenterDocument[];
  national_id?: string;
}

export interface UpdateCollectorRequest {
  name?: string;
  phone?: string;
  username?: string;
  password?: string;
  status?: 'active' | 'inactive';
  national_id?: string;
  documents?: RenterDocument[];
}

export interface AssignBuildingsRequest {
  building_ids: string[];
}

// Payment collection types
export interface RecordCollectionRequest {
  lease_id: string;
  amount: number;
  payment_method: 'cash' | 'bank_transfer' | 'check';
  period_month: number;
  period_year: number;
  notes?: string;
  is_advance_payment?: boolean;
  advance_period_months?: number;
  advance_start_month?: number;
  advance_start_year?: number;
}

export interface RecordInsurancePaymentRequest {
  lease_id: string;
  amount: number;
  payment_method: 'cash' | 'bank_transfer' | 'check';
  notes?: string;
}

export interface CollectorDashboardResponse {
  stats: {
    total_expected_collection: number;
    total_collected_amount: number;
    remaining_amount: number;
    collection_count: number;
  };
  units: UnitWithRenter[];
}

export interface PaymentReceipt {
  id: string;
  payment_id: string;
  receipt_number: string;
  amount: number;
  collector_name: string;
  collector_name_ar: string;
  receipt_data: {
    lease_id: string;
    amount: number;
    rent_amount?: number;
    rent_amount_for_period?: number;
    services_fee?: number;
    total_amount?: number;
    total_due_for_period?: number;
    payment_method: string;
    payment_method_ar: string;
    collector_id: string;
    collector_name: string;
    period_month?: number;
    period_year?: number;
    payment_type?: string;
    payment_type_ar?: string;
    prorata_days?: number;
    prorata_waived?: boolean;
    prorata_would_have_been_amount?: number;
    actual_move_in_date?: string;
    lease_start_date?: string;
    notes?: string;
    notes_ar?: string;
    is_promotional?: boolean;
    promotional_amount?: number;
    regular_amount?: number;
    promotion_info?: string;
  };
  issued_date: string;
}

export interface Payment {
  id: string;
  lease_id: string;
  amount: number;
  paid_amount: number;
  status: string;
  status_ar: string;
  payment_type?: string;
  payment_type_ar?: string;
  payment_method?: string;
  payment_method_ar?: string;
  payment_date: string;
  due_date: string;
  period_start: string;
  period_end: string;
  is_advance_payment?: boolean;
  advance_payment_id?: string;
  advance_start_month?: number;
  advance_start_year?: number;
  advance_period_months?: number;
  created_at?: string;
}

// Expense Receipt types
export interface ExpenseReceipt {
  id: string;
  collector_id: string;
  building_id?: string;
  amount: number;
  description?: string;
  description_ar?: string;
  receipt_file_url: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by?: string;
  reviewed_at?: string;
  review_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface ExpenseReceiptWithCollector extends ExpenseReceipt {
  collector?: {
    id: string;
    name: string;
  };
  reviewer?: {
    id: string;
    name: string;
  };
}

// Collector detail types for admin view
export interface CollectorDetail {
  collector: Collector;
  receipts: CollectorReceipt[];
  expenses: CollectorExpenseGroup[];
  activities: CollectorActivity[];
  buildingStats: BuildingStats[];
}

export interface CollectorReceipt {
  id: string;
  receipt_number: string;
  amount: number;
  collector_name: string;
  collector_name_ar: string;
  issued_date: string;
  receipt_data: any;
  payment_id: string;
  collector_id: string;
  payment_method: string;
  payment_method_ar: string;
  lease_id: string;
  rent_amount: number;
  unit_id: string;
  unit_number: string;
  unit_type_ar: string;
  building_id: string;
  building_name_ar: string;
  floor_number?: number;
  renter_id?: string;
  renter_name?: string;
  renter_phone?: string;
}

export interface CollectorExpenseGroup {
  building_id: string;
  building_name_ar: string;
  expenses: ExpenseReceipt[];
  total_amount: number;
  approved_amount: number;
  pending_amount: number;
  rejected_amount: number;
}

export interface CollectorActivity {
  id: string;
  type: 'collection' | 'expense';
  action: string;
  action_ar: string;
  timestamp: string;
  details: {
    receipt_number?: string;
    amount?: number;
    payment_method?: string;
    unit_number?: string;
    building_name_ar?: string;
    renter_name?: string;
    notes?: string;
    description?: string;
    status?: string;
  };
}

export interface BuildingStats {
  building_id: string;
  building_name_ar: string;
  expected_rent: number;
  collected_amount: number;
  expenses: number;
  net_revenue: number;
  collection_rate: number;
}

// Insurance types
export type PaymentStatus = 'paid' | 'unpaid';
export type InsuranceStatus = 'held' | 'deposited_to_owner' | 'returned_to_tenant';

export interface UnitInsurance {
  id: string;
  lease_id: string;
  unit_id: string;
  building_id: string;
  insurance_amount: number;
  payment_status: PaymentStatus;
  insurance_status: InsuranceStatus;
  deposited_to_owner_id?: string;
  deposit_date?: string;
  return_date?: string;
  deposit_receipt_id?: string;
  return_receipt_id?: string;
  notes?: string;
  notes_ar?: string;
  created_at: string;
  updated_at: string;
}

export interface UnitInsuranceWithDetails extends UnitInsurance {
  unit?: {
    id: string;
    unit_number: string;
    unit_display_name?: string;
    unit_type: string;
    unit_type_ar: string;
  };
  building?: {
    id: string;
    name_ar: string;
  };
  lease?: {
    id: string;
    rent_amount: number;
    status: string;
  };
  renter?: {
    id: string;
    name: string;
    phone?: string;
  };
  owner?: {
    id: string;
    name?: string;
  };
  deposit_receipt?: {
    id: string;
    receipt_number: string;
    amount: number;
    issued_date: string;
  };
  return_receipt?: {
    id: string;
    receipt_number: string;
    amount: number;
    issued_date: string;
  };
}

export interface InsuranceSummary {
  total_amount: number;
  paid_amount: number;
  unpaid_amount: number;
  held_amount: number;
  deposited_amount: number;
  returned_amount: number;
  total_count: number;
  paid_count: number;
  unpaid_count: number;
  held_count: number;
  deposited_count: number;
  returned_count: number;
}

export interface DepositToOwnerRequest {
  owner_id: string;
  notes?: string;
  notes_ar?: string;
}

export interface DepositBuildingInsurancesRequest {
  owner_id: string;
  notes?: string;
  notes_ar?: string;
}

export interface ReturnToTenantRequest {
  notes?: string;
  notes_ar?: string;
}

// Collector salary types
export interface CollectorSalaryPayment {
  id: string;
  collector_id: string;
  building_id: string;
  amount: number;
  payment_year: number;
  payment_month: number;
  paid_by?: string;
  paid_at: string;
  notes?: string;
  created_at: string;
  collector_name?: string;
  building_name_ar?: string;
}

export interface CollectorWithSalary {
  id: string;
  collector_name?: string;
  building_id: string;
  building_name_ar: string;
  monthly_salary: number;
  salary_payments?: CollectorSalaryPayment[];
}

// Employee types
export type EmployeeRole = 'cleaning' | 'security' | 'maintenance' | 'guard' | 'other';

export interface Employee {
  id: string;
  name: string;
  name_ar?: string;
  national_id?: string;
  phone?: string;
  documents?: Array<{ name: string; data: string; mime_type: string }>;
  role: EmployeeRole;
  role_ar?: string;
  deleted_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface BuildingEmployeeAssignment {
  id: string;
  employee_id: string;
  building_id: string;
  monthly_salary: number;
  is_active: boolean;
  start_date?: string;
  created_at: string;
  updated_at: string;
  building?: { id: string; name_ar: string };
}

export interface EmployeeSalaryPayment {
  id: string;
  employee_id: string;
  building_id: string;
  assignment_id: string;
  amount: number;
  payment_year: number;
  payment_month: number;
  paid_by?: string;
  paid_at: string;
  notes?: string;
  created_at: string;
  employee_name?: string;
  building_name_ar?: string;
}

export interface EmployeeWithAssignments extends Employee {
  assignments?: Array<BuildingEmployeeAssignment & {
    salary_payments?: EmployeeSalaryPayment[];
  }>;
}
