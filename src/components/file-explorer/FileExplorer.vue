<template>
  <div
    ref="explorerRef"
    class="explorer-root glass-panel"
    tabindex="0"
    @keydown="onKeyDown"
    @click.self="clearSelection"
  >
    <ExplorerToolbar
      :history-index="historyIndex"
      :history-length="history.length"
      :can-navigate-up="!!currentParentPath"
      :breadcrumbs="breadcrumbs"
      :clipboard-count="clipboard.paths.length"
      v-model:view-mode="viewMode"
      @navigate-back="navigateBack"
      @navigate-forward="navigateForward"
      @navigate-up="navigateUp"
      @refresh="refresh"
      @navigate-to="navigateTo"
      @paste="paste"
      @new-folder="openNewFolderDialog"
      @search="openSearchDialog"
      @custom-commands="openCustomCommandsDialog"
    />

    <ExplorerStatusBar
      :loading="loading"
      :entry-count="entries.length"
      :selected-count="selectedPaths.size"
      :selected-name="firstSelected?.name ?? null"
      :selected-size="firstSelected && !firstSelected.isDirectory ? firstSelected.size : null"
      :clipboard-count="clipboard.paths.length"
      :clipboard-operation="clipboard.operation"
      @clear-clipboard="clearClipboard"
    />

    <ExplorerStateView
      v-if="loading"
      type="loading"
    />
    <ExplorerStateView
      v-else-if="errorMessage"
      type="error"
      :message="errorMessage"
      @retry="refresh"
    />
    <ExplorerStateView
      v-else-if="entries.length === 0"
      type="empty"
    />

    <FileGridView
      v-else-if="viewMode === 'grid'"
      :entries="sortedEntries"
      :selected-paths="selectedPaths"
      :is-cut="isCut"
      @select-one="selectOne"
      @toggle-select="toggleSelect"
      @range-select="rangeSelect"
      @double-click="onDoubleClick"
      @context-menu="onItemContextMenu"
      @clear-selection="clearSelection"
      @background-context-menu="openContextMenu"
    />

    <FileListView
      v-else
      :entries="sortedEntries"
      :selected-paths="selectedPaths"
      :is-cut="isCut"
      :sort-key="sortKey"
      :sort-dir="sortDir"
      :all-selected="allSelected"
      :some-selected="someSelected"
      @select-one="selectOne"
      @toggle-select="toggleSelect"
      @range-select="rangeSelect"
      @double-click="onDoubleClick"
      @context-menu="onItemContextMenu"
      @clear-selection="clearSelection"
      @toggle-select-all="toggleSelectAll"
      @toggle-sort="toggleSort"
    />

    <ContextMenu ref="ctxMenuRef" :model="contextMenuItems" />

    <NewFolderDialog
      v-model:visible="showNewFolderDialog"
      v-model:folder-name="newFolderName"
      @confirm="confirmCreateFolder"
      @cancel="cancelNewFolderDialog"
    />

    <RenameDialog
      v-model:visible="showRenameDialog"
      v-model:name="renameValue"
      @confirm="confirmRename"
      @cancel="cancelRenameDialog"
    />

    <SearchDialog
      v-model:visible="showSearchDialog"
      v-model:query="searchQuery"
      v-model:max-depth="searchMaxDepth"
      :root-path="currentPath"
      :results="searchResults"
      :searching="searchSearching"
      :search-error="searchError"
      :used-fd="searchUsedFd"
      :truncated="searchTruncated"
      @activate="activateSearchResult"
      @open="openSearchResult"
    />

    <CustomCommandsDialog
      v-model:visible="showCustomCommandsDialog"
      :commands="customCommands"
      :saving="savingCustomCommands"
      @save="saveCustomCommands"
      @cancel="cancelCustomCommandsDialog"
    />
  </div>
</template>

<script setup lang="ts">
import ExplorerToolbar from './ExplorerToolbar.vue';
import ExplorerStatusBar from './ExplorerStatusBar.vue';
import ExplorerStateView from './ExplorerStateView.vue';
import FileGridView from './FileGridView.vue';
import FileListView from './FileListView.vue';
import NewFolderDialog from './NewFolderDialog.vue';
import RenameDialog from './RenameDialog.vue';
import SearchDialog from './SearchDialog.vue';
import CustomCommandsDialog from './CustomCommandsDialog.vue';
import { useFileExplorer } from './composables/useFileExplorer';

const {
  explorerRef,
  ctxMenuRef,
  loading,
  errorMessage,
  entries,
  currentPath,
  currentParentPath,
  viewMode,
  sortKey,
  sortDir,
  historyIndex,
  history,
  selectedPaths,
  clipboard,
  showNewFolderDialog,
  newFolderName,
  showRenameDialog,
  renameValue,
  showSearchDialog,
  searchQuery,
  searchMaxDepth,
  searchResults,
  searchSearching,
  searchError,
  searchUsedFd,
  searchTruncated,
  customCommands,
  showCustomCommandsDialog,
  savingCustomCommands,
  sortedEntries,
  breadcrumbs,
  firstSelected,
  allSelected,
  someSelected,
  contextMenuItems,
  isCut,
  navigateTo,
  navigateBack,
  navigateForward,
  navigateUp,
  refresh,
  clearSelection,
  selectOne,
  toggleSelect,
  rangeSelect,
  toggleSelectAll,
  onDoubleClick,
  paste,
  clearClipboard,
  confirmCreateFolder,
  confirmRename,
  cancelNewFolderDialog,
  cancelRenameDialog,
  openSearchDialog,
  activateSearchResult,
  openSearchResult,
  openCustomCommandsDialog,
  cancelCustomCommandsDialog,
  saveCustomCommands,
  onItemContextMenu,
  openContextMenu,
  onKeyDown,
  toggleSort,
  openNewFolderDialog,
} = useFileExplorer();
</script>

<style scoped>
.explorer-root {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  outline: none;
}
</style>
