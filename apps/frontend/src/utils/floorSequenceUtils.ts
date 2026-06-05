import type { WizardFloor } from '../types/wizard';

export const BASEMENT_FLOOR_NUMBER = -1;
export const GROUND_FLOOR_NUMBER = 0;

export type SpecialFloorType = 'basement' | 'ground';
export type FloorType = SpecialFloorType | 'upper';

export interface FloorLike {
  floor_number: number;
  name_ar?: string;
  total_units?: number;
  units?: unknown[];
}

const UPPER_ORDINALS: Record<number, string> = {
  1: 'الأول',
  2: 'الثاني',
  3: 'الثالث',
  4: 'الرابع',
  5: 'الخامس',
  6: 'السادس',
  7: 'السابع',
  8: 'الثامن',
  9: 'التاسع',
  10: 'العاشر',
};

export function getFloorType(floorNumber: number): FloorType {
  if (floorNumber === BASEMENT_FLOOR_NUMBER) return 'basement';
  if (floorNumber === GROUND_FLOOR_NUMBER) return 'ground';
  return 'upper';
}

export function sortFloors<T extends FloorLike>(floors: T[]): T[] {
  return [...floors].sort((a, b) => a.floor_number - b.floor_number);
}

export function getDefaultFloorNameAr(floorNumber: number): string {
  if (floorNumber === BASEMENT_FLOOR_NUMBER) return 'القبو';
  if (floorNumber === GROUND_FLOOR_NUMBER) return 'الطابق الأرضي';
  const ordinal = UPPER_ORDINALS[floorNumber];
  return ordinal ? `الطابق ${ordinal}` : `الطابق ${floorNumber}`;
}

export function getFloorBadgeLabel(floorNumber: number): string {
  if (floorNumber === BASEMENT_FLOOR_NUMBER) return 'قبو';
  if (floorNumber === GROUND_FLOOR_NUMBER) return 'أرضي';
  return floorNumber.toString();
}

export function getFloorLabel(floorNumber: number, nameAr?: string): string {
  if (nameAr?.trim()) return nameAr.trim();
  return getDefaultFloorNameAr(floorNumber);
}

export function hasBasement(floors: FloorLike[]): boolean {
  return floors.some((f) => f.floor_number === BASEMENT_FLOOR_NUMBER);
}

export function hasGround(floors: FloorLike[]): boolean {
  return floors.some((f) => f.floor_number === GROUND_FLOOR_NUMBER);
}

export function getUpperFloorNumbers(floors: FloorLike[]): number[] {
  return floors
    .map((f) => f.floor_number)
    .filter((n) => n > 0)
    .sort((a, b) => a - b);
}

export function getNextUpperFloorNumber(floors: FloorLike[]): number {
  const upper = getUpperFloorNumbers(floors);
  if (upper.length === 0) return 1;
  return Math.max(...upper) + 1;
}

export function getUnitNumberPrefix(floorNumber: number): string {
  if (floorNumber === BASEMENT_FLOOR_NUMBER) return 'B';
  return floorNumber.toString();
}

export function formatUnitNumber(floorNumber: number, unitIndex: number): string {
  const prefix = getUnitNumberPrefix(floorNumber);
  return `${prefix}${unitIndex.toString().padStart(2, '0')}`;
}

function parseUnitNumberParts(
  unitNumber: string
): { prefix: string; suffix: number; padLen: number } | null {
  const match = unitNumber.trim().toUpperCase().match(/^([^0-9]*)(\d+)$/);
  if (!match) return null;
  return {
    prefix: match[1],
    suffix: parseInt(match[2], 10),
    padLen: match[2].length,
  };
}

