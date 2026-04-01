'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Save, 
  Building2, 
  User, 
  Calendar, 
  Banknote, 
  FileText, 
  ChevronDown,
  Check,
  Layers,
  DoorOpen,
  Sparkles,
  Shield,
  FileCheck,
  AlertCircle
} from 'lucide-react';
import { leaseApi, renterApi, buildingApi, floorApi, unitApi } from '../../lib/api';
import { Lease, CreateLeaseRequest, UpdateLeaseRequest, LeaseFormData, Renter, Building, Floor, Unit, RENT_TYPES, LEASE_STATUS } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { FormattedCurrencyInput } from '../ui/formatted-currency-input';
import { DatePicker } from '../ui/date-picker';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

interface LeaseFormProps {
  lease?: Lease;
  unitId?: string;
  renterId?: string;
  onClose: () => void;
  onSuccess?: () => void;
}

// Step configuration
const STEPS = [
  { id: 1, icon: Building2, label: 'العقار' },
  { id: 2, icon: Banknote, label: 'المبالغ' },
  { id: 3, icon: Calendar, label: 'المدة' },
  { id: 4, icon: FileCheck, label: 'التفاصيل' },
];

// Progress Stepper Component
const ProgressStepper = ({ currentStep }: { currentStep: number }) => (
  <div className="flex items-center justify-center gap-1 py-4 px-6 bg-muted/20 border-b border-border/50">
    {STEPS.map((step, index) => {
      const Icon = step.icon;
      const isActive = step.id === currentStep;
      const isCompleted = step.id < currentStep;
      
      return (
        <div key={step.id} className="flex items-center">
          <div className="flex flex-col items-center gap-1">
            <div
              className={`
                w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300
                ${isActive 
                  ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30' 
                  : isCompleted 
                    ? 'bg-primary/20 text-primary' 
                    : 'bg-muted text-muted-foreground'
                }
              `}
            >
              {isCompleted ? (
                <Check className="w-5 h-5" />
              ) : (
                <Icon className="w-5 h-5" />
              )}
            </div>
            <span className={`text-xs font-medium ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
              {step.label}
            </span>
          </div>
          {index < STEPS.length - 1 && (
            <div 
              className={`w-8 h-0.5 mx-2 mt-[-20px] transition-colors duration-300 ${
                step.id < currentStep ? 'bg-primary' : 'bg-border'
              }`}
            />
          )}
        </div>
      );
    })}
  </div>
);

// Enhanced Select with icons
const EnhancedSelect = ({ 
  value, 
  onChange, 
  options, 
  placeholder, 
  disabled, 
  error,
  icon: Icon
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; sublabel?: string; status?: string; disabled?: boolean }[];
  placeholder: string;
  disabled?: boolean;
  error?: string;
  icon?: React.ComponentType<{ className?: string }>;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const selected = options.find(o => o.value === value);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          w-full flex items-center justify-between gap-3 px-4 h-12 rounded-xl border-2 
          text-right transition-all duration-200
          ${disabled 
            ? 'bg-muted/50 cursor-not-allowed opacity-60' 
            : error 
              ? 'border-destructive bg-destructive/5 hover:border-destructive' 
              : 'border-border bg-background hover:border-primary/50 focus:border-primary focus:ring-2 focus:ring-primary/20'
          }
        `}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {Icon && <Icon className="w-4 h-4 text-muted-foreground shrink-0" />}
          <span className={`truncate text-sm ${selected ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
            {selected ? selected.label : placeholder}
          </span>
        </div>
        <ChevronDown className={`w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      {isOpen && !disabled && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full left-0 right-0 mt-2 bg-popover border border-border rounded-xl shadow-xl z-50 max-h-60 overflow-y-auto">
            {options.length === 0 ? (
              <div className="px-4 py-3 text-sm text-muted-foreground text-center">لا توجد خيارات</div>
            ) : (
              options.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  disabled={option.disabled}
                  onClick={() => {
                    if (!option.disabled) {
                      onChange(option.value);
                      setIsOpen(false);
                    }
                  }}
                  className={`
                    w-full flex items-center justify-between gap-2 px-4 py-3 text-right transition-colors
                    ${option.disabled 
                      ? 'opacity-50 cursor-not-allowed bg-muted/30' 
                      : value === option.value 
                        ? 'bg-primary/10 text-primary' 
                        : 'hover:bg-muted/50'
                    }
                  `}
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{option.label}</div>
                    {option.sublabel && (
                      <div className="text-xs text-muted-foreground truncate">{option.sublabel}</div>
                    )}
                  </div>
                  {option.status && (
                    <Badge 
                      variant={option.status === 'available' ? 'success' : option.status === 'partial' ? 'warning' : 'secondary'} 
                      className="text-[10px] shrink-0"
                    >
                      {option.status === 'available' ? 'متاح' : option.status === 'partial' ? 'جزئي' : option.status === 'full' ? 'ممتلئ' : option.status}
                    </Badge>
                  )}
                  {value === option.value && <Check className="w-4 h-4 text-primary shrink-0" />}
                </button>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
};

// Section Card Component
const SectionCard = ({ 
  children, 
  icon: Icon, 
  title,
  className = ''
}: { 
  children: React.ReactNode; 
  icon: React.ComponentType<{ className?: string }>; 
  title: string;
  className?: string;
}) => (
  <div className={`bg-muted/40 rounded-2xl border border-border/30 p-5 ${className}`}>
    <div className="flex items-center gap-3 mb-5">
      <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <h3 className="font-bold text-foreground">{title}</h3>
    </div>
    {children}
  </div>
);

// Field Label Component
const FieldLabel = ({ children, required, hint }: { children: React.ReactNode; required?: boolean; hint?: string }) => (
  <div className="mb-2">
    <label className="block text-sm font-semibold text-foreground">
      {children}
      {required && <span className="text-destructive mr-1">*</span>}
    </label>
    {hint && <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>}
  </div>
);

// Field Error Component
const FieldError = ({ error }: { error?: string }) => {
  if (!error) return null;
  return (
    <motion.p 
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-2 text-xs text-destructive flex items-center gap-1.5 font-medium"
    >
      <AlertCircle className="w-3.5 h-3.5" />
      {error}
    </motion.p>
  );
};

// Contract Type Card Component
const ContractTypeCard = ({
  type,
  selected,
  onSelect,
  disabled
}: {
  type: 'basic' | 'promotional';
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
}) => {
  const isBasic = type === 'basic';
  const Icon = isBasic ? Banknote : Sparkles;
  
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className={`
        relative flex-1 p-5 rounded-2xl border-2 text-right transition-all duration-300
        ${selected 
          ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10' 
          : 'border-border hover:border-primary/30 hover:bg-muted/30'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
    >
      {selected && (
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-3 left-3 w-6 h-6 rounded-full bg-primary flex items-center justify-center"
        >
          <Check className="w-4 h-4 text-primary-foreground" />
        </motion.div>
      )}
      <div className="flex items-start gap-3">
        <div className={`
          w-12 h-12 rounded-xl flex items-center justify-center
          ${selected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}
        `}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <h4 className="font-bold text-foreground mb-1">
            {isBasic ? 'عقد أساسي' : 'عقد ترويجي'}
          </h4>
          <p className="text-sm text-muted-foreground">
            {isBasic ? 'مبلغ إيجار ثابت طوال مدة العقد' : 'سعر مخفض لفترة محددة ثم السعر العادي'}
          </p>
        </div>
      </div>
    </button>
  );
};

export default function LeaseForm({ lease, unitId, renterId, onClose, onSuccess }: LeaseFormProps) {
  const queryClient = useQueryClient();
  const isEditing = !!lease;

  const [formData, setFormData] = useState<LeaseFormData>({
    unit_id: lease?.unit_id || unitId || '',
    renter_id: lease?.renter_id || renterId || '',
    rent_amount: lease?.rent_amount || '',
    rent_type: lease?.rent_type || 'monthly',
    rent_type_ar: lease?.rent_type_ar || 'شهري',
    security_deposit: lease?.security_deposit || '',
    insurance_amount: lease?.insurance_amount || '',
    services_fee: lease?.services_fee || '',
    lease_start_date: lease?.lease_start_date ? lease.lease_start_date.split('T')[0] : '',
    lease_end_date: lease?.lease_end_date ? lease.lease_end_date.split('T')[0] : '',
    payment_day: lease?.payment_day || 1,
    status: lease?.status || 'active',
    status_ar: lease?.status_ar || 'نشط',
    notes: lease?.notes || '',
    notes_ar: lease?.notes_ar || '',
    payment_type: lease?.payment_type || 'basic',
    promotional_rent_amount: lease?.promotional_rent_amount || '',
    promotional_period_months: lease?.promotional_period_months || '',
    regular_rent_amount: lease?.regular_rent_amount || lease?.rent_amount || '',
    actual_move_in_date: lease?.actual_move_in_date ? lease.actual_move_in_date.split('T')[0] : '',
    prorata_days: lease?.prorata_days || '',
    prorata_amount: lease?.prorata_amount || '',
    prorata_waived: lease?.prorata_waived ?? false,
  });

  const [selectedBuildingId, setSelectedBuildingId] = useState<string>('');
  const [selectedFloorId, setSelectedFloorId] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Calculate current step based on form completion
  const getCurrentStep = () => {
    if (!selectedBuildingId || !selectedFloorId || !formData.unit_id || !formData.renter_id) return 1;
    if (formData.payment_type === 'basic' && !formData.rent_amount) return 2;
    if (formData.payment_type === 'promotional' && (!formData.promotional_rent_amount || !formData.regular_rent_amount)) return 2;
    if (!formData.lease_start_date) return 3;
    return 4;
  };

  // Queries
  const { data: renters = [] } = useQuery({
    queryKey: ['renters'],
    queryFn: renterApi.getAll,
  });

  const { data: buildings = [] } = useQuery({
    queryKey: ['buildings'],
    queryFn: buildingApi.getAll,
  });

  const { data: floors = [] } = useQuery({
    queryKey: ['floors', selectedBuildingId],
    queryFn: () => floorApi.getByBuildingId(selectedBuildingId),
    enabled: !!selectedBuildingId,
  });

  const { data: occupiedUnitsForFloors = [] } = useQuery({
    queryKey: ['units', 'occupied'],
    queryFn: leaseApi.getOccupiedUnits,
    enabled: !!selectedBuildingId,
  });

  const { data: allBuildingUnits = [] } = useQuery({
    queryKey: ['units', 'building', selectedBuildingId, floors.length],
    queryFn: async () => {
      if (!floors.length) return [];
      const unitsPromises = floors.map(floor => unitApi.getByFloorId(floor.id, false));
      const unitsArrays = await Promise.all(unitsPromises);
      return unitsArrays.flat();
    },
    enabled: !!selectedBuildingId && floors.length > 0,
  });

  const { data: units = [] } = useQuery({
    queryKey: ['units', selectedFloorId, isEditing ? 'all' : 'available'],
    queryFn: () => unitApi.getByFloorId(selectedFloorId, !isEditing),
    enabled: !!selectedFloorId,
  });

  const { data: occupiedUnits = [] } = useQuery({
    queryKey: ['units', 'occupied'],
    queryFn: leaseApi.getOccupiedUnits,
    enabled: isEditing,
  });

  // Mutations
  const createLeaseMutation = useMutation({
    mutationFn: leaseApi.create,
    onSuccess: async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      queryClient.invalidateQueries({ queryKey: ['leases'] });
      queryClient.invalidateQueries({ queryKey: ['units'] });
      queryClient.invalidateQueries({ queryKey: ['renters'] });
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      queryClient.invalidateQueries({ queryKey: ['building'] });
      queryClient.invalidateQueries({ queryKey: ['floors'] });
      onSuccess?.();
      onClose();
    },
  });

  const updateLeaseMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateLeaseRequest }) => leaseApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leases'] });
      queryClient.invalidateQueries({ queryKey: ['units'] });
      queryClient.invalidateQueries({ queryKey: ['renters'] });
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      queryClient.invalidateQueries({ queryKey: ['building'] });
      queryClient.invalidateQueries({ queryKey: ['floors'] });
      if (lease) queryClient.invalidateQueries({ queryKey: ['leases', lease.id] });
      onSuccess?.();
      onClose();
    },
  });

  // Effects
  useEffect(() => {
    const rentType = RENT_TYPES.find(type => type.value === formData.rent_type);
    if (rentType) setFormData(prev => ({ ...prev, rent_type_ar: rentType.label_ar }));
  }, [formData.rent_type]);

  useEffect(() => {
    const status = LEASE_STATUS.find(s => s.value === formData.status);
    if (status) setFormData(prev => ({ ...prev, status_ar: status.label_ar }));
  }, [formData.status]);

  useEffect(() => {
    if (formData.payment_type === 'basic') {
      setFormData(prev => ({
        ...prev,
        promotional_rent_amount: '',
        promotional_period_months: '',
        regular_rent_amount: prev.rent_amount || '',
      }));
    }
  }, [formData.payment_type]);

  useEffect(() => {
    if (isEditing && lease?.unit_id && buildings.length > 0 && !selectedBuildingId) {
      const findUnitLocation = async () => {
        for (const building of buildings) {
          const buildingFloors = await floorApi.getByBuildingId(building.id);
          for (const floor of buildingFloors) {
            const floorUnits = await unitApi.getByFloorId(floor.id, false);
            const unit = floorUnits.find(u => u.id === lease.unit_id);
            if (unit) {
              setSelectedBuildingId(building.id);
              setSelectedFloorId(floor.id);
              return;
            }
          }
        }
      };
      findUnitLocation();
    }
  }, [isEditing, lease?.unit_id, buildings, selectedBuildingId]);

  useEffect(() => {
    if (!formData.actual_move_in_date || !formData.lease_start_date) return;
    if (new Date(formData.actual_move_in_date) >= new Date(formData.lease_start_date) && formData.prorata_waived) {
      setFormData(prev => ({ ...prev, prorata_waived: false }));
    }
  }, [formData.actual_move_in_date, formData.lease_start_date, formData.prorata_waived]);

  // Handlers
  const handleInputChange = (field: keyof LeaseFormData, value: string | number | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleBuildingChange = (buildingId: string) => {
    setSelectedBuildingId(buildingId);
    setSelectedFloorId('');
    setFormData(prev => ({ ...prev, unit_id: '' }));
  };

  const handleFloorChange = (floorId: string) => {
    setSelectedFloorId(floorId);
    setFormData(prev => ({ ...prev, unit_id: '' }));
  };

  const handleUnitChange = (unitId: string) => {
    if (isEditing && lease && unitId !== lease.unit_id) {
      const isOccupied = occupiedUnits.some(ou => ou.id === unitId || ou.unit_id === unitId);
      if (isOccupied) {
        setErrors(prev => ({ ...prev, unit_id: 'هذه الوحدة مستأجرة حالياً' }));
        return;
      }
    }
    setFormData(prev => ({ ...prev, unit_id: unitId }));
    if (errors.unit_id) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.unit_id;
        return newErrors;
      });
    }
  };

  const getFloorOccupancyStatus = (floorId: string) => {
    const floorUnits = allBuildingUnits.filter(u => u.floor_id === floorId);
    const occupiedCount = floorUnits.filter(u => 
      occupiedUnitsForFloors.some(ou => ou.id === u.id || ou.unit_id === u.id)
    ).length;
    const totalUnits = floorUnits.length;
    
    if (totalUnits === 0) return 'empty';
    if (occupiedCount === totalUnits) return 'full';
    if (occupiedCount > 0) return 'partial';
    return 'available';
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!selectedBuildingId) newErrors.building_id = 'يجب اختيار مبنى';
    if (!selectedFloorId) newErrors.floor_id = 'يجب اختيار طابق';
    if (!formData.unit_id) newErrors.unit_id = 'يجب اختيار وحدة';
    if (!formData.renter_id) newErrors.renter_id = 'يجب اختيار مستأجر';
    
    if (formData.payment_type === 'basic') {
      if (!formData.rent_amount || Number(formData.rent_amount) <= 0) {
        newErrors.rent_amount = 'يجب إدخال مبلغ الإيجار';
      }
    } else if (formData.payment_type === 'promotional') {
      if (!formData.promotional_rent_amount || Number(formData.promotional_rent_amount) <= 0) {
        newErrors.promotional_rent_amount = 'يجب إدخال مبلغ الإيجار الترويجي';
      }
      if (!formData.promotional_period_months || Number(formData.promotional_period_months) < 1) {
        newErrors.promotional_period_months = 'يجب إدخال عدد الأشهر الترويجية';
      }
      if (!formData.regular_rent_amount || Number(formData.regular_rent_amount) <= 0) {
        newErrors.regular_rent_amount = 'يجب إدخال مبلغ الإيجار العادي';
      }
    }
    
    if (!formData.lease_start_date) newErrors.lease_start_date = 'يجب تحديد تاريخ البداية';
    if (!formData.payment_day || Number(formData.payment_day) < 1 || Number(formData.payment_day) > 31) {
      newErrors.payment_day = 'يوم الدفع يجب أن يكون بين 1 و 31';
    }

    if (formData.lease_start_date && formData.lease_end_date) {
      if (new Date(formData.lease_end_date) <= new Date(formData.lease_start_date)) {
        newErrors.lease_end_date = 'تاريخ النهاية يجب أن يكون بعد البداية';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const apiData: CreateLeaseRequest = {
      unit_id: formData.unit_id,
      renter_id: formData.renter_id,
      rent_amount: formData.payment_type === 'basic' 
        ? Number(formData.rent_amount) 
        : Number(formData.regular_rent_amount || formData.rent_amount),
      rent_type: formData.rent_type,
      rent_type_ar: formData.rent_type_ar,
      security_deposit: formData.security_deposit ? Number(formData.security_deposit) : undefined,
      insurance_amount: formData.insurance_amount ? Number(formData.insurance_amount) : undefined,
      services_fee: formData.services_fee ? Number(formData.services_fee) : undefined,
      lease_start_date: formData.lease_start_date,
      lease_end_date: formData.lease_end_date || undefined,
      payment_day: Number(formData.payment_day),
      status: formData.status,
      status_ar: formData.status_ar,
      notes: formData.notes || undefined,
      notes_ar: formData.notes_ar || undefined,
      payment_type: formData.payment_type,
      promotional_rent_amount: formData.payment_type === 'promotional' && formData.promotional_rent_amount 
        ? Number(formData.promotional_rent_amount) : undefined,
      promotional_period_months: formData.payment_type === 'promotional' && formData.promotional_period_months 
        ? Number(formData.promotional_period_months) : undefined,
      regular_rent_amount: formData.payment_type === 'basic' 
        ? Number(formData.rent_amount) 
        : Number(formData.regular_rent_amount || formData.rent_amount),
      actual_move_in_date: formData.actual_move_in_date || undefined,
      prorata_days: formData.prorata_days ? Number(formData.prorata_days) : undefined,
      prorata_amount: formData.prorata_waived ? 0 : (formData.prorata_amount ? Number(formData.prorata_amount) : undefined),
      prorata_waived: formData.prorata_waived || undefined,
    };

    try {
      if (isEditing && lease) {
        await updateLeaseMutation.mutateAsync({ id: lease.id, data: apiData });
      } else {
        await createLeaseMutation.mutateAsync(apiData);
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isLoading = createLeaseMutation.isPending || updateLeaseMutation.isPending;

  // Prepare options
  const buildingOptions = buildings.map(b => ({
    value: b.id,
    label: b.name_ar || b.name || 'مبنى',
    sublabel: b.address_ar || b.address,
  }));

  const floorOptions = floors.map(f => ({
    value: f.id,
    label: f.name_ar || `الطابق ${f.floor_number}`,
    status: getFloorOccupancyStatus(f.id),
  }));

  const unitOptions = units.map((u: Unit) => {
    const isOccupied = isEditing && lease && u.id !== lease.unit_id 
      ? occupiedUnits.some(ou => ou.id === u.id || ou.unit_id === u.id)
      : false;
    return {
      value: u.id,
      label: `${u.unit_display_name || u.unit_number} - ${u.unit_type_ar}`,
      sublabel: u.area_sqm ? `${u.area_sqm} م²` : undefined,
      disabled: isOccupied,
    };
  });

  const renterOptions = renters.map(r => ({
    value: r.id,
    label: r.name,
    sublabel: r.phone,
  }));

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-2xl max-h-[90vh] bg-background rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border bg-gradient-to-l from-primary/5 to-transparent">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/30">
              <FileText className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">
                {isEditing ? 'تعديل العقد' : 'عقد إيجار جديد'}
              </h2>
              <p className="text-sm text-muted-foreground">
                {isEditing ? 'تحديث بيانات العقد الحالي' : 'إنشاء عقد إيجار جديد للوحدة'}
              </p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClose} 
            disabled={isLoading}
            className="rounded-xl hover:bg-muted"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Progress Stepper */}
        <ProgressStepper currentStep={getCurrentStep()} />

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Section 1: Property Selection */}
            <SectionCard icon={Building2} title="اختيار العقار">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel required>المبنى</FieldLabel>
                  <EnhancedSelect
                    value={selectedBuildingId}
                    onChange={handleBuildingChange}
                    options={buildingOptions}
                    placeholder="اختر المبنى"
                    disabled={isLoading}
                    error={errors.building_id}
                    icon={Building2}
                  />
                  <FieldError error={errors.building_id} />
                </div>

                <div>
                  <FieldLabel required>الطابق</FieldLabel>
                  <EnhancedSelect
                    value={selectedFloorId}
                    onChange={handleFloorChange}
                    options={floorOptions}
                    placeholder="اختر الطابق"
                    disabled={isLoading || !selectedBuildingId}
                    error={errors.floor_id}
                    icon={Layers}
                  />
                  <FieldError error={errors.floor_id} />
                </div>

                <div>
                  <FieldLabel required>الوحدة</FieldLabel>
                  <EnhancedSelect
                    value={formData.unit_id}
                    onChange={handleUnitChange}
                    options={unitOptions}
                    placeholder="اختر الوحدة"
                    disabled={isLoading || !selectedFloorId || !!unitId}
                    error={errors.unit_id}
                    icon={DoorOpen}
                  />
                  <FieldError error={errors.unit_id} />
                </div>

                <div>
                  <FieldLabel required>المستأجر</FieldLabel>
                  <EnhancedSelect
                    value={formData.renter_id}
                    onChange={(v) => handleInputChange('renter_id', v)}
                    options={renterOptions}
                    placeholder="اختر المستأجر"
                    disabled={isLoading || !!renterId}
                    error={errors.renter_id}
                    icon={User}
                  />
                  <FieldError error={errors.renter_id} />
                </div>
              </div>
            </SectionCard>

            {/* Section 2: Payment Type */}
            <SectionCard icon={Banknote} title="نوع الدفع والمبالغ">
              {/* Contract Type Toggle */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <ContractTypeCard
                  type="basic"
                  selected={formData.payment_type === 'basic'}
                  onSelect={() => handleInputChange('payment_type', 'basic')}
                  disabled={isLoading}
                />
                <ContractTypeCard
                  type="promotional"
                  selected={formData.payment_type === 'promotional'}
                  onSelect={() => handleInputChange('payment_type', 'promotional')}
                  disabled={isLoading}
                />
              </div>

              {/* Payment Fields */}
              <AnimatePresence mode="wait">
                {formData.payment_type === 'basic' ? (
                  <motion.div
                    key="basic"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    <div>
                      <FieldLabel required>مبلغ الإيجار</FieldLabel>
                      <FormattedCurrencyInput
                        value={formData.rent_amount}
                        onChange={(value) => handleInputChange('rent_amount', value)}
                        className={errors.rent_amount ? 'border-destructive' : ''}
                        placeholder="0"
                        disabled={isLoading}
                        dir="ltr"
                      />
                      <FieldError error={errors.rent_amount} />
                    </div>
                    <div>
                      <FieldLabel>نوع الإيجار</FieldLabel>
                      <Select
                        value={formData.rent_type}
                        onValueChange={(v) => handleInputChange('rent_type', v)}
                        disabled={isLoading}
                      >
                        <SelectTrigger className="h-12">
                          <SelectValue placeholder="اختر نوع الإيجار" />
                        </SelectTrigger>
                        <SelectContent>
                          {RENT_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label_ar}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <FieldLabel>مبلغ التأمين</FieldLabel>
                      <FormattedCurrencyInput
                        value={formData.insurance_amount}
                        onChange={(value) => handleInputChange('insurance_amount', value)}
                        placeholder="0"
                        disabled={isLoading}
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <FieldLabel>رسوم الخدمات</FieldLabel>
                      <FormattedCurrencyInput
                        value={formData.services_fee}
                        onChange={(value) => handleInputChange('services_fee', value)}
                        placeholder="بلا"
                        disabled={isLoading}
                        dir="ltr"
                      />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="promotional"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    <div>
                      <FieldLabel required hint="قيمة الإيجار الترويجي للوحدة"  >الإيجار الترويجي</FieldLabel>
                      <FormattedCurrencyInput
                        value={formData.promotional_rent_amount}
                        onChange={(value) => handleInputChange('promotional_rent_amount', value)}
                        className={errors.promotional_rent_amount ? 'border-destructive' : ''}
                        placeholder="0"
                        disabled={isLoading}
                        dir="ltr"
                      />
                      <FieldError error={errors.promotional_rent_amount} />
                    </div>
                    <div>
                      <FieldLabel required hint="عدد أشهر السعر الترويجي">مدة الترويج</FieldLabel>
                      <Input
                        type="number"
                        value={formData.promotional_period_months}
                        onChange={(e) => handleInputChange('promotional_period_months', Number(e.target.value))}
                        className={`text-left ${errors.promotional_period_months ? 'border-destructive' : ''}`}
                        placeholder="3"
                        disabled={isLoading}
                        dir="ltr"
                        min="1"
                      />
                      <FieldError error={errors.promotional_period_months} />
                    </div>
                    <div>
                      <FieldLabel required hint="السعر بعد انتهاء الترويج">الإيجار العادي</FieldLabel>
                      <FormattedCurrencyInput
                        value={formData.regular_rent_amount}
                        onChange={(value) => handleInputChange('regular_rent_amount', value)}
                        className={errors.regular_rent_amount ? 'border-destructive' : ''}
                        placeholder="0"
                        disabled={isLoading}
                        dir="ltr"
                      />
                      <FieldError error={errors.regular_rent_amount} />
                    </div>
                    <div>
                      <FieldLabel hint="قيمة التأمين الأساسية">مبلغ التأمين</FieldLabel>
                      <FormattedCurrencyInput
                        value={formData.insurance_amount}
                        onChange={(value) => handleInputChange('insurance_amount', value)}
                        placeholder="0"
                        disabled={isLoading}
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <FieldLabel>رسوم الخدمات</FieldLabel>
                      <FormattedCurrencyInput
                        value={formData.services_fee}
                        onChange={(value) => handleInputChange('services_fee', value)}
                        placeholder="بلا"
                        disabled={isLoading}
                        dir="ltr"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </SectionCard>

            {/* Section 3: Dates */}
            <SectionCard icon={Calendar} title="مدة العقد">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel required>تاريخ البداية</FieldLabel>
                  <DatePicker
                    value={formData.lease_start_date}
                    onChange={(value) => handleInputChange('lease_start_date', value)}
                    placeholder="اختر تاريخ البداية"
                    disabled={isLoading}
                    error={!!errors.lease_start_date}
                  />
                  <FieldError error={errors.lease_start_date} />
                </div>
                <div>
                  <FieldLabel>تاريخ النهاية</FieldLabel>
                  <DatePicker
                    value={formData.lease_end_date}
                    onChange={(value) => handleInputChange('lease_end_date', value)}
                    placeholder="اختر تاريخ النهاية (اختياري)"
                    disabled={isLoading}
                    error={!!errors.lease_end_date}
                    minDate={formData.lease_start_date ? new Date(formData.lease_start_date) : undefined}
                  />
                  <FieldError error={errors.lease_end_date} />
                </div>
                <div>
                  <FieldLabel hint="تاريخ الدخول الفعلي للمستأجر (قبل تاريخ بداية العقد)">تاريخ الدخول الفعلي</FieldLabel>
                  <DatePicker
                    value={formData.actual_move_in_date}
                    onChange={(value) => handleInputChange('actual_move_in_date', value)}
                    placeholder="اختر تاريخ الدخول الفعلي (اختياري)"
                    disabled={isLoading}
                    error={!!errors.actual_move_in_date}
                    maxDate={formData.lease_start_date ? new Date(formData.lease_start_date) : undefined}
                  />
                  <FieldError error={errors.actual_move_in_date} />
                  {formData.actual_move_in_date && formData.lease_start_date && 
                   new Date(formData.actual_move_in_date) < new Date(formData.lease_start_date) && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 p-4 bg-primary/10 border border-primary/20 rounded-lg space-y-3"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <Calendar className="w-4 h-4 text-primary" />
                        <span className="text-sm font-semibold text-primary">حساب الدخول المبكر</span>
                      </div>
                      {(() => {
                        const moveInDate = new Date(formData.actual_move_in_date);
                        const leaseStartDate = new Date(formData.lease_start_date);
                        const diffTime = leaseStartDate.getTime() - moveInDate.getTime();
                        const autoCalculatedDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                        const rentAmount = formData.payment_type === 'basic' 
                          ? Number(formData.rent_amount) 
                          : Number(formData.regular_rent_amount || formData.rent_amount);
                        const dailyRate = rentAmount / 30;
                        const autoCalculatedAmount = Math.round((dailyRate * autoCalculatedDays) * 100) / 100;
                        
                        // Use manual values if set, otherwise use auto-calculated
                        return (
                          <div className="space-y-3">
                            <label className="flex items-start gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={formData.prorata_waived}
                                onChange={(e) => handleInputChange('prorata_waived', e.target.checked)}
                                disabled={isLoading}
                                className="mt-0.5 rounded border-input"
                              />
                              <span className="text-sm text-foreground leading-snug">
                                إعفاء من أجرة الأيام قبل بداية العقد (لا يُستوفى مبلغ الدخول المبكر)
                                <span className="block text-xs text-muted-foreground mt-0.5">
                                  يُنشأ إيصال بمبلغ صفر يوضح الأيام والمبلغ المرجعي للسجل.
                                </span>
                              </span>
                            </label>
                            <div>
                              <FieldLabel hint="عدد الأيام بين تاريخ الدخول وبداية العقد">عدد الأيام</FieldLabel>
                              <Input
                                type="number"
                                value={formData.prorata_days || autoCalculatedDays}
                                onChange={(e) => {
                                  const days = e.target.value ? Number(e.target.value) : '';
                                  handleInputChange('prorata_days', days);
                                  if (!formData.prorata_waived && days && rentAmount) {
                                    const newAmount = Math.round((dailyRate * Number(days)) * 100) / 100;
                                    handleInputChange('prorata_amount', newAmount);
                                  }
                                }}
                                className="text-left"
                                placeholder={autoCalculatedDays.toString()}
                                disabled={isLoading}
                                dir="ltr"
                                min="1"
                              />
                              <p className="text-xs text-muted-foreground mt-1">
                                محسوب تلقائياً: {autoCalculatedDays} يوم
                              </p>
                            </div>
                            <div>
                              <FieldLabel hint="المبلغ المحسوب تلقائياً بناءً على عدد الأيام">مبلغ الدخول المبكر</FieldLabel>
                              <FormattedCurrencyInput
                                value={formData.prorata_waived ? '' : (formData.prorata_amount || autoCalculatedAmount)}
                                onChange={(value) => handleInputChange('prorata_amount', value)}
                                placeholder={autoCalculatedAmount.toLocaleString('en-US')}
                                disabled={isLoading || formData.prorata_waived}
                              />
                              <p className="text-xs text-muted-foreground mt-1">
                                {formData.prorata_waived
                                  ? `مرجعي: ${autoCalculatedAmount.toLocaleString('en-US')} دينار (غير محصّل)`
                                  : `محسوب تلقائياً: ${autoCalculatedAmount.toLocaleString('en-US')} دينار`}
                              </p>
                            </div>
                            <p className="text-xs text-muted-foreground pt-2 border-t border-primary/20">
                              {formData.prorata_waived
                                ? 'لم يُستوفَ أي مبلغ؛ يُسجَّل إيصال توثيقي فقط عند إنشاء العقد.'
                                : 'سيتم تحصيل هذا المبلغ تلقائياً وتوزيعه على الملاك'}
                            </p>
                          </div>
                        );
                      })()}
                    </motion.div>
                  )}
                </div>
                <div>
                  <FieldLabel required hint="يوم من الشهر لاستحقاق الدفع (1-31)">يوم الدفع</FieldLabel>
                  <Input
                    type="number"
                    value={formData.payment_day}
                    onChange={(e) => handleInputChange('payment_day', Number(e.target.value))}
                    className={`text-left ${errors.payment_day ? 'border-destructive' : ''}`}
                    placeholder="1"
                    disabled={isLoading}
                    dir="ltr"
                    min="1"
                    max="31"
                  />
                  <FieldError error={errors.payment_day} />
                </div>
              </div>
            </SectionCard>

            {/* Section 4: Status & Notes */}
            <SectionCard icon={Shield} title="الحالة والملاحظات">
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel>حالة العقد</FieldLabel>
                    <Select
                      value={formData.status}
                      onValueChange={(v) => handleInputChange('status', v)}
                      disabled={isLoading}
                    >
                      <SelectTrigger className="h-12">
                        <SelectValue placeholder="اختر حالة العقد" />
                      </SelectTrigger>
                      <SelectContent>
                        {LEASE_STATUS.map((status) => (
                          <SelectItem key={status.value} value={status.value}>
                            {status.label_ar}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <FieldLabel>ملاحظات</FieldLabel>
                  <textarea
                    value={formData.notes_ar || formData.notes}
                    onChange={(e) => {
                      handleInputChange('notes', e.target.value);
                      handleInputChange('notes_ar', e.target.value);
                    }}
                    className="w-full px-4 py-3 rounded-xl border-2 border-border bg-background text-right resize-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200 min-h-[100px]"
                    rows={3}
                    placeholder="أضف ملاحظات إضافية حول العقد (اختياري)..."
                    disabled={isLoading}
                  />
                </div>
              </div>
            </SectionCard>
          </form>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-4 p-6 border-t border-border/50 bg-muted/20">
          <Button 
             
            variant="outline" 
            onClick={onClose} 
            disabled={isLoading}
            className="text-color-white min-w-[100px]"
          >
            إلغاء
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={isLoading} 
            loading={isLoading}
            className="min-w-[140px]"
          >
            <Save className="w-4 h-4 ml-2" />
            {isEditing ? 'حفظ التعديلات' : 'إنشاء العقد'}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
