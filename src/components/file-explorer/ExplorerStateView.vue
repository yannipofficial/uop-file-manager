<template>
  <div v-if="type === 'loading'" class="state-view">
    <i class="pi pi-spin pi-spinner state-icon state-icon--accent" />
    <span>Loading directory…</span>
  </div>

  <div v-else-if="type === 'error'" class="state-view">
    <i class="pi pi-exclamation-triangle state-icon state-icon--warning" />
    <span>{{ message }}</span>
    <Button label="Retry" size="small" @click="$emit('retry')" />
  </div>

  <div v-else class="state-view">
    <i class="pi pi-folder-open state-icon state-icon--muted" />
    <span>This folder is empty</span>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  type: 'loading' | 'error' | 'empty';
  message?: string;
}>();

defineEmits<{
  retry: [];
}>();
</script>

<style scoped>
.state-view {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  color: var(--text-muted);
  font-size: 0.95rem;
}

.state-icon { font-size: 2rem; }
.state-icon--accent { color: var(--accent-color); }
.state-icon--warning { color: #f97316; }
.state-icon--muted { font-size: 3rem; color: var(--text-muted); }
</style>
