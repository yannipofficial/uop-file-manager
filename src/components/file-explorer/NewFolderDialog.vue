<template>
  <Dialog
    :visible="visible"
    header="Create New Folder"
    :modal="true"
    :style="{ width: '380px' }"
    @update:visible="$emit('update:visible', $event)"
  >
    <div class="dialog-body">
      <label for="folder-name-input">Folder Name</label>
      <InputText
        id="folder-name-input"
        :model-value="folderName"
        placeholder="Enter folder name…"
        autofocus
        @update:model-value="$emit('update:folderName', $event ?? '')"
        @keyup.enter="$emit('confirm')"
      />
    </div>
    <template #footer>
      <Button label="Cancel" text @click="$emit('cancel')" />
      <Button label="Create" icon="pi pi-check" :disabled="!folderName.trim()" @click="$emit('confirm')" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
defineProps<{
  visible: boolean;
  folderName: string;
}>();

defineEmits<{
  'update:visible': [visible: boolean];
  'update:folderName': [name: string];
  confirm: [];
  cancel: [];
}>();
</script>

<style scoped>
.dialog-body { display: flex; flex-direction: column; gap: 10px; padding: 8px 0; }
.dialog-body label { font-size: 0.85rem; color: var(--text-muted); }
.dialog-body :deep(.p-inputtext) { width: 100%; }
</style>
