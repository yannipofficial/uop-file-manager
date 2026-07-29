import { ref, watch, type Ref } from 'vue';
import { useToast } from 'primevue/usetoast';
import type { SearchMaxDepth, SearchResult } from 'shared/types/search';

function parentDirectory(filePath: string): string {
  const normalized = filePath.replace(/\\/g, '/');
  const idx = normalized.lastIndexOf('/');
  if (idx <= 0) return normalized.startsWith('/') ? '/' : normalized;
  return normalized.slice(0, idx) || '/';
}

export function useFileSearch(
  currentPath: Ref<string>,
  navigateTo: (path: string) => Promise<void>,
  selectedPaths: Ref<Set<string>>,
  anchorPath: Ref<string | null>,
) {
  const toast = useToast();

  const showSearchDialog = ref(false);
  const searchQuery = ref('');
  const searchMaxDepth = ref<SearchMaxDepth>(1);
  const searchResults = ref<SearchResult[]>([]);
  const searchSearching = ref(false);
  const searchError = ref<string | null>(null);
  const searchUsedFd = ref<boolean | null>(null);
  const searchTruncated = ref(false);
  let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

  watch(showSearchDialog, (visible) => {
    if (!visible) {
      searchQuery.value = '';
      searchResults.value = [];
      searchError.value = null;
      searchUsedFd.value = null;
      searchTruncated.value = false;
      searchSearching.value = false;
      if (searchDebounceTimer) {
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = null;
      }
    }
  });

  watch(searchQuery, (query) => {
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);

    if (!showSearchDialog.value) return;

    if (!query.trim()) {
      searchResults.value = [];
      searchError.value = null;
      searchUsedFd.value = null;
      searchTruncated.value = false;
      searchSearching.value = false;
      return;
    }

    searchDebounceTimer = setTimeout(() => {
      void runSearch(query);
    }, 250);
  });

  watch(searchMaxDepth, () => {
    if (!showSearchDialog.value || !searchQuery.value.trim()) return;
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
      void runSearch(searchQuery.value);
    }, 150);
  });

  async function runSearch(query: string): Promise<void> {
    if (!currentPath.value || !query.trim()) return;

    searchSearching.value = true;
    searchError.value = null;

    const result = await window.api.searchFiles(query, currentPath.value, searchMaxDepth.value);
    searchSearching.value = false;

    if (!result.success || !result.data) {
      searchResults.value = [];
      searchError.value = result.error?.message ?? 'Search failed.';
      searchUsedFd.value = null;
      searchTruncated.value = false;
      return;
    }

    searchResults.value = result.data.results;
    searchUsedFd.value = result.data.usedFd;
    searchTruncated.value = result.data.truncated;
  }

  function openSearchDialog(): void {
    searchQuery.value = '';
    searchResults.value = [];
    searchError.value = null;
    searchUsedFd.value = null;
    searchTruncated.value = false;
    showSearchDialog.value = true;
  }

  function closeSearchDialog(): void {
    showSearchDialog.value = false;
    searchQuery.value = '';
    searchResults.value = [];
    searchError.value = null;
    searchUsedFd.value = null;
    searchTruncated.value = false;
  }

  async function openSearchResult(result: SearchResult | null): Promise<void> {
    if (!result) return;

    closeSearchDialog();

    if (result.isDirectory) {
      await navigateTo(result.path);
      return;
    }

    const openResult = await window.api.openItem(result.path);
    if (!openResult.success) {
      toast.add({
        severity: 'error',
        summary: 'Open Failed',
        detail: openResult.error?.message,
        life: 4000,
      });
    }
  }

  async function activateSearchResult(result: SearchResult | null): Promise<void> {
    if (!result) return;

    if (result.isDirectory) {
      closeSearchDialog();
      await navigateTo(result.path);
      return;
    }

    const parentPath = parentDirectory(result.path);
    closeSearchDialog();
    await navigateTo(parentPath);
    selectedPaths.value = new Set([result.path]);
    anchorPath.value = result.path;
  }

  return {
    showSearchDialog,
    searchQuery,
    searchMaxDepth,
    searchResults,
    searchSearching,
    searchError,
    searchUsedFd,
    searchTruncated,
    openSearchDialog,
    closeSearchDialog,
    openSearchResult,
    activateSearchResult,
  };
}
