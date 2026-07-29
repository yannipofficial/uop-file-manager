<template>
  <div class="file-list-wrapper" @click.self="$emit('clearSelection')">
    <table class="file-list-table" aria-label="File list">
      <thead>
        <tr>
          <th class="col-check">
            <input
              type="checkbox"
              :checked="allSelected"
              :indeterminate="someSelected"
              aria-label="Select all"
              @change="$emit('toggleSelectAll')"
            />
          </th>
          <th class="sortable" aria-label="Sort by name" @click="$emit('toggleSort', 'name')">
            Name <i :class="sortIcon(sortKey, sortDir, 'name')" />
          </th>
          <th class="sortable" aria-label="Sort by size" @click="$emit('toggleSort', 'size')">
            Size <i :class="sortIcon(sortKey, sortDir, 'size')" />
          </th>
          <th class="sortable" aria-label="Sort by date" @click="$emit('toggleSort', 'modifiedAt')">
            Modified <i :class="sortIcon(sortKey, sortDir, 'modifiedAt')" />
          </th>
          <th>Type</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="entry in entries"
          :key="entry.path"
          class="list-row"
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
          <td class="col-check" @click.stop>
            <input
              type="checkbox"
              :checked="selectedPaths.has(entry.path)"
              :aria-label="`Select ${entry.name}`"
              @change="$emit('toggleSelect', entry)"
            />
          </td>
          <td class="col-name">
            <div class="col-name-content">
              <i :class="entryIcon(entry)" class="row-icon" />
              <span>{{ entry.name }}</span>
            </div>
          </td>
          <td class="col-size">{{ entry.isDirectory ? '—' : formatSize(entry.size) }}</td>
          <td class="col-date">{{ formatDate(entry.modifiedAt) }}</td>
          <td class="col-type">{{ entry.isDirectory ? 'Folder' : (entry.extension || 'File') }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import type { FileEntry } from 'shared/types/file';
import { entryIcon, formatSize, formatDate } from './utils/fileFormatters';
import { sortIcon, type SortKey, type SortDir } from './utils/fileSort';

defineProps<{
  entries: FileEntry[];
  selectedPaths: Set<string>;
  isCut: (path: string) => boolean;
  sortKey: SortKey;
  sortDir: SortDir;
  allSelected: boolean;
  someSelected: boolean;
}>();

defineEmits<{
  selectOne: [entry: FileEntry];
  toggleSelect: [entry: FileEntry];
  rangeSelect: [entry: FileEntry];
  doubleClick: [entry: FileEntry];
  contextMenu: [event: MouseEvent, entry: FileEntry];
  clearSelection: [];
  toggleSelectAll: [];
  toggleSort: [key: SortKey];
}>();
</script>

<style scoped>
.file-list-wrapper {
  flex: 1;
  overflow-y: auto;
  padding: 0 8px;
}

.file-list-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.file-list-table thead {
  position: sticky;
  top: 0;
  background: rgba(7, 10, 15, 0.9);
  backdrop-filter: blur(8px);
  z-index: 1;
}

.file-list-table th {
  padding: 10px 14px;
  text-align: left;
  font-weight: 500;
  font-size: 0.8rem;
  color: var(--text-muted);
  border-bottom: 1px solid var(--glass-border);
  white-space: nowrap;
}

th.sortable { cursor: pointer; user-select: none; transition: color 0.15s; }
th.sortable:hover { color: var(--text-main); }

.col-check {
  width: 36px;
  padding: 10px 6px 10px 14px;
}

.col-check input[type="checkbox"] {
  accent-color: var(--accent-color);
  cursor: pointer;
  width: 15px;
  height: 15px;
}

.list-row {
  cursor: pointer;
  transition: background 0.1s, opacity 0.2s;
}

.list-row:hover td { background: rgba(255, 255, 255, 0.04); }
.list-row.selected td { background: var(--theme-glow-soft); }
.list-row.clipboard-cut { opacity: 0.42; }

.list-row td {
  padding: 9px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  vertical-align: middle;
}

.col-name {
  font-weight: 400;
}

.col-name-content {
  display: flex;
  align-items: center;
  gap: 10px;
}

.row-icon { font-size: 1.05rem; flex-shrink: 0; }
.list-row.directory .row-icon { color: #fbbf24; }
.list-row:not(.directory) .row-icon { color: #60a5fa; }

.col-size,
.col-date,
.col-type {
  color: var(--text-muted);
  font-size: 0.8rem;
  white-space: nowrap;
}
</style>
