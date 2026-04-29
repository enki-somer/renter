import type { UnitInsuranceWithDetails } from '@/types';

/** Gross insurance deposited in `year` (YTD), optional building filter — mirrors Flutter `_yearDepositedInsuranceIqd`. */
export function yearDepositedInsuranceIqd(
  year: number,
  buildingId: string | null | undefined,
  deposits: UnitInsuranceWithDetails[] | undefined | null,
): number {
  if (!deposits?.length) return 0;

  let gross = 0;
  for (const d of deposits) {
    if (buildingId != null) {
      const bid = d.building?.id ?? d.building_id;
      if (String(bid) !== buildingId) continue;
    }
    let raw = d.deposit_date?.toString();
    if (!raw?.length && d.deposit_receipt?.issued_date) {
      raw = String(d.deposit_receipt.issued_date);
    }
    if (!raw?.length) continue;
    let dt: Date;
    try {
      dt = new Date(raw);
      if (Number.isNaN(dt.getTime())) continue;
    } catch {
      continue;
    }
    if (dt.getFullYear() !== year) continue;
    const a = d.insurance_amount;
    if (typeof a === 'number' && Number.isFinite(a)) gross += a;
  }
  return gross;
}
