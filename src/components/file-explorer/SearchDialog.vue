<template>
  <Dialog
    :visible="visible"
    header="Search"
    :modal="true"
    :style="{ width: '640px' }"
    @update:visible="$emit('update:visible', $event)"
    @show="focusSearchInput"
  >
    <div class="search-dialog">
      <p class="search-root">
        <i class="pi pi-folder" />
        Searching in <strong>{{ rootPath }}</strong>
      </p>

      <div class="search-input-row">
        <InputText
          ref="inputRef"
          :model-value="query"
          placeholder="Search files and folders…"
          class="search-input"
          autofocus
          @update:model-value="$emit('update:query', $event ?? '')"
          @keyup.enter="$emit('activate', selectedResult)"
        />
        <Button
          v-if="searching"
          icon="pi pi-spin pi-spinner"
          text
          rounded
          disabled
          aria-label="Searching"
        />
      </div>

      <div class="depth-row">
        <span class="depth-label">Depth</span>
        <div class="depth-options">
          <button
            v-for="option in depthOptions"
            :key="option.label"
            type="button"
            class="depth-option"
            :class="{ active: maxDepth === option.value }"
            @click="$emit('update:maxDepth', option.value)"
          >
            {{ option.label }}
          </button>
        </div>
      </div>

      <p v-if="searchError" class="search-message error">{{ searchError }}</p>
      <p v-else-if="usedFd !== null" class="search-message muted">
        Engine: {{ usedFd ? 'fd' : 'built-in walker' }}
        <span v-if="truncated"> · showing first 500 results</span>
      </p>

      <div v-if="query.trim() && !searching && results.length === 0 && !searchError" class="search-empty">
        No matches found.
      </div>

      <ul v-else class="search-results">
        <li
          v-for="result in results"
          :key="result.path"
          class="search-result"
          :class="{ selected: selectedResult?.path === result.path }"
          @click="selectResult(result)"
          @dblclick="$emit('open', result)"
        >
          <i :class="result.isDirectory ? 'pi pi-folder' : 'pi pi-file'" />
          <div class="result-text">
            <span class="result-name">{{ result.name }}</span>
            <span class="result-path">{{ result.relativePath }}</span>
          </div>
        </li>
      </ul>
    </div>

    <template #footer>
      <Button label="Close" text @click="$emit('update:visible', false)" />
      <Button
        label="Go to"
        icon="pi pi-arrow-right"
        :disabled="!selectedResult"
        @click="$emit('activate', selectedResult)"
      />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';
import { SEARCH_DEPTH_OPTIONS, type SearchMaxDepth, type SearchResult } from 'shared/types/search';

const props = defineProps<{
  visible: boolean;
  query: string;
  maxDepth: SearchMaxDepth;
  rootPath: string;
  results: SearchResult[];
  searching: boolean;
  searchError: string | null;
  usedFd: boolean | null;
  truncated: boolean;
}>();

defineEmits<{
  'update:visible': [visible: boolean];
  'update:query': [query: string];
  'update:maxDepth': [maxDepth: SearchMaxDepth];
  activate: [result: SearchResult | null];
  open: [result: SearchResult | null];
}>();

const depthOptions = SEARCH_DEPTH_OPTIONS;
const inputRef = ref<{ $el?: HTMLElement } | null>(null);
const selectedResult = ref<SearchResult | null>(null);

watch(
  () => props.results,
  (results) => {
    selectedResult.value = results[0] ?? null;
  },
);

watch(
  () => props.query,
  () => {
    selectedResult.value = props.results[0] ?? null;
  },
);

watch(
  () => props.visible,
  (visible) => {
    if (visible) focusSearchInput();
  },
);

function selectResult(result: SearchResult): void {
  selectedResult.value = result;
}

function focusSearchInput(): void {
  nextTick(() => {
    
    setTimeout(() => {
      const root = inputRef.value?.$el as HTMLElement | undefined;
      const input = root instanceof HTMLInputElement
        ? root
        : root?.querySelector('input');

      input?.focus();
      input?.select();
    }, 0);
  });
}
</script>

<style scoped>
.search-dialog {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 280px;
}

.search-root {
  margin: 0;
  font-size: 0.82rem;
  color: var(--text-muted);
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-root strong {
  color: var(--text-main);
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.search-input-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-input {
  flex: 1;
}

.search-input :deep(.p-inputtext),
:deep(.search-input.p-inputtext) {
  width: 100%;
}

.depth-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.depth-label {
  font-size: 0.78rem;
  color: var(--text-muted);
  flex-shrink: 0;
}

.depth-options {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.depth-option {
  border: 1px solid var(--glass-border);
  background: rgba(0, 0, 0, 0.2);
  color: var(--text-muted);
  border-radius: 0;
  padding: 4px 10px;
  font-size: 0.76rem;
  cursor: pointer;
  transition: background 0.12s, color 0.12s, border-color 0.12s;
}

.depth-option:hover {
  color: var(--text-main);
  background: rgba(255, 255, 255, 0.06);
}

.depth-option.active {
  color: var(--theme-border);
  border-color: var(--theme-border-muted);
  background: var(--theme-glow-soft);
}

.search-message {
  margin: 0;
  font-size: 0.78rem;
}

.search-message.muted { color: var(--text-muted); }
.search-message.error { color: #f87171; }

.search-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  font-size: 0.9rem;
}

.search-results {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 320px;
  overflow-y: auto;
  border: 1px solid var(--glass-border);
  border-radius: 0;
}

.search-result {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  cursor: pointer;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  transition: background 0.12s;
}

.search-result:last-child { border-bottom: none; }
.search-result:hover { background: rgba(255, 255, 255, 0.04); }
.search-result.selected { background: var(--theme-glow-soft); }

.search-result .pi-folder { color: #fbbf24; }
.search-result .pi-file { color: #93c5fd; }

.result-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.result-name {
  font-size: 0.9rem;
  color: var(--text-main);
}

.result-path {
  font-size: 0.78rem;
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
