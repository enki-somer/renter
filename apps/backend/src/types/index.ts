// Database model interfaces for Renting Management App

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
  profile_picture?: Buffer;
  profile_picture_mime_type?: string;
  documents?: RenterDocument[];
  user_id?: string;
  deleted_at?: Date | null;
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
  documents?: RenterDocument[];
  user_id?: string;
  deleted_at?: Date | string | null;
  created_at: Date;
  updated_at: Date;
  active_lease?: {
    id: string;
    rent_amount: number;
    rent_type: 'monthly' | 'annual';
    rent_type_ar: string;
    lease_start_date: Date | string;
    lease_end_date?: Date | string;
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
  id: string;
  unit_id: string;
  renter_id: string;
  rent_amount: number;
  rent_type: 'monthly' | 'annual';
  rent_type_ar: string;
  security_deposit?: number;
  insurance_amount?: number;
  services_fee?: number;
  lease_start_date: Date;
  lease_end_date?: Date;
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
  actual_move_in_date?: Date;
  prorata_amount?: number;
  prorata_days?: number;
  prorata_waived?: boolean;
  created_at: Date;
  updated_at: Date;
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
    payment_type?: 'basic' | 'promotional';
    promotional_rent_amount?: number;
    promotional_period_months?: number;
    regular_rent_amount?: number;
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

export interface ContractVariables {
  contract_Date: string;
  contract_number: string;
  tenant_name: string;
  nationaID_number: string;
  ID_number: string;
  mobile_number: string;
  unit_number: string;
  floor_number: number;
  building_name: string;
  building_number: string;
  mahalla: string;
  zuqaq: string;
  street: string;
  qit3a: string;
  address_ar: string;
  owner_display: string;
  owner_names: string;
  rent_amount: string;
  insurance_amount: string;
  services_fee: string;
  start_lease_date: string;
  end_lease_date: string;
  calculated_period: string;
}

// Request/Response DTOs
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
  documents?: RenterDocument[];
  username?: string; // For creating tenant user account
  password?: string; // For creating tenant user account
}

export interface UpdateRenterRequest extends Partial<CreateRenterRequest> {}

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

// User and Collector types
export type UserRole = 'admin' | 'collector' | 'owner' | 'tenant';

