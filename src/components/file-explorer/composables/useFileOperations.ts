import { ref, type Ref, type ComputedRef } from 'vue';
import { useToast } from 'primevue/usetoast';
import { useConfirm } from 'primevue/useconfirm';
import type { FileEntry } from 'shared/types/file';

export function useFileOperations(
  currentPath: Ref<string>,
  selectedEntries: ComputedRef<FileEntry[]>,
  refresh: () => Promise<void>,
  clearSelection: () => void,
) {
  const toast = useToast();
  const confirm = useConfirm();

  const showNewFolderDialog = ref(false);
  const newFolderName = ref('');
  const showRenameDialog = ref(false);
  const renameValue = ref('');
  const renameTarget = ref<FileEntry | null>(null);

  function openNewFolderDialog(): void {
    showNewFolderDialog.value = true;
  }

  function cancelNewFolderDialog(): void {
    showNewFolderDialog.value = false;
    newFolderName.value = '';
  }

  function cancelRenameDialog(): void {
    showRenameDialog.value = false;
    renameValue.value = '';
  }

  async function confirmCreateFolder(): Promise<void> {
    const name = newFolderName.value.trim();
    if (!name || !currentPath.value) return;
    const result = await window.api.createDirectory(currentPath.value, name);
    showNewFolderDialog.value = false;
    newFolderName.value = '';
    if (result.success) {
      toast.add({ severity: 'success', summary: 'Folder Created', detail: `"${name}" created.`, life: 3000 });
      await refresh();
    } else {
      toast.add({ severity: 'error', summary: 'Create Failed', detail: result.error?.message, life: 4000 });
    }
  }

  function startRename(entry: FileEntry): void {
    renameTarget.value = entry;
    renameValue.value = entry.name;
    showRenameDialog.value = true;
  }

  async function confirmRename(): Promise<void> {
    const newName = renameValue.value.trim();
    if (!newName || !renameTarget.value) return;
    const result = await window.api.renameItem(renameTarget.value.path, newName);
    showRenameDialog.value = false;
    renameValue.value = '';
    if (result.success) {
      toast.add({ severity: 'success', summary: 'Renamed', detail: `Renamed to "${newName}".`, life: 3000 });
      await refresh();
    } else {
      toast.add({ severity: 'error', summary: 'Rename Failed', detail: result.error?.message, life: 4000 });
    }
  }

  function confirmDeleteSelected(): void {
    const targets = selectedEntries.value;
    if (targets.length === 0) return;

    const label = targets.length === 1 ? `"${targets[0].name}"` : `${targets.length} items`;
    confirm.require({
      message: `Are you sure you want to delete ${label}? This cannot be undone.`,
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      rejectProps: { label: 'Cancel', severity: 'secondary', outlined: true },
      acceptProps: { label: 'Delete', severity: 'danger' },
      accept: async () => {
        let failed = 0;
        for (const entry of targets) {
          const result = await window.api.deleteItem(entry.path);
          if (!result.success) failed++;
        }
        clearSelection();
        if (failed === 0) {
          toast.add({ severity: 'success', summary: 'Deleted', detail: `${targets.length} item(s) deleted.`, life: 3000 });
        } else {
          toast.add({ severity: 'warn', summary: 'Partial Delete', detail: `${failed} item(s) could not be deleted.`, life: 4000 });
        }
        await refresh();
      },
    });
  }

  return {
    showNewFolderDialog,
    newFolderName,
    showRenameDialog,
    renameValue,
    renameTarget,
    openNewFolderDialog,
    cancelNewFolderDialog,
    cancelRenameDialog,
    confirmCreateFolder,
    startRename,
    confirmRename,
    confirmDeleteSelected,
  };
}
