import { ipcMain } from 'electron';
import { IpcChannels } from '../channels';
import { fileSearchService } from '../../services/fileSearchService';

export function registerSearchHandlers(): void {
  ipcMain.handle(
    IpcChannels.SEARCH_FILES,
    async (_, query: string, rootPath: string, maxDepth: number | null = null) => {
      if (typeof query !== 'string' || typeof rootPath !== 'string' || !rootPath.trim()) {
        return {
          success: false,
          error: {
            code: 'EINVALID_ARG',
            message: 'Parameters "query" and "rootPath" must be strings; rootPath is required.',
          },
        };
      }

      if (maxDepth !== null && (typeof maxDepth !== 'number' || maxDepth < 0 || !Number.isInteger(maxDepth))) {
        return {
          success: false,
          error: {
            code: 'EINVALID_ARG',
            message: 'Parameter "maxDepth" must be null or a non-negative integer.',
          },
        };
      }

      return fileSearchService.searchFiles(query, rootPath, maxDepth);
    },
  );
}
