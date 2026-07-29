<template>
  <Dialog
    :visible="visible"
    header="Rename"
    :modal="true"
    :style="{ width: '380px' }"
    @update:visible="$emit('update:visible', $event)"
  >
    <div class="dialog-body">
      <label for="rename-input">New Name</label>
      <InputText
        id="rename-input"
        :model-value="name"
        placeholder="Enter new name…"
        autofocus
        @update:model-value="$emit('update:name', $event ?? '')"
        @keyup.enter="$emit('confirm')"
      />
    </div>
    <template #footer>
      <Button label="Cancel" text @click="$emit('cancel')" />
      <Button label="Rename" icon="pi pi-check" :disabled="!name.trim()" @click="$emit('confirm')" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
defineProps<{
  visible: boolean;
  name: string;
}>();

defineEmits<{
  'update:visible': [visible: boolean];
  'update:name': [name: string];
  confirm: [];
  cancel: [];
}>();
</script>

<style scoped>
.dialog-body { display: flex; flex-direction: column; gap: 10px; padding: 8px 0; }
.dialog-body label { font-size: 0.85rem; color: var(--text-muted); }
.dialog-body :deep(.p-inputtext) { width: 100%; }
</style>
