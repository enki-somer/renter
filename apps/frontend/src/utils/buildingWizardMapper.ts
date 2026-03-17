import type { BuildingWithFloors } from '../types';
import type { WizardState, WizardBuilding, WizardFloor, WizardUnit } from '../types/wizard';

export function mapBuildingWithFloorsToWizardState(
  buildingId: string,
  building: BuildingWithFloors
): Partial<WizardState> {
  const floors: WizardFloor[] = (building.floors || []).map((floor) => ({
    id: floor.id,
    floor_number: floor.floor_number,
    name_ar: floor.name_ar ?? '',
    total_units: floor.units?.length ?? floor.total_units ?? 0,
    units: (floor.units || []).map((unit) => ({
      id: unit.id,
      unit_number: unit.unit_number,
      unit_type: unit.unit_type,
      unit_type_ar: unit.unit_type_ar ?? 'شقة',
      area_sqm: unit.area_sqm,
      bedrooms: unit.bedrooms,
      bathrooms: unit.bathrooms,
      description: unit.description,
      description_ar: unit.description_ar,
      position_x: unit.position_x,
      position_y: unit.position_y,
      width: unit.width,
      height: unit.height,
    })) as WizardUnit[],
  }));

  const wizardBuilding: WizardBuilding = {
    name_ar: building.name_ar ?? '',
    address_ar: building.address_ar ?? '',
    total_floors: building.total_floors ?? (floors.length || 1),
    total_area_sqm: building.total_area_sqm,
    description_ar: building.description_ar ?? '',
    building_number: building.building_number,
    mahalla: building.mahalla,
    zuqaq: building.zuqaq,
    street: building.street,
    qit3a: building.qit3a,
  };

  return {
    buildingId,
    building: wizardBuilding,
    floors: floors.length > 0 ? floors : [{ floor_number: 1, name_ar: '', total_units: 0, units: [] }],
    owners: [],
    collectors: [],
    employees: [],
  };
}
