import type { FileEntry } from 'shared/types/file';

const EXTENSION_ICON_MAP: Record<string, string> = {
  pdf: 'pi pi-file-pdf',
  png: 'pi pi-image',
  jpg: 'pi pi-image',
  jpeg: 'pi pi-image',
  gif: 'pi pi-image',
  svg: 'pi pi-image',
  webp: 'pi pi-image',
  mp4: 'pi pi-video',
  mov: 'pi pi-video',
  avi: 'pi pi-video',
  mkv: 'pi pi-video',
  mp3: 'pi pi-volume-up',
  wav: 'pi pi-volume-up',
  flac: 'pi pi-volume-up',
  zip: 'pi pi-box',
  tar: 'pi pi-box',
  gz: 'pi pi-box',
  rar: 'pi pi-box',
  '7z': 'pi pi-box',
  ts: 'pi pi-code',
  tsx: 'pi pi-code',
  js: 'pi pi-code',
  jsx: 'pi pi-code',
  vue: 'pi pi-code',
  html: 'pi pi-code',
  css: 'pi pi-code',
  json: 'pi pi-file',
  md: 'pi pi-file-edit',
  txt: 'pi pi-file-edit',
};

export function entryIcon(entry: FileEntry): string {
  if (entry.isDirectory) return 'pi pi-folder';
  const ext = entry.extension.toLowerCase().replace('.', '');
  return EXTENSION_ICON_MAP[ext] ?? 'pi pi-file';
}

export function formatSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