/** Next unit number for a floor: B01,B03,B04 -> B05; empty floor -> B01 */
export function getNextUnitNumber(
  floorNumber: number,
  existingUnits: Array<{ unit_number: string }>
): string {
  const defaultPrefix = getUnitNumberPrefix(floorNumber);
  const parsed = existingUnits
    .map((u) => parseUnitNumberParts(u.unit_number))
    .filter((p): p is NonNullable<typeof p> => p !== null);

  let prefix = defaultPrefix;
  let padLen = 2;
  let nextSuffix = 1;

  if (parsed.length > 0) {
    const byPrefix = new Map<string, typeof parsed>();
    for (const p of parsed) {
      const list = byPrefix.get(p.prefix) ?? [];
      list.push(p);
      byPrefix.set(p.prefix, list);
    }

    const group =
      byPrefix.get(defaultPrefix) ??
      [...byPrefix.values()].sort(
        (a, b) => Math.max(...b.map((x) => x.suffix)) - Math.max(...a.map((x) => x.suffix))
      )[0];

    prefix = group[0].prefix;
    padLen = Math.max(...group.map((p) => p.padLen), 2);
    nextSuffix = Math.max(...group.map((p) => p.suffix)) + 1;
  }

  const existingSet = new Set(
    existingUnits.map((u) => u.unit_number.trim().toUpperCase())
  );

  let candidate = `${prefix}${nextSuffix.toString().padStart(padLen, '0')}`;
  while (existingSet.has(candidate.toUpperCase())) {
    nextSuffix++;
    candidate = `${prefix}${nextSuffix.toString().padStart(padLen, '0')}`;
  }

  return candidate;
}

export function createEmptyFloor(floorNumber: number): WizardFloor {
  return {
    floor_number: floorNumber,
    name_ar: getDefaultFloorNameAr(floorNumber),
    total_units: 1,
    units: [],
  };
}

export function toggleSpecialFloor<T extends FloorLike>(
  floors: T[],
  type: SpecialFloorType,
  enabled: boolean,
  createFloor: (floorNumber: number) => T = createEmptyFloor as (n: number) => T
): T[] {
  const floorNumber = type === 'basement' ? BASEMENT_FLOOR_NUMBER : GROUND_FLOOR_NUMBER;

  if (enabled) {
    if (floors.some((f) => f.floor_number === floorNumber)) return floors;
    return sortFloors([...floors, createFloor(floorNumber)]);
  }

  return floors.filter((f) => f.floor_number !== floorNumber);
}

export function addUpperFloor<T extends FloorLike>(
  floors: T[],
  createFloor: (floorNumber: number) => T = createEmptyFloor as (n: number) => T
): T[] {
  const nextNumber = getNextUpperFloorNumber(floors);
  return sortFloors([...floors, createFloor(nextNumber)]);
}

export function removeFloorAt<T extends FloorLike>(floors: T[], index: number): T[] {
  return floors.filter((_, i) => i !== index);
}

export function syncFloorsToTotalCount<T extends FloorLike>(
  floors: T[],
  totalFloors: number,
  createFloor: (floorNumber: number) => T = createEmptyFloor as (n: number) => T
): T[] {
  const target = Math.max(1, totalFloors);
  let result = [...floors];

  const basement = result.find((f) => f.floor_number === BASEMENT_FLOOR_NUMBER);
  const ground = result.find((f) => f.floor_number === GROUND_FLOOR_NUMBER);
  const upper = sortFloors(result.filter((f) => f.floor_number > 0));

  const specialCount = (basement ? 1 : 0) + (ground ? 1 : 0);
  const targetUpperCount = Math.max(1, target - specialCount);

  let nextUpper = [...upper];
  while (nextUpper.length < targetUpperCount) {
    const existingNumbers = new Set(nextUpper.map((f) => f.floor_number));
    let n = 1;
    while (existingNumbers.has(n)) n++;
    nextUpper.push(createFloor(n));
    nextUpper = sortFloors(nextUpper);
  }

  while (nextUpper.length > targetUpperCount) {
    nextUpper.pop();
  }

  result = [];
  if (basement) result.push(basement);
  if (ground) result.push(ground);
  result.push(...nextUpper);

  return sortFloors(result);
}

