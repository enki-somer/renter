/** Arabic month names (index 0 = January) — mirrors Flutter `premium_overview_tab.dart` */
export const ARABIC_MONTH_NAMES = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
] as const;

export function monthNameAr(m: number): string {
  return ARABIC_MONTH_NAMES[m - 1] ?? '';
}
