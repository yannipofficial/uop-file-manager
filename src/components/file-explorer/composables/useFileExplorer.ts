import { ref, computed, onMounted, nextTick } from 'vue';
import { useToast } from 'primevue/usetoast';
import { useConfirm } from 'primevue/useconfirm';
import type { MenuItem } from 'primevue/menuitem';
import type { FileEntry } from 'shared/types/file';
import { buildBreadcrumbs } from '../utils/breadcrumbs';
import { sortEntries, nextSortState, type SortKey, type SortDir } from '../utils/fileSort';

import { useFileNavigation } from './useFileNavigation';
import { useFileSelection } from './useFileSelection';
import { useFileClipboard } from './useFileClipboard';
import { useFileOperations } from './useFileOperations';
import { useFileSearch } from './useFileSearch';
import { useCustomCommands } from './useCustomCommands';

export function useFileExplorer() {
  const toast = useToast();
  const confirm = useConfirm();

  const explorerRef = ref<HTMLElement | null>(null);
  const ctxMenuRef = ref();

  const viewMode = ref<'grid' | 'list'>('grid');
  const sortKey = ref<SortKey>('name');
  const sortDir = ref<SortDir>(1);

  
  const navigation = useFileNavigation(() => selection.clearSelection());

  
  const sortedEntries = computed(() =>
    sortEntries(navigation.entries.value, sortKey.value, sortDir.value),
  );

  
  const selection = useFileSelection(navigation.entries, sortedEntries);

  
  const clipboard = useFileClipboard(
    selection.selectedPaths,
    navigation.currentPath,
    navigation.refresh,
  );

  
  const operations = useFileOperations(
    navigation.currentPath,
    selection.selectedEntries,
    navigation.refresh,
    selection.clearSelection,
  );

  
  const search = useFileSearch(
    navigation.currentPath,
    navigation.navigateTo,
    selection.selectedPaths,
    selection.anchorPath,
  );

  
  const customCommands = useCustomCommands(
    selection.selectedPaths,
    navigation.currentPath,
  );

  const breadcrumbs = computed(() => buildBreadcrumbs(navigation.currentPath.value));

  const contextMenuItems = computed((): MenuItem[] => {
    const count = selection.selectedPaths.value.size;

    const clipboardItems: MenuItem[] = clipboard.clipboard.paths.length > 0
      ? [{ label: `Paste (${clipboard.clipboard.paths.length})`, icon: 'pi pi-clone', command: clipboard.paste }]
      : [];

    const commandItems: MenuItem[] = customCommands.customCommandMenuItems.value.length > 0
      ? [
          { separator: true },
          {
            label: 'Custom Commands',
            icon: 'pi pi-cog',
            items: customCommands.customCommandMenuItems.value,
          },
        ]
      : [];

    if (count === 0) {
      return [
        { label: 'New Folder', icon: 'pi pi-folder-plus', command: () => { operations.showNewFolderDialog.value = true; } },
        { label: 'Search', icon: 'pi pi-search', command: search.openSearchDialog },
        { label: 'Refresh', icon: 'pi pi-refresh', command: navigation.refresh },
        ...(clipboardItems.length ? [{ separator: true }, ...clipboardItems] : []),
        ...commandItems,
      ];
    }

    const multiItems: MenuItem[] = count > 1
      ? [
          { label: `Copy ${count} items`, icon: 'pi pi-copy', command: clipboard.copySelected },
          { label: `Cut ${count} items`, icon: 'pi pi-arrow-right-arrow-left', command: clipboard.cutSelected },
          { separator: true },
          { label: `Delete ${count} items`, icon: 'pi pi-trash', command: () => operations.confirmDeleteSelected() },
        ]
      : [
          { label: 'Open', icon: 'pi pi-folder-open', command: () => selection.firstSelected.value && onDoubleClick(selection.firstSelected.value) },
          { label: 'Reveal in Explorer', icon: 'pi pi-external-link', command: () => selection.firstSelected.value && revealEntry(selection.firstSelected.value) },
          { separator: true },
          { label: 'Copy', icon: 'pi pi-copy', command: clipboard.copySelected },
          { label: 'Cut', icon: 'pi pi-arrow-right-arrow-left', command: clipboard.cutSelected },
          ...(clipboardItems.length ? [{ separator: true }, ...clipboardItems] : []),
          { separator: true },
          { label: 'Rename', icon: 'pi pi-pencil', command: () => selection.firstSelected.value && operations.startRename(selection.firstSelected.value) },
          { label: 'Delete', icon: 'pi pi-trash', command: () => operations.confirmDeleteSelected() },
        ];

    return [...multiItems, ...commandItems];
  });

  onMounted(async () => {
    await customCommands.loadCustomCommands();

    const homeResult = await window.api.getHomeDirectory();
    await navigation.navigateTo(homeResult.success && homeResult.data ? homeResult.data : '/');
    nextTick(() => explorerRef.value?.focus());
  });

  async function onDoubleClick(entry: FileEntry): Promise<void> {
    if (entry.isDirectory) {
      await navigation.navigateTo(entry.path);
    } else {
      const result = await window.api.openItem(entry.path);
      if (!result.success) {
        toast.add({ severity: 'error', summary: 'Open Failed', detail: result.error?.message, life: 4000 });
      }
    }
  }

  async function revealEntry(entry: FileEntry): Promise<void> {
    const result = await window.api.revealItem(entry.path);
    if (!result.success) {
      toast.add({ severity: 'error', summary: 'Reveal Failed', detail: result.error?.message, life: 4000 });
    }
  }

  function onItemContextMenu(event: MouseEvent, entry: FileEntry): void {
    if (!selection.selectedPaths.value.has(entry.path)) selection.selectOne(entry);
    nextTick(() => ctxMenuRef.value?.show(event));
  }

  function openContextMenu(event: MouseEvent): void {
    nextTick(() => ctxMenuRef.value?.show(event));
  }

  function onKeyDown(event: KeyboardEvent): void {
    const ctrl = event.ctrlKey || event.metaKey;

    if (ctrl && event.key === 'f') { event.preventDefault(); search.openSearchDialog(); return; }
    if (ctrl && event.key === 'a') { event.preventDefault(); selection.toggleSelectAll(); return; }
    if (ctrl && event.key === 'c') { event.preventDefault(); clipboard.copySelected(); return; }
    if (ctrl && event.key === 'x') { event.preventDefault(); clipboard.cutSelected(); return; }
    if (ctrl && event.key === 'v') { event.preventDefault(); clipboard.paste(); return; }

    if (event.key === 'F5') { event.preventDefault(); navigation.refresh(); return; }
    if (event.key === 'Delete' && selection.selectedPaths.value.size > 0) { event.preventDefault(); operations.confirmDeleteSelected(); return; }
    if (event.key === 'Escape') {
      if (search.showSearchDialog.value) { search.closeSearchDialog(); return; }
      if (customCommands.showCustomCommandsDialog.value) { customCommands.showCustomCommandsDialog.value = false; return; }
      selection.clearSelection();
      return;
    }
    if (event.key === 'F2' && selection.selectedPaths.value.size === 1 && selection.firstSelected.value) {
      event.preventDefault();
      operations.startRename(selection.firstSelected.value);
      return;
    }
    if (event.key === 'Enter' && selection.selectedPaths.value.size === 1 && selection.firstSelected.value) {
      event.preventDefault();
      onDoubleClick(selection.firstSelected.value);
      return;
    }
    if (event.altKey && event.key === 'ArrowLeft') { event.preventDefault(); navigation.navigateBack(); return; }
    if (event.altKey && event.key === 'ArrowRight') { event.preventDefault(); navigation.navigateForward(); return; }
    if (event.altKey && event.key === 'ArrowUp') { event.preventDefault(); navigation.navigateUp(); return; }
  }

  function toggleSort(key: SortKey): void {
    const next = nextSortState(sortKey.value, sortDir.value, key);
    sortKey.value = next.sortKey;
    sortDir.value = next.sortDir;
  }

  return {
    explorerRef,
    ctxMenuRef,
    loading: navigation.loading,
    errorMessage: navigation.errorMessage,
    entries: navigation.entries,
    currentPath: navigation.currentPath,
    currentParentPath: navigation.currentParentPath,
    viewMode,
    sortKey,
    sortDir,
    historyIndex: navigation.historyIndex,
    history: navigation.history,
    selectedPaths: selection.selectedPaths,
    clipboard: clipboard.clipboard,
    showNewFolderDialog: operations.showNewFolderDialog,
    newFolderName: operations.newFolderName,
    showRenameDialog: operations.showRenameDialog,
    renameValue: operations.renameValue,
    showSearchDialog: search.showSearchDialog,
    searchQuery: search.searchQuery,
    searchMaxDepth: search.searchMaxDepth,
    searchResults: search.searchResults,
    searchSearching: search.searchSearching,
    searchError: search.searchError,
    searchUsedFd: search.searchUsedFd,
    searchTruncated: search.searchTruncated,
    customCommands: customCommands.customCommands,
    showCustomCommandsDialog: customCommands.showCustomCommandsDialog,
    savingCustomCommands: customCommands.savingCustomCommands,
    sortedEntries,
    breadcrumbs,
    firstSelected: selection.firstSelected,
    allSelected: selection.allSelected,
    someSelected: selection.someSelected,
    contextMenuItems,
    isCut: clipboard.isCut,
    navigateTo: navigation.navigateTo,
    navigateBack: navigation.navigateBack,
    navigateForward: navigation.navigateForward,
    navigateUp: navigation.navigateUp,
    refresh: navigation.refresh,
    clearSelection: selection.clearSelection,
    selectOne: selection.selectOne,
    toggleSelect: selection.toggleSelect,
    rangeSelect: selection.rangeSelect,
    toggleSelectAll: selection.toggleSelectAll,
    onDoubleClick,
    paste: clipboard.paste,
    clearClipboard: clipboard.clearClipboard,
    confirmCreateFolder: operations.confirmCreateFolder,
    confirmRename: operations.confirmRename,
    cancelNewFolderDialog: operations.cancelNewFolderDialog,
    cancelRenameDialog: operations.cancelRenameDialog,
    openSearchDialog: search.openSearchDialog,
    closeSearchDialog: search.closeSearchDialog,
    activateSearchResult: search.activateSearchResult,
    openSearchResult: search.openSearchResult,
    openCustomCommandsDialog: customCommands.openCustomCommandsDialog,
    cancelCustomCommandsDialog: customCommands.cancelCustomCommandsDialog,
    saveCustomCommands: customCommands.saveCustomCommands,
    onItemContextMenu,
    openContextMenu,
    onKeyDown,
    toggleSort,
    openNewFolderDialog: operations.openNewFolderDialog,
  };
}
