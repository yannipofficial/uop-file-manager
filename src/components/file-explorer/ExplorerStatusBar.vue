<template>
  <div class="status-bar">
    <span v-if="!loading && entryCount > 0" class="status-counts">
      {{ entryCount }} item{{ entryCount !== 1 ? 's' : '' }}
      <template v-if="selectedCount > 0">
        · <strong class="sel-count">{{ selectedCount }} selected</strong>
      </template>
    </span>

    <div class="status-bar-right">
    <div
      v-if="clipboardCount > 0"
      class="clipboard-pill"
      :class="clipboardOperation"
    >
      <i :class="clipboardOperation === 'copy' ? 'pi pi-copy' : 'pi pi-arrow-right-arrow-left'" />
      {{ clipboardCount }} item{{ clipboardCount !== 1 ? 's' : '' }}
      {{ clipboardOperation === 'copy' ? 'copied' : 'cut' }}
      <button class="pill-clear" aria-label="Clear clipboard" @click="$emit('clearClipboard')">×</button>
    </div>

    <span v-if="selectedCount === 1 && selectedName" class="selected-info">
      <i class="pi pi-info-circle" />
      {{ selectedName }}
      <template v-if="selectedSize !== null">· {{ formatSize(selectedSize) }}</template>
    </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ClipboardOperation } from 'shared/types/file';
import { formatSize } from './utils/fileFormatters';

defineProps<{
  loading: boolean;
  entryCount: number;
  selectedCount: number;
  selectedName: string | null;
  selectedSize: number | null;
  clipboardCount: number;
  clipboardOperation: ClipboardOperation | null;
}>();

defineEmits<{
  clearClipboard: [];
}>();
</script>

<style scoped>
.status-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 20px;
  font-size: 0.78rem;
  color: var(--text-muted);
  border-bottom: 1px solid var(--glass-border);
  flex-shrink: 0;
  min-height: 38px;
  gap: 12px;
}

.status-bar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.status-counts { white-space: nowrap; }
.sel-count { color: #a5b4fc; }

.clipboard-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px 3px 8px;
  border-radius: 16px;
  font-size: 0.55rem;
  font-weight: 500;
}

.clipboard-pill.copy {
  background: var(--theme-glow-soft);
  border: 1px solid var(--theme-border-muted);
  color: var(--theme-border);
}
.clipboard-pill.cut {
  background: rgba(251, 146, 60, 0.12);
  border: 1px solid rgba(251, 146, 60, 0.35);
  color: #fb923c;
}

.pill-clear {
  background: none;
  box-shadow: none;
  border: none;
  border-radius: 8000px;
  color: inherit;
  opacity: 0.7;
  cursor: pointer;
  font-size: 0.95rem;
  line-height: 1;
  padding: 0 0 0 2px;
  transition: opacity 0.15s;
}
.pill-clear:hover { opacity: 1; }

.selected-info {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--theme-border);
  white-space: nowrap;
}
</style>
