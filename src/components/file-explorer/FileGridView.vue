<template>
  <div
    class="file-grid"
    @click.self="$emit('clearSelection')"
    @contextmenu.self.prevent="$emit('backgroundContextMenu', $event)"
  >
    <div
      v-for="entry in entries"
      :key="entry.path"
      class="grid-item"
      :class="{
        selected: selectedPaths.has(entry.path),
        directory: entry.isDirectory,
        'clipboard-cut': isCut(entry.path),
      }"
      @click.exact="$emit('selectOne', entry)"
      @click.ctrl.exact="$emit('toggleSelect', entry)"
      @click.meta.exact="$emit('toggleSelect', entry)"
      @click.shift.exact="$emit('rangeSelect', entry)"
      @dblclick="$emit('doubleClick', entry)"
      @contextmenu.prevent="$emit('contextMenu', $event, entry)"
    >
      <div class="item-icon"><i :class="entryIcon(entry)" /></div>
      <div class="item-name" :title="entry.name">{{ entry.name }}</div>
      <div v-if="!entry.isDirectory" class="item-meta">{{ formatSize(entry.size) }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FileEntry } from 'shared/types/file';
import { entryIcon, formatSize } from './utils/fileFormatters';

defineProps<{
  entries: FileEntry[];
  selectedPaths: Set<string>;
  isCut: (path: string) => boolean;
}>();

defineEmits<{
  selectOne: [entry: FileEntry];
  toggleSelect: [entry: FileEntry];
  rangeSelect: [entry: FileEntry];
  doubleClick: [entry: FileEntry];
  contextMenu: [event: MouseEvent, entry: FileEntry];
  clearSelection: [];
  backgroundContextMenu: [event: MouseEvent];
}>();
</script>

<style scoped>
.file-grid {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
  gap: 12px;
  align-content: start;
}

.grid-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 14px 8px 10px;
  border-radius: 0;
  cursor: pointer;
  border: 1px solid transparent;
  transition: background 0.15s, border-color 0.15s, transform 0.12s, opacity 0.2s;
  user-select: none;
}

.grid-item:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: var(--glass-border);
  transform: translateY(-2px);
}

.grid-item.selected {
  background: var(--theme-glow-soft);
  border-color: var(--theme-border-muted);
}

.grid-item.clipboard-cut { opacity: 0.42; }

.item-icon { font-size: 2.2rem; line-height: 1; }
.grid-item.directory .item-icon { color: #fbbf24; }
.grid-item:not(.directory) .item-icon { color: #60a5fa; }

.item-name {
  font-size: 0.75rem;
  text-align: center;
  word-break: break-word;
  max-width: 100%;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.35;
  color: var(--text-main);
}

.item-meta { font-size: 0.65rem; color: var(--text-muted); }
</style>
