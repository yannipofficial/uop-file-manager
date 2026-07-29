import { ref } from 'vue';
import type { FileEntry } from 'shared/types/file';

export function useFileNavigation(clearSelection: () => void) {
  const loading = ref(true);
  const errorMessage = ref<string | null>(null);
  const entries = ref<FileEntry[]>([]);
  const currentPath = ref<string>('');
  const currentParentPath = ref<string | null>(null);

  const history = ref<string[]>([]);
  const historyIndex = ref(-1);

  async function navigateTo(path: string): Promise<void> {
    loading.value = true;
    errorMessage.value = null;
    clearSelection();

    const result = await window.api.readDirectory(path);
    if (!result.success || !result.data) {
      errorMessage.value = result.error?.message ?? 'Failed to read directory.';
      loading.value = false;
      return;
    }

    entries.value = result.data.entries;
    currentPath.value = result.data.currentPath;
    currentParentPath.value = result.data.parentPath;

    if (history.value[historyIndex.value] !== result.data.currentPath) {
      history.value = history.value.slice(0, historyIndex.value + 1);
      history.value.push(result.data.currentPath);
      historyIndex.value = history.value.length - 1;
    }
    loading.value = false;
  }

  async function navigateBack(): Promise<void> {
    if (historyIndex.value <= 0) return;
    historyIndex.value--;
    await loadPath(history.value[historyIndex.value]);
  }

  async function navigateForward(): Promise<void> {
    if (historyIndex.value >= history.value.length - 1) return;
    historyIndex.value++;
    await loadPath(history.value[historyIndex.value]);
  }

  async function navigateUp(): Promise<void> {
    if (!currentParentPath.value) return;
    await navigateTo(currentParentPath.value);
  }

  async function refresh(): Promise<void> {
    if (!currentPath.value) return;
    await loadPath(currentPath.value);
  }

  async function loadPath(path: string): Promise<void> {
    loading.value = true;
    clearSelection();
    const result = await window.api.readDirectory(path);
    if (result.success && result.data) {
      entries.value = result.data.entries;
      currentPath.value = result.data.currentPath;
      currentParentPath.value = result.data.parentPath;
    }
    loading.value = false;
  }

  return {
    loading,
    errorMessage,
    entries,
    currentPath,
    currentParentPath,
    history,
    historyIndex,
    navigateTo,
    navigateBack,
    navigateForward,
    navigateUp,
    refresh,
    loadPath,
  };
}
