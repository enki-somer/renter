import { useState, useCallback, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { buildingApi, ownerApi, collectorApi, employeeApi, collectorSalaryApi } from '../lib/api';
import { UNIT_TYPES } from '../types';
import {
  WizardState,
  WizardBuilding,
  WizardFloor,
  WizardUnit,
  WizardOwnerWithArea,
  WizardCollector,
  WizardEmployee,
  UnitNumberingPattern,
  FloorTemplate,
  BulkAction,
  WizardValidation,
} from '../types/wizard';

const STORAGE_KEY = 'building-wizard-draft';

const initialBuilding: WizardBuilding = {
  name_ar: '',
  address_ar: '',
  total_floors: 1,
  description_ar: '',
  building_number: undefined,
  mahalla: undefined,
  zuqaq: undefined,
  street: undefined,
  qit3a: undefined,
};

const initialFloor: WizardFloor = {
  floor_number: 1,
  name_ar: '',
  total_units: 1,
  units: [],
};

export const useBuildingWizard = () => {
  const queryClient = useQueryClient();
  
  const [state, setState] = useState<WizardState>({
    currentStep: 1,
    building: initialBuilding,
    floors: [initialFloor],
    owners: [],
    collectors: [],
    employees: [],
    errors: {},
    isLoading: false,
  });

  // Load draft from localStorage on mount
  useEffect(() => {
    const savedDraft = localStorage.getItem(STORAGE_KEY);
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        setState(prev => ({ ...prev, ...draft }));
      } catch (error) {
        console.error('Failed to load wizard draft:', error);
      }
    }
  }, []);

  // Save draft to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Create building mutation
  const createBuildingMutation = useMutation({
    mutationFn: buildingApi.createComplete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['buildings'] });
      localStorage.removeItem(STORAGE_KEY); // Clear draft on success
    },
  });

  // Update building data
  const updateBuilding = useCallback((data: Partial<WizardBuilding>) => {
    setState(prev => ({
      ...prev,
      building: { ...prev.building, ...data },
      errors: {},
    }));
  }, []);

  // Add wizard owner
  const addWizardOwner = useCallback((owner: WizardOwnerWithArea) => {
    setState(prev => ({
      ...prev,
      owners: [...prev.owners, owner],
    }));
  }, []);

  // Remove wizard owner by index
  const removeWizardOwner = useCallback((index: number) => {
    setState(prev => ({
      ...prev,
      owners: prev.owners.filter((_, i) => i !== index),
    }));
  }, []);

  // Toggle owner visibility
  const toggleOwnerVisibility = useCallback((index: number) => {
    setState(prev => ({
      ...prev,
      owners: prev.owners.map((o, i) =>
        i === index ? { ...o, is_visible: !o.is_visible } : o
      ),
    }));
  }, []);

  // Add wizard collector
  const addWizardCollector = useCallback((collector: WizardCollector) => {
    setState(prev => ({
      ...prev,
      collectors: [...prev.collectors, collector],
    }));
  }, []);

  // Remove wizard collector by index
  const removeWizardCollector = useCallback((index: number) => {
    setState(prev => ({
      ...prev,
      collectors: prev.collectors.filter((_, i) => i !== index),
    }));
  }, []);

  // Add wizard employee
  const addWizardEmployee = useCallback((employee: WizardEmployee) => {
    setState(prev => ({
      ...prev,
      employees: [...prev.employees, employee],
    }));
  }, []);

  // Remove wizard employee by index
  const removeWizardEmployee = useCallback((index: number) => {
    setState(prev => ({
      ...prev,
      employees: prev.employees.filter((_, i) => i !== index),
    }));
  }, []);

  // Update floors array
  const updateFloors = useCallback((floors: WizardFloor[]) => {
    setState(prev => ({
      ...prev,
      floors,
      errors: {},
    }));
  }, []);

  // Update specific floor
  const updateFloor = useCallback((index: number, data: Partial<WizardFloor>) => {
    setState(prev => ({
      ...prev,
      floors: prev.floors.map((floor, i) => 
        i === index ? { ...floor, ...data } : floor
      ),
      errors: {},
    }));
  }, []);

  // Add new floor
  const addFloor = useCallback(() => {
    setState(prev => {
      const newFloorNumber = Math.max(...prev.floors.map(f => f.floor_number)) + 1;
      const newFloor: WizardFloor = {
        ...initialFloor,
        floor_number: newFloorNumber,
        name_ar: `الطابق ${newFloorNumber}`,
      };
      return {
        ...prev,
        floors: [...prev.floors, newFloor],
        errors: {},
      };
    });
  }, []);

  // Remove floor
  const removeFloor = useCallback((index: number) => {
    setState(prev => ({
      ...prev,
      floors: prev.floors.filter((_, i) => i !== index),
      errors: {},
    }));
  }, []);

  // Add unit to floor
  const addUnit = useCallback((floorIndex: number, unit: WizardUnit) => {
    setState(prev => ({
      ...prev,
      floors: prev.floors.map((floor, i) => 
        i === floorIndex 
          ? { ...floor, units: [...floor.units, unit] }
          : floor
      ),
      errors: {},
    }));
  }, []);

  // Remove unit from floor
  const removeUnit = useCallback((floorIndex: number, unitIndex: number) => {
    setState(prev => ({
      ...prev,
      floors: prev.floors.map((floor, i) => 
        i === floorIndex 
          ? { ...floor, units: floor.units.filter((_, j) => j !== unitIndex) }
          : floor
      ),
      errors: {},
    }));
  }, []);

  // Update specific unit
  const updateUnit = useCallback((floorIndex: number, unitIndex: number, data: Partial<WizardUnit>) => {
    setState(prev => ({
      ...prev,
      floors: prev.floors.map((floor, i) => 
        i === floorIndex 
          ? {
              ...floor,
              units: floor.units.map((unit, j) => 
                j === unitIndex ? { ...unit, ...data } : unit
              )
            }
          : floor
      ),
      errors: {},
    }));
  }, []);

  // Generate unit numbers based on pattern
  const generateUnitNumbers = useCallback((
    floorNumber: number,
    unitCount: number,
    pattern: UnitNumberingPattern
  ): string[] => {
    const numbers: string[] = [];
    
    switch (pattern.type) {
      case 'floor-unit':
        for (let i = 1; i <= unitCount; i++) {
          numbers.push(`${floorNumber}${i.toString().padStart(2, '0')}`);
        }
        break;
        
      case 'sequential':
        const start = pattern.startNumber || 1;
        for (let i = 0; i < unitCount; i++) {
          numbers.push((start + i).toString());
        }
        break;
        
      case 'custom':
        if (pattern.template) {
          for (let i = 1; i <= unitCount; i++) {
            const number = pattern.template
              .replace('{floor}', floorNumber.toString())
              .replace('{unit}', i.toString())
              .replace('{unit:2}', i.toString().padStart(2, '0'));
            numbers.push(number);
          }
        }
        break;
    }
    
    return numbers;
  }, []);

  // Apply template to floors
  const applyTemplateToFloors = useCallback((template: FloorTemplate, floorIndices: number[]) => {
    setState(prev => ({
      ...prev,
      floors: prev.floors.map((floor, index) => {
        if (floorIndices.includes(index)) {
          const unitNumbers = generateUnitNumbers(
            floor.floor_number,
            template.unitCount,
            { type: 'floor-unit' }
          );
          
          const units: WizardUnit[] = unitNumbers.map((unitNumber, i) => ({
            unit_number: unitNumber,
            unit_type: template.unitType,
            unit_type_ar: template.unitTypeAr,
            area_sqm: template.defaultArea,
            bedrooms: template.defaultBedrooms,
            bathrooms: template.defaultBathrooms,
            position_x: (i % 4) * 120 + 50, // Auto-position units
            position_y: Math.floor(i / 4) * 100 + 50,
            width: 100,
            height: 80,
          }));
          
          return {
            ...floor,
            name_ar: template.name_ar,
            total_units: template.unitCount,
            units,
          };
        }
        return floor;
      }),
      errors: {},
    }));
  }, [generateUnitNumbers]);

  // Apply bulk action
  const applyBulkAction = useCallback((action: BulkAction) => {
    switch (action.type) {
      case 'apply-template':
        if (action.template && action.targetFloorIndices) {
          applyTemplateToFloors(action.template, action.targetFloorIndices);
        }
        break;
        
      case 'copy-floor':
        if (action.sourceFloorIndex !== undefined && action.targetFloorIndices) {
          const sourceFloor = state.floors[action.sourceFloorIndex];
          action.targetFloorIndices.forEach(targetIndex => {
            updateFloor(targetIndex, {
              ...sourceFloor,
              floor_number: state.floors[targetIndex].floor_number, // Keep original floor number
            });
          });
        }
        break;
        
      case 'clear-floor':
        if (action.targetFloorIndices) {
          action.targetFloorIndices.forEach(index => {
            updateFloor(index, { units: [] });
          });
        }
        break;
        
      case 'duplicate-floor':
        if (action.sourceFloorIndex !== undefined) {
          const sourceFloor = state.floors[action.sourceFloorIndex];
          const newFloorNumber = Math.max(...state.floors.map(f => f.floor_number)) + 1;
          const newFloor: WizardFloor = {
            ...sourceFloor,
            floor_number: newFloorNumber,
            name_ar: `${sourceFloor.name_ar} نسخة`,
            units: sourceFloor.units.map(unit => ({
              ...unit,
              unit_number: unit.unit_number.replace(
                sourceFloor.floor_number.toString(),
                newFloorNumber.toString()
              ),
            })),
          };
          setState(prev => ({
            ...prev,
            floors: [...prev.floors, newFloor],
          }));
        }
        break;
    }
  }, [state.floors, updateFloor, applyTemplateToFloors]);

  // Validate step
  const validateStep = useCallback((step: number): WizardValidation => {
    const errors: Record<string, string> = {};
    const warnings: Record<string, string> = {};
    
    switch (step) {
      case 1: // Building info
        if (!state.building.name_ar.trim()) {
          errors.building_name_ar = 'اسم المبنى مطلوب';
        }
        if (state.building.total_floors < 1) {
          errors.total_floors = 'عدد الطوابق يجب أن يكون على الأقل 1';
        }
        if (!state.building.total_area_sqm || state.building.total_area_sqm <= 0) {
          errors.total_area_sqm = 'المساحة الإجمالية مطلوبة ويجب أن تكون أكبر من صفر';
        }
        if (state.collectors.length < 1) {
          errors.collectors = 'يجب تعيين محصل واحد على الأقل';
        }
        break;
        
      case 2: // Employees step — optional, no required validation
        break;

      case 3: // Floor configuration
        if (state.floors.length === 0) {
          errors.floors = 'At least one floor is required';
        }
        
        // Check for duplicate floor numbers
        const floorNumbers = state.floors.map(f => f.floor_number);
        const duplicateFloors = floorNumbers.filter((num, index) => 
          floorNumbers.indexOf(num) !== index
        );
        if (duplicateFloors.length > 0) {
          errors.floor_numbers = 'Duplicate floor numbers found';
        }
        
        // Check for sequential floor numbers
        const sortedFloors = [...floorNumbers].sort((a, b) => a - b);
        for (let i = 1; i < sortedFloors.length; i++) {
          if (sortedFloors[i] - sortedFloors[i-1] > 1) {
            warnings.floor_sequence = 'Floor numbers are not sequential';
            break;
          }
        }
        break;
        
      case 4: // Unit configuration
        let totalUnits = 0;
        state.floors.forEach((floor, floorIndex) => {
          if (floor.units.length === 0) {
            errors[`floor_${floorIndex}_units`] = `Floor ${floor.floor_number} has no units`;
          }
          
          // Check for duplicate unit numbers within floor
          const unitNumbers = floor.units.map(u => u.unit_number);
          const duplicateUnits = unitNumbers.filter((num, index) => 
            unitNumbers.indexOf(num) !== index
          );
          if (duplicateUnits.length > 0) {
            errors[`floor_${floorIndex}_duplicate_units`] = 
              `Floor ${floor.floor_number} has duplicate unit numbers`;
          }
          
          totalUnits += floor.units.length;
        });
        
        if (totalUnits === 0) {
          errors.total_units = 'At least one unit is required';
        }
        break;
        
      case 5: // Review
        // Final validation - check all previous steps
        const step1Validation = validateStep(1);
        const step3Validation = validateStep(3);
        const step4Validation = validateStep(4);
        
        Object.assign(errors, step1Validation.errors, step3Validation.errors, step4Validation.errors);
        Object.assign(warnings, step1Validation.warnings, step3Validation.warnings, step4Validation.warnings);
        break;
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
      warnings,
    };
  }, [state]);

  // Set errors
  const setErrors = useCallback((errors: Record<string, string>) => {
    setState(prev => ({ ...prev, errors }));
  }, []);

  // Navigation functions
  const nextStep = useCallback(() => {
    const validation = validateStep(state.currentStep);
    if (validation.isValid) {
      setState(prev => ({ ...prev, currentStep: Math.min(prev.currentStep + 1, 5) }));
    } else {
      setErrors(validation.errors);
    }
  }, [state.currentStep, validateStep, setErrors]);

  const prevStep = useCallback(() => {
    setState(prev => ({ ...prev, currentStep: Math.max(prev.currentStep - 1, 1) }));
  }, []);

  const goToStep = useCallback((step: number) => {
    setState(prev => ({ ...prev, currentStep: Math.max(1, Math.min(4, step)) }));
  }, []);

  // Submit building
  const submitBuilding = useCallback(async () => {
    const validation = validateStep(5);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      const floorsData = state.floors.map(floor => ({
        floor_number: floor.floor_number,
        name_ar: floor.name_ar !== undefined && floor.name_ar !== null ? floor.name_ar : undefined,
        total_units: floor.units.length,
        units: floor.units.map(unit => ({
          unit_number: unit.unit_number,
          unit_type: unit.unit_type,
          unit_type_ar: unit.unit_type_ar,
          area_sqm: unit.area_sqm || undefined,
          bedrooms: unit.bedrooms || undefined,
          bathrooms: unit.bathrooms || undefined,
          description: unit.description || undefined,
          description_ar: unit.description_ar || undefined,
          position_x: unit.position_x || undefined,
          position_y: unit.position_y || undefined,
          width: unit.width || undefined,
          height: unit.height || undefined,
        })),
      }));

      const createdBuilding = await createBuildingMutation.mutateAsync({
        building: {
          name_ar: state.building.name_ar,
          address_ar: state.building.address_ar,
          total_floors: state.building.total_floors,
          total_area_sqm: state.building.total_area_sqm || undefined,
          description_ar: state.building.description_ar,
          building_number: state.building.building_number || undefined,
          mahalla: state.building.mahalla || undefined,
          zuqaq: state.building.zuqaq || undefined,
          street: state.building.street || undefined,
          qit3a: state.building.qit3a || undefined,
        },
        floors: floorsData,
      });

      // Create and link each wizard owner sequentially
      if (state.owners.length > 0 && createdBuilding?.id) {
        for (const wizardOwner of state.owners) {
          try {
            const created = await ownerApi.create({
              name: wizardOwner.name,
              phone: wizardOwner.phone,
              username: wizardOwner.username,
              password: wizardOwner.password,
              national_id: wizardOwner.national_id || undefined,
              documents: wizardOwner.documents.length > 0 ? wizardOwner.documents : undefined,
            });
            await ownerApi.linkToBuilding(
              created.id,
              createdBuilding.id,
              wizardOwner.area_sqm,
              wizardOwner.is_visible,
            );
          } catch (ownerErr) {
            console.error('Failed to create/link owner:', ownerErr);
          }
        }
        queryClient.invalidateQueries({ queryKey: ['owners'] });
      }

      // Create collectors and assign to building
      if (state.collectors.length > 0 && createdBuilding?.id) {
        for (const wizardCollector of state.collectors) {
          try {
            if (wizardCollector.type === 'new') {
              const created = await collectorApi.create({
                name: wizardCollector.name,
                phone: wizardCollector.phone,
                username: wizardCollector.username,
                password: wizardCollector.password,
                national_id: wizardCollector.national_id,
                documents: wizardCollector.documents.length > 0 ? wizardCollector.documents : undefined,
              });
              await collectorApi.assignBuildings(created.id, [createdBuilding.id]);
              if (wizardCollector.monthly_salary && wizardCollector.monthly_salary > 0) {
                await collectorSalaryApi.setCollectorBuildingSalary(created.id, createdBuilding.id, wizardCollector.monthly_salary);
              }
            } else {
              const currentCollector = await collectorApi.getById(wizardCollector.collector_id);
              const currentBuildingIds = currentCollector?.buildings?.map((b) => b.id) || [];
              const newIds = [...new Set([...currentBuildingIds, createdBuilding.id])];
              await collectorApi.assignBuildings(wizardCollector.collector_id, newIds);
              if (wizardCollector.monthly_salary && wizardCollector.monthly_salary > 0) {
                await collectorSalaryApi.setCollectorBuildingSalary(wizardCollector.collector_id, createdBuilding.id, wizardCollector.monthly_salary);
              }
            }
          } catch (collectorErr) {
            console.error('Failed to create/assign collector:', collectorErr);
          }
        }
        queryClient.invalidateQueries({ queryKey: ['collectors'] });
      }

      // Create employees and assign to building
      if (state.employees.length > 0 && createdBuilding?.id) {
        for (const wizardEmployee of state.employees) {
          try {
            const created = await employeeApi.create({
              name: wizardEmployee.name,
              name_ar: wizardEmployee.name_ar,
              national_id: wizardEmployee.national_id,
              phone: wizardEmployee.phone,
              documents: wizardEmployee.documents.length > 0 ? wizardEmployee.documents : undefined,
              role: wizardEmployee.role,
              role_ar: wizardEmployee.role_ar,
            });
            await employeeApi.assignToBuilding(created.id, {
              building_id: createdBuilding.id,
              monthly_salary: wizardEmployee.monthly_salary,
            });
          } catch (employeeErr) {
            console.error('Failed to create/assign employee:', employeeErr);
          }
        }
        queryClient.invalidateQueries({ queryKey: ['employees'] });
      }

      // Reset wizard state
      setState({
        currentStep: 1,
        building: initialBuilding,
        floors: [initialFloor],
        owners: [],
        collectors: [],
        employees: [],
        errors: {},
        isLoading: false,
      });
      
    } catch (error) {
      console.error('Failed to create building:', error);
      setErrors({ submit: 'Failed to create building. Please try again.' });
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, [state, validateStep, setErrors, createBuildingMutation]);

  // Auto-generate floors when total_floors changes
  useEffect(() => {
    if (state.building.total_floors !== state.floors.length) {
      const newFloors: WizardFloor[] = [];
      for (let i = 1; i <= state.building.total_floors; i++) {
        const existingFloor = state.floors.find(f => f.floor_number === i);
        if (existingFloor) {
          newFloors.push(existingFloor);
        } else {
          newFloors.push({
            ...initialFloor,
            floor_number: i,
            name_ar: `الطابق ${i}`,
          });
        }
      }
      setState(prev => ({ ...prev, floors: newFloors }));
    }
  }, [state.building.total_floors, state.floors]);

  return {
    state,
    updateBuilding,
    updateFloors,
    updateFloor,
    addFloor,
    removeFloor,
    addUnit,
    removeUnit,
    updateUnit,
    applyBulkAction,
    validateStep,
    setErrors,
    nextStep,
    prevStep,
    goToStep,
    submitBuilding,
    generateUnitNumbers,
    addWizardOwner,
    removeWizardOwner,
    toggleOwnerVisibility,
    addWizardCollector,
    removeWizardCollector,
    addWizardEmployee,
    removeWizardEmployee,
    isLoading: state.isLoading || createBuildingMutation.isPending,
    error: createBuildingMutation.error,
  };
};
