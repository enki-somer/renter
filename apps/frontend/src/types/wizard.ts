// Wizard-specific types for building creation

export interface WizardFloor {
  id?: string;
  floor_number: number;
  name_ar: string;
  total_units: number;
  units: WizardUnit[];
}

export interface WizardUnit {
  id?: string;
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

export interface WizardOwner {
  name: string;
  phone?: string;
  username: string;
  password: string;
}

export interface OwnerDocument {
  name: string;
  data: string; // base64 data URL
  mime_type: string;
}

export interface WizardOwnerWithArea {
  id?: string;
  name: string;
  phone?: string;
  username: string;
  password: string;
  national_id?: string;
  area_sqm: number;
  is_visible: boolean;
  documents: OwnerDocument[];
}

export interface WizardCollectorNew {
  type: 'new';
  name: string;
  phone?: string;
  username: string;
  password: string;
  national_id?: string;
  documents: OwnerDocument[];
  monthly_salary?: number;
}

export interface WizardCollectorExisting {
  type: 'existing';
  collector_id: string;
  name?: string;
  username?: string;
  monthly_salary?: number;
}

export type WizardCollector = WizardCollectorNew | WizardCollectorExisting;

export interface WizardBuilding {
  name_ar: string;
  address_ar: string;
  total_floors: number;
  total_area_sqm?: number;
  description_ar: string;
  building_number?: string;
  mahalla?: string;
  zuqaq?: string;
  street?: string;
  qit3a?: string;
}

export type EmployeeRole = 'cleaning' | 'security' | 'maintenance' | 'guard' | 'other';

export interface WizardEmployee {
  id?: string;
  name: string;
  name_ar?: string;
  national_id?: string;
  phone?: string;
  documents: OwnerDocument[];
  role: EmployeeRole;
  role_ar?: string;
  monthly_salary: number;
}

export interface WizardState {
  buildingId?: string;
  currentStep: number;
  building: WizardBuilding;
  floors: WizardFloor[];
  owners: WizardOwnerWithArea[];
  collectors: WizardCollector[];
  employees: WizardEmployee[];
  errors: Record<string, string>;
  isLoading: boolean;
}

export interface UnitNumberingPattern {
  type: 'floor-unit' | 'sequential' | 'custom';
  template?: string; // e.g., "{floor}{unit:2}" or "A{unit}"
  startNumber?: number;
  prefix?: string;
  suffix?: string;
}

export interface FloorTemplate {
  name_ar: string;
  unitCount: number;
  unitType: 'apartment' | 'shop' | 'office';
  unitTypeAr: string;
  defaultArea?: number;
  defaultBedrooms?: number;
  defaultBathrooms?: number;
}

export interface BulkAction {
  type: 'apply-template' | 'copy-floor' | 'clear-floor' | 'duplicate-floor';
  template?: FloorTemplate;
  sourceFloorIndex?: number;
  targetFloorIndices?: number[];
}

export interface WizardValidation {
  isValid: boolean;
  errors: Record<string, string>;
  warnings: Record<string, string>;
}

export interface WizardStepProps {
  state: WizardState;
  updateBuilding: (data: Partial<WizardBuilding>) => void;
  updateFloors: (floors: WizardFloor[]) => void;
  updateFloor: (index: number, data: Partial<WizardFloor>) => void;
  addFloor: () => void;
  toggleSpecialFloor: (type: 'basement' | 'ground', enabled: boolean) => void;
  removeFloor: (index: number) => void;
  addUnit: (floorIndex: number, unit: WizardUnit) => void;
  removeUnit: (floorIndex: number, unitIndex: number) => void;
  updateUnit: (floorIndex: number, unitIndex: number, data: Partial<WizardUnit>) => void;
  applyBulkAction: (action: BulkAction) => void;
  validateStep: (step: number) => WizardValidation;
  setErrors: (errors: Record<string, string>) => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (step: number) => void;
  submitBuilding: () => Promise<void>;
  addWizardOwner: (owner: WizardOwnerWithArea) => void;
  removeWizardOwner: (index: number) => void;
  toggleOwnerVisibility: (index: number) => void;
  addWizardCollector: (collector: WizardCollector) => void;
  removeWizardCollector: (index: number) => void;
  addWizardEmployee: (employee: WizardEmployee) => void;
  removeWizardEmployee: (index: number) => void;
}
