/** UI-only labels for complaints (no backend title field). */

export function formatComplaintUiTitle(displayIndex: number): string {
  const width = Math.max(3, String(displayIndex).length);
  return `شكوى - ${String(displayIndex).padStart(width, '0')}`;
}

export function getComplaintUiTitleForId(
  sortedNewestFirst: readonly { id: string }[],
  id: string,
): string | undefined {
  const n = sortedNewestFirst.length;
  const i = sortedNewestFirst.findIndex(c => c.id === id);
  if (i < 0) return undefined;
  return formatComplaintUiTitle(n - i);
}
