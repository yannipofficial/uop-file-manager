<template>
  <div class="explorer-toolbar">
    <div class="nav-buttons">
      <Button
        icon="pi pi-arrow-left"
        text
        rounded
        :disabled="historyIndex <= 0"
        v-tooltip.bottom="'Back (Alt+←)'"
        aria-label="Navigate back"
        @click="$emit('navigateBack')"
      />
      <Button
        icon="pi pi-arrow-right"
        text
        rounded
        :disabled="historyIndex >= historyLength - 1"
        v-tooltip.bottom="'Forward (Alt+→)'"
        aria-label="Navigate forward"
        @click="$emit('navigateForward')"
      />
      <Button
        icon="pi pi-arrow-up"
        text
        rounded
        :disabled="!canNavigateUp"
        v-tooltip.bottom="'Up'"
        aria-label="Go up"
        @click="$emit('navigateUp')"
      />
      <Button
        icon="pi pi-refresh"
        text
        rounded
        v-tooltip.bottom="'Refresh (F5)'"
        aria-label="Refresh"
        @click="$emit('refresh')"
      />
    </div>

    <div class="breadcrumb-wrapper">
      <div class="breadcrumb-list">
        <span v-for="(crumb, i) in breadcrumbs" :key="crumb.path" class="crumb">
          <span
            class="crumb-label"
            :class="{ active: i === breadcrumbs.length - 1 }"
            @click="i < breadcrumbs.length - 1 && $emit('navigateTo', crumb.path)"
          >{{ crumb.label }}</span>
          <span v-if="i < breadcrumbs.length - 1" class="crumb-sep">
            <i class="pi pi-angle-right" />
          </span>
        </span>
      </div>
    </div>

    <div class="action-buttons">
      <Button
        icon="pi pi-search"
        text
        rounded
        v-tooltip.bottom="'Search (Ctrl+F)'"
        aria-label="Search files"
        @click="$emit('search')"
      />
      <Button
        icon="pi pi-cog"
        text
        rounded
        v-tooltip.bottom="'Custom commands'"
        aria-label="Manage custom commands"
        @click="$emit('customCommands')"
      />
      <Button
        v-if="clipboardCount > 0"
        icon="pi pi-clone"
        :label="`Paste (${clipboardCount})`"
        size="small"
        severity="secondary"
        v-tooltip.bottom="'Paste here (Ctrl+V)'"
        aria-label="Paste clipboard items"
        @click="$emit('paste')"
      />
      <Button
        icon="pi pi-plus"
        label="New Folder"
        size="small"
        aria-label="Create new folder"
        @click="$emit('newFolder')"
      />
      <div class="view-toggle">
        <Button
          icon="pi pi-th-large"
          text
          rounded
          :class="{ 'view-active': viewMode === 'grid' }"
          aria-label="Grid view"
          @click="$emit('update:viewMode', 'grid')"
        />
        <Button
          icon="pi pi-list"
          text
          rounded
          :class="{ 'view-active': viewMode === 'list' }"
          aria-label="List view"
          @click="$emit('update:viewMode', 'list')"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Breadcrumb } from './utils/breadcrumbs';

defineProps<{
  historyIndex: number;
  historyLength: number;
  canNavigateUp: boolean;
  breadcrumbs: Breadcrumb[];
  clipboardCount: number;
  viewMode: 'grid' | 'list';
}>();

defineEmits<{
  navigateBack: [];
  navigateForward: [];
  navigateUp: [];
  refresh: [];
  navigateTo: [path: string];
  paste: [];
  newFolder: [];
  search: [];
  customCommands: [];
  'update:viewMode': [mode: 'grid' | 'list'];
}>();
</script>

<style scoped>
.explorer-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--glass-border);
  flex-shrink: 0;
}

.nav-buttons { display: flex; gap: 2px; }

.breadcrumb-wrapper {
  flex: 1;
  min-width: 0;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--glass-border);
  border-radius: 0;
  padding: 6px 12px;
  overflow: hidden;
}

.breadcrumb-list {
  display: flex;
  align-items: center;
  gap: 4px;
  overflow-x: auto;
  white-space: nowrap;
  scrollbar-width: none;
}
.breadcrumb-list::-webkit-scrollbar { display: none; }

.crumb { display: flex; align-items: center; gap: 4px; }

.crumb-label {
  font-size: 0.85rem;
  color: var(--text-muted);
  cursor: pointer;
  transition: color 0.15s;
  padding: 2px 4px;
  border-radius: 0;
}
.crumb-label:hover { color: var(--text-main); background: rgba(255, 255, 255, 0.06); }
.crumb-label.active { color: var(--text-main); font-weight: 500; cursor: default; }
.crumb-label.active:hover { background: transparent; }
.crumb-sep { color: var(--text-muted); font-size: 0.7rem; opacity: 0.5; }

.action-buttons { display: flex; align-items: center; gap: 8px; }
.view-toggle { display: flex; gap: 2px; }

:deep(.view-active.p-button) {
  background: var(--theme-glow-soft) !important;
  color: var(--theme-border) !important;
}
</style>