export function validateFloorSequence(floors: FloorLike[]): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const numbers = floors.map((f) => f.floor_number);

  const basementCount = numbers.filter((n) => n === BASEMENT_FLOOR_NUMBER).length;
  const groundCount = numbers.filter((n) => n === GROUND_FLOOR_NUMBER).length;

  if (basementCount > 1) errors.push('يمكن إضافة قبو واحد فقط');
  if (groundCount > 1) errors.push('يمكن إضافة طابق أرضي واحد فقط');

  const duplicates = numbers.filter((n, i) => numbers.indexOf(n) !== i);
  if (duplicates.length > 0) errors.push('أرقام الطوابق مكررة');

  const upper = getUpperFloorNumbers(floors);
  if (upper.length === 0) {
    errors.push('يجب وجود طابق علوي واحد على الأقل');
  } else {
    for (let i = 0; i < upper.length; i++) {
      if (upper[i] !== i + 1) {
        errors.push('الطوابق العلوية يجب أن تكون متسلسلة من 1');
        break;
      }
    }
  }

  return { isValid: errors.length === 0, errors };
}

export function getFloorNumberForType(
  type: FloorType,
  existingFloors: FloorLike[]
): number | null {
  if (type === 'basement') {
    return hasBasement(existingFloors) ? null : BASEMENT_FLOOR_NUMBER;
  }
  if (type === 'ground') {
    return hasGround(existingFloors) ? null : GROUND_FLOOR_NUMBER;
  }
  return getNextUpperFloorNumber(existingFloors);
}

export function getSortedFloorIndices(floors: FloorLike[]): number[] {
  return floors
    .map((floor, index) => ({ floor, index }))
    .sort((a, b) => a.floor.floor_number - b.floor.floor_number)
    .map(({ index }) => index);
}

export function getUnitSortKey(unit: {
  unit_number: string;
  unit_display_name?: string | null;
}): string {
  return unit.unit_number?.trim() || unit.unit_display_name?.trim() || '';
}

/** Natural alphanumeric compare: B01 < B03 < B04 < B06, 101 < 102 */
export function compareUnitNumbers(a: string, b: string): number {
  const tokenize = (value: string) =>
    value.trim().toUpperCase().split(/(\d+)/).filter((part) => part.length > 0);

  const partsA = tokenize(a);
  const partsB = tokenize(b);
  const maxLen = Math.max(partsA.length, partsB.length);

  for (let i = 0; i < maxLen; i++) {
    const partA = partsA[i] ?? '';
    const partB = partsB[i] ?? '';
    const numA = /^\d+$/.test(partA);
    const numB = /^\d+$/.test(partB);

    if (numA && numB) {
      const diff = parseInt(partA, 10) - parseInt(partB, 10);
      if (diff !== 0) return diff;
    } else {
      const diff = partA.localeCompare(partB, 'ar', { numeric: true, sensitivity: 'base' });
      if (diff !== 0) return diff;
    }
  }

  return a.localeCompare(b, 'ar', { numeric: true, sensitivity: 'base' });
}

export function sortUnitsByNumber<
  T extends { unit_number: string; unit_display_name?: string | null },
>(units: T[]): T[] {
  return [...units].sort((a, b) =>
    compareUnitNumbers(getUnitSortKey(a), getUnitSortKey(b))
  );
}

export function sortUnitsByFloorAndNumber<
  T extends { unit_number: string; unit_display_name?: string | null; floor_id: string },
  F extends { id: string; floor_number: number },
>(units: T[], floors: F[]): T[] {
  const floorNumbers = new Map(floors.map((f) => [f.id, f.floor_number]));
  return [...units].sort((a, b) => {
    const floorDiff =
      (floorNumbers.get(a.floor_id) ?? Number.MAX_SAFE_INTEGER) -
      (floorNumbers.get(b.floor_id) ?? Number.MAX_SAFE_INTEGER);
    if (floorDiff !== 0) return floorDiff;
    return compareUnitNumbers(getUnitSortKey(a), getUnitSortKey(b));
  });
}
