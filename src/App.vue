<template>
  <div class="app-container">
    <main class="app-content">
      <FileExplorer />
    </main>


    <Toast />
    <ConfirmDialog />
  </div>
</template>

<script setup lang="ts">
import FileExplorer from './components/file-explorer/FileExplorer.vue';
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: 16px;
  gap: 16px;
  box-sizing: border-box;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 16px;
}

.brand-icon {
  font-size: 2rem;
  color: var(--accent-color);
}

.brand-text h1 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.brand-text span {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.meta-info {
  display: flex;
  gap: 8px;
}

.badge {
  background: var(--theme-glow-soft);
  border: 1px solid var(--theme-border-muted);
  color: var(--theme-border);
  padding: 4px 10px;
  border-radius: 0;
  font-size: 0.75rem;
  font-weight: 500;
}

.app-content {
  flex: 1;
  min-height: 0; 
}

.app-footer {
  text-align: center;
  padding: 8px;
  font-size: 0.75rem;
  color: var(--text-muted);
}
</style>
