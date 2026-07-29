import { ref, computed, type Ref } from 'vue';
import type { FileEntry } from 'shared/types/file';

export function useFileSelection(
  entries: Ref<FileEntry[]>,
  sortedEntries: Ref<FileEntry[]>,
) {
  const selectedPaths = ref<Set<string>>(new Set());
  const anchorPath = ref<string | null>(null);

  const firstSelected = computed((): FileEntry | undefined =>
    entries.value.find((e) => selectedPaths.value.has(e.path)),
  );

  const allSelected = computed(
    () => entries.value.length > 0 && selectedPaths.value.size === entries.value.length,
  );

  const someSelected = computed(
    () => selectedPaths.value.size > 0 && !allSelected.value,
  );

  const selectedEntries = computed(() =>
    entries.value.filter((e) => selectedPaths.value.has(e.path)),
  );

  function clearSelection(): void {
    selectedPaths.value = new Set();
    anchorPath.value = null;
  }

  function selectOne(entry: FileEntry): void {
    selectedPaths.value = new Set([entry.path]);
    anchorPath.value = entry.path;
  }

  function toggleSelect(entry: FileEntry): void {
    const next = new Set(selectedPaths.value);
    if (next.has(entry.path)) {
      next.delete(entry.path);
    } else {
      next.add(entry.path);
      anchorPath.value = entry.path;
    }
    selectedPaths.value = next;
  }

  function rangeSelect(entry: FileEntry): void {
    const all = sortedEntries.value;
    const anchor = anchorPath.value ?? all[0]?.path;
    const aIdx = all.findIndex((e) => e.path === anchor);
    const bIdx = all.findIndex((e) => e.path === entry.path);
    const [lo, hi] = aIdx <= bIdx ? [aIdx, bIdx] : [bIdx, aIdx];
    selectedPaths.value = new Set(all.slice(lo, hi + 1).map((e) => e.path));
  }

  function toggleSelectAll(): void {
    if (allSelected.value) {
      clearSelection();
    } else {
      selectedPaths.value = new Set(entries.value.map((e) => e.path));
      anchorPath.value = null;
    }
  }

  return {
    selectedPaths,
    anchorPath,
    firstSelected,
    allSelected,
    someSelected,
    selectedEntries,
    clearSelection,
    selectOne,
    toggleSelect,
    rangeSelect,
    toggleSelectAll,
  };
}
