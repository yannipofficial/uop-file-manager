<template>
  <Dialog
    :visible="visible"
    header="Custom Commands"
    :modal="true"
    :style="{ width: '560px' }"
    @update:visible="$emit('update:visible', $event)"
  >
    <div class="commands-dialog">
      <p class="help-text">
        Define shell commands to run from the context menu.
        Use <code>{files}</code> to inject selected file paths (space-separated).
      </p>

      <div v-if="localCommands.length === 0" class="empty-state">
        No custom commands yet.
      </div>

      <div v-for="(cmd, index) in localCommands" :key="cmd.id" class="command-row">
        <div class="command-fields">
          <InputText
            :model-value="cmd.name"
            placeholder="Command name"
            @update:model-value="updateField(index, 'name', $event ?? '')"
          />
          <InputText
            :model-value="cmd.command"
            placeholder="e.g. code {files}"
            @update:model-value="updateField(index, 'command', $event ?? '')"
          />
        </div>
        <Button
          icon="pi pi-trash"
          text
          rounded
          severity="danger"
          aria-label="Delete command"
          @click="removeCommand(index)"
        />
      </div>

      <Button
        label="Add Command"
        icon="pi pi-plus"
        size="small"
        severity="secondary"
        @click="addCommand"
      />
    </div>

    <template #footer>
      <Button label="Cancel" text @click="$emit('cancel')" />
      <Button label="Save" icon="pi pi-check" :loading="saving" @click="$emit('save', localCommands)" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { CustomCommand } from 'shared/types/commands';

const props = defineProps<{
  visible: boolean;
  commands: CustomCommand[];
  saving: boolean;
}>();

defineEmits<{
  'update:visible': [visible: boolean];
  save: [commands: CustomCommand[]];
  cancel: [];
}>();

const localCommands = ref<CustomCommand[]>([]);

watch(
  () => props.commands,
  (commands) => {
    localCommands.value = commands.map((cmd) => ({ ...cmd }));
  },
  { immediate: true, deep: true },
);

watch(
  () => props.visible,
  (visible) => {
    if (visible) {
      localCommands.value = props.commands.map((cmd) => ({ ...cmd }));
    }
  },
);

function addCommand(): void {
  localCommands.value.push({
    id: crypto.randomUUID(),
    name: '',
    command: '',
  });
}

function removeCommand(index: number): void {
  localCommands.value.splice(index, 1);
}

function updateField(index: number, field: 'name' | 'command', value: string): void {
  localCommands.value[index] = {
    ...localCommands.value[index],
    [field]: value,
  };
}
</script>

<style scoped>
.commands-dialog {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.help-text {
  margin: 0;
  font-size: 0.85rem;
  color: var(--text-muted);
  line-height: 1.5;
}

.help-text code {
  background: rgba(255, 255, 255, 0.08);
  padding: 1px 6px;
  border-radius: 0;
  color: var(--theme-border);
}

.empty-state {
  color: var(--text-muted);
  font-size: 0.88rem;
  padding: 12px 0;
}

.command-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.command-fields {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.command-fields :deep(.p-inputtext) {
  width: 100%;
}
</style>