export interface User {
  id: string;
  email_or_phone: string;
  password_hash?: string; // Only included when creating/updating, never in responses
  role: UserRole;
  status: 'active' | 'inactive';
  name?: string;
  phone?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Collector extends User {
  role: 'collector';
  buildings?: Building[];
  units?: UnitWithRenter[];
  owners?: Array<{ id: string; name: string }>;
  total_collections_amount?: number;
  total_collections_count?: number;
  total_expected_collection?: number;
  documents?: RenterDocument[];
  national_id?: string;
}

export interface OwnerBuilding {
  building: Building;
  owner_area_sqm: number;
  share_percentage: number;
  is_visible: boolean;
}

export interface Owner extends User {
  role: 'owner';
  username?: string;
  buildings?: Building[];
  owner_buildings?: OwnerBuilding[];
  documents?: RenterDocument[];
  national_id?: string;
}

export interface OwnerWithBuildings extends Owner {
  owner_buildings: OwnerBuilding[];
  total_area_owned?: number;
  total_buildings_count?: number;
  total_collections_share?: number;
  total_expenses_share?: number;
  net_amount?: number;
  pending_advances_balance?: number;
  cancellation_refunds_share?: number;
  cancellation_refunds_rent_services_share?: number;
  cancellation_refunds_insurance_share?: number;
}

export interface UnitWithRenter extends Unit {
  building_name_ar?: string;
  floor_number?: number;
  renter?: Renter;
  lease?: Lease;
  payment_status?: 'paid' | 'paid_advance' | 'partial' | 'unpaid' | null;
  advance_payment_info?: {
    advance_period_months?: number;
    advance_start_month?: number;
    advance_start_year?: number;
    original_payment_date?: Date;
  };
}

export interface CreateCollectorRequest {
  name: string;
  phone?: string;
  username: string; // email_or_phone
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

export interface CreateOwnerRequest {
  name: string;
  phone?: string;
  username: string; // email_or_phone
  password: string;
  documents?: RenterDocument[];
  national_id?: string;
}

export interface UpdateOwnerRequest {
  name?: string;
  phone?: string;
  username?: string;
  password?: string;
  status?: 'active' | 'inactive';
  documents?: RenterDocument[];
  national_id?: string;
}

export interface LinkOwnerToBuildingRequest {
  building_id: string;
  owner_area_sqm: number;
  is_visible?: boolean;
}

export interface UpdateOwnerBuildingAreaRequest {
  owner_area_sqm: number;
  is_visible?: boolean;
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

export interface CollectorDashboardResponse {
  stats: {
    total_expected_collection: number;
    total_collected_amount: number;
    remaining_amount: number;
    collection_count: number;
  };
  units: UnitWithRenter[];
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
  reviewed_at?: Date;
  review_notes?: string;
  created_at: Date;
  updated_at: Date;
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

export interface CreateExpenseReceiptRequest {
  amount: number;
  building_id?: string;
  description?: string;
  description_ar?: string;
  receipt_file?: any; // File will be handled by multer middleware
}

export interface UpdateExpenseStatusRequest {
  status: 'approved' | 'rejected';
  review_notes?: string;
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
  deposit_date?: Date;
  return_date?: Date;
  deposit_receipt_id?: string;
  return_receipt_id?: string;
  notes?: string;
  notes_ar?: string;
  created_at: Date;
  updated_at: Date;
}

export interface UnitInsuranceWithDetails extends UnitInsurance {
  unit?: {
    id: string;
    unit_number: string;
    unit_display_name?: string;
    unit_type: 'apartment' | 'shop' | 'office';
    unit_type_ar: string;
  };
  building?: {
    id: string;
    name_ar: string;
  };
  lease?: {
    id: string;
    rent_amount: number;
    status: 'active' | 'expired' | 'terminated';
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
    issued_date: Date;
  };
  return_receipt?: {
    id: string;
    receipt_number: string;
    amount: number;
    issued_date: Date;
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
  transaction_date: Date;
  notes?: string;
  notes_ar?: string;
  receipt_url?: string;
  metadata?: any;
  // Collector-initiated loan audit trail
  requested_by_collector_id?: string;
  approved_by_admin_id?: string;
  rejection_reason?: string;
  approved_at?: Date;
  rejected_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface OwnerAdvanceWithDetails extends OwnerAdvance {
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
  settled_date: Date;
  settled_by_admin_id?: string;
  notes?: string;
  notes_ar?: string;
  created_at: Date;
}

export interface OwnerAdvanceSettlementWithDetails extends OwnerAdvanceSettlement {
  advance?: OwnerAdvance;
  payment_transaction?: {
    id: string;
    amount: number;
    transaction_date: Date;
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
  receipt_file?: string; // base64 encoded file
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
  issued_date: Date;
  created_at: Date;
}

export interface OwnerAdvanceReceiptWithDetails extends OwnerAdvanceReceipt {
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
  advance?: OwnerAdvance;
  settlement?: OwnerAdvanceSettlement;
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
  paid_at: Date;
  notes?: string;
  created_at: Date;
  collector_name?: string;
  building_name_ar?: string;
}

// Employee types
export type EmployeeRole = 'cleaning' | 'security' | 'maintenance' | 'guard' | 'other';

export interface Employee {
  id: string;
  name: string;
  name_ar?: string;
  national_id?: string;
  phone?: string;
  documents?: RenterDocument[];
  role: EmployeeRole;
  role_ar?: string;
  deleted_at?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface BuildingEmployeeAssignment {
  id: string;
  employee_id: string;
  building_id: string;
  monthly_salary: number;
  is_active: boolean;
  start_date?: Date | string;
  created_at: Date;
  updated_at: Date;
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
  paid_at: Date;
  notes?: string;
  created_at: Date;
}

export interface EmployeeWithAssignments extends Employee {
  assignments?: Array<BuildingEmployeeAssignment & {
    building?: { id: string; name_ar: string };
    salary_payments?: EmployeeSalaryPayment[];
  }>;
}

export interface CreateEmployeeRequest {
  name: string;
  name_ar?: string;
  national_id?: string;
  phone?: string;
  documents?: RenterDocument[];
  role: EmployeeRole;
  role_ar?: string;
}

export interface UpdateEmployeeRequest extends Partial<CreateEmployeeRequest> {}

export interface AssignEmployeeToBuildingRequest {
  building_id: string;
  monthly_salary: number;
  start_date?: string;
}

export interface UpdateEmployeeAssignmentRequest {
  monthly_salary?: number;
  is_active?: boolean;
}

export interface PayEmployeeSalaryRequest {
  building_id: string;
  year: number;
  month: number;
  notes?: string;
}

export interface PayBatchSalariesRequest {
  year: number;
  month: number;
  notes?: string;
}

// Building Rules types
export type BuildingRuleSection = 'noise' | 'visitors' | 'parking' | 'pets' | 'procedures' | 'penalties' | 'payment_policy';

export interface BuildingRule {
  id: string;
  building_id: string;
  section: BuildingRuleSection;
  title?: string;
  title_ar?: string;
  content?: string;
  content_ar?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateBuildingRuleRequest {
  building_id: string;
  section: BuildingRuleSection;
  title?: string;
  title_ar?: string;
  content?: string;
  content_ar?: string;
}

export interface UpdateBuildingRuleRequest extends Partial<Omit<CreateBuildingRuleRequest, 'building_id' | 'section'>> {}

// Tenant-specific types
export interface TenantDashboard {
  renter: RenterResponse;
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
    receipt_id?: string;
  }>;
  total_amount: number;
  total_paid: number;
}

