import { reactive, type Ref } from 'vue';
import { useToast } from 'primevue/usetoast';
import type { ClipboardOperation } from 'shared/types/file';

export function useFileClipboard(
  selectedPaths: Ref<Set<string>>,
  currentPath: Ref<string>,
  refresh: () => Promise<void>,
) {
  const toast = useToast();

  const clipboard = reactive<{ paths: string[]; operation: ClipboardOperation | null }>({
    paths: [],
    operation: null,
  });

  function isCut(path: string): boolean {
    return clipboard.operation === 'cut' && clipboard.paths.includes(path);
  }

  function copySelected(): void {
    if (selectedPaths.value.size === 0) return;
    clipboard.paths = [...selectedPaths.value];
    clipboard.operation = 'copy';
    toast.add({
      severity: 'info',
      summary: 'Copied',
      detail: `${clipboard.paths.length} item(s) copied to clipboard.`,
      life: 2500,
    });
  }

  function cutSelected(): void {
    if (selectedPaths.value.size === 0) return;
    clipboard.paths = [...selectedPaths.value];
    clipboard.operation = 'cut';
    toast.add({
      severity: 'warn',
      summary: 'Cut',
      detail: `${clipboard.paths.length} item(s) cut — navigate to destination and paste.`,
      life: 3000,
    });
  }

  async function paste(): Promise<void> {
    if (!clipboard.paths.length || !currentPath.value) return;

    const op = clipboard.operation;
    const paths = [...clipboard.paths];
    const destDir = currentPath.value;

    if (op === 'cut') {
      const sourceDir = paths[0] ? (paths[0].replace(/[\\/][^\\/]+$/, '') || '/') : '';
      if (sourceDir === destDir) {
        toast.add({
          severity: 'warn',
          summary: 'Same destination',
          detail: 'Cut items are already in this folder.',
          life: 3000,
        });
        return;
      }
    }

    const result = op === 'copy'
      ? await window.api.copyItems(paths, destDir)
      : await window.api.moveItems(paths, destDir);

    clearClipboard();

    if (result.success) {
      const label = op === 'copy' ? 'Pasted (copy)' : 'Moved';
      toast.add({
        severity: 'success',
        summary: label,
        detail: `${result.data?.succeeded} item(s) ${op === 'copy' ? 'pasted' : 'moved'} successfully.`,
        life: 3000,
      });
    } else {
      const failures = result.data?.failures.map(f => `${f.path}: ${f.message}`).join('\n') ?? '';
      toast.add({
        severity: 'error',
        summary: 'Paste Failed',
        detail: result.error?.message ?? failures,
        life: 5000,
      });
    }

    await refresh();
  }

  function clearClipboard(): void {
    clipboard.paths = [];
    clipboard.operation = null;
  }

  return {
    clipboard,
    isCut,
    copySelected,
    cutSelected,
    paste,
    clearClipboard,
  };
}
