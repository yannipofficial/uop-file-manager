import { ref, computed, toRaw, type Ref } from 'vue';
import { useToast } from 'primevue/usetoast';
import type { MenuItem } from 'primevue/menuitem';
import type { CustomCommand } from 'shared/types/commands';

export function useCustomCommands(
  selectedPaths: Ref<Set<string>>,
  currentPath: Ref<string>,
) {
  const toast = useToast();

  const customCommands = ref<CustomCommand[]>([]);
  const showCustomCommandsDialog = ref(false);
  const savingCustomCommands = ref(false);

  const applicableCustomCommands = computed(() => {
    const selectedCount = selectedPaths.value.size;
    return customCommands.value.filter((cmd) =>
      !cmd.command.includes('{files}') || selectedCount > 0,
    );
  });

  const customCommandMenuItems = computed((): MenuItem[] =>
    applicableCustomCommands.value.map((cmd) => ({
      label: cmd.name,
      icon: 'pi pi-play',
      command: () => runCustomCommand(cmd.id),
    })),
  );

  async function loadCustomCommands(): Promise<void> {
    const result = await window.api.getCustomCommands();
    if (result.success && result.data) {
      customCommands.value = result.data;
    }
  }

  function openCustomCommandsDialog(): void {
    showCustomCommandsDialog.value = true;
  }

  function cancelCustomCommandsDialog(): void {
    showCustomCommandsDialog.value = false;
  }

  async function saveCustomCommands(commands: CustomCommand[]): Promise<void> {
    savingCustomCommands.value = true;

    const sanitized: CustomCommand[] = commands
      .map((cmd) => toRaw(cmd))
      .filter((cmd) => cmd.name.trim() && cmd.command.trim())
      .map((cmd) => ({
        id: cmd.id,
        name: cmd.name.trim(),
        command: cmd.command.trim(),
      }));

    const result = await window.api.saveCustomCommands(sanitized);
    savingCustomCommands.value = false;

    if (result.success && result.data) {
      customCommands.value = result.data;
      showCustomCommandsDialog.value = false;
      toast.add({
        severity: 'success',
        summary: 'Commands Saved',
        detail: `${result.data.length} custom command(s) saved.`,
        life: 3000,
      });
    } else {
      toast.add({
        severity: 'error',
        summary: 'Save Failed',
        detail: result.error?.message,
        life: 4000,
      });
    }
  }

  async function runCustomCommand(commandId: string): Promise<void> {
    if (!currentPath.value) return;

    const filePaths = [...selectedPaths.value];
    const result = await window.api.executeCustomCommand(commandId, filePaths, currentPath.value);

    if (result.success) {
      const cmd = customCommands.value.find((item) => item.id === commandId);
      toast.add({
        severity: 'success',
        summary: 'Command Ran',
        detail: cmd?.name ?? 'Custom command completed.',
        life: 3000,
      });
    } else {
      toast.add({
        severity: 'error',
        summary: 'Command Failed',
        detail: result.error?.message,
        life: 5000,
      });
    }
  }

  return {
    customCommands,
    showCustomCommandsDialog,
    savingCustomCommands,
    applicableCustomCommands,
    customCommandMenuItems,
    loadCustomCommands,
    openCustomCommandsDialog,
    cancelCustomCommandsDialog,
    saveCustomCommands,
    runCustomCommand,
  };
}
