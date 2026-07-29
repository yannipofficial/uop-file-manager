import type { FileEntry } from 'shared/types/file';

export type SortKey = 'name' | 'size' | 'modifiedAt';
export type SortDir = 1 | -1;

export function sortEntries(
  entries: FileEntry[],
  sortKey: SortKey,
  sortDir: SortDir,
): FileEntry[] {
  return [...entries].sort((a, b) => {
    if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1;
    const av = a[sortKey];
    const bv = b[sortKey];
    if (typeof av === 'string' && typeof bv === 'string') {
      return sortDir * av.localeCompare(bv, undefined, { sensitivity: 'base' });
    }
    return sortDir * ((av as number) - (bv as number));
  });
}

export function sortIcon(sortKey: SortKey, sortDir: SortDir, key: string): string {
  if (sortKey !== key) return 'pi pi-sort-alt';
  return sortDir === 1 ? 'pi pi-sort-amount-up' : 'pi pi-sort-amount-down';
}

export function nextSortState(
  currentKey: SortKey,
  currentDir: SortDir,
  key: SortKey,
): { sortKey: SortKey; sortDir: SortDir } {
  if (currentKey === key) {
    return { sortKey: key, sortDir: currentDir === 1 ? -1 : 1 };
  }
  return { sortKey: key, sortDir: 1 };
}
