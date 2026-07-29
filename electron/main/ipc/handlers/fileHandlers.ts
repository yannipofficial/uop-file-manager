import { ipcMain } from 'electron';
import { IpcChannels } from '../channels';
import { fileSystemService } from '../../services/fileSystemService';


export function registerFileHandlers(): void {
  ipcMain.handle(IpcChannels.READ_DIRECTORY, async (_, directoryPath: string | null) => {
    if (directoryPath !== null && typeof directoryPath !== 'string') {
      return {
        success: false,
        error: {
          code: 'EINVALID_ARG',
          message: 'Parameter "directoryPath" must be a string or null.',
        },
      };
    }
    return fileSystemService.readDirectory(directoryPath);
  });

  ipcMain.handle(IpcChannels.CREATE_DIRECTORY, async (_, parentPath: string, dirName: string) => {
    if (typeof parentPath !== 'string' || typeof dirName !== 'string' || !dirName.trim()) {
      return {
        success: false,
        error: {
          code: 'EINVALID_ARG',
          message: 'Parameters "parentPath" and "dirName" are required and must be strings.',
        },
      };
    }
    return fileSystemService.createDirectory(parentPath, dirName.trim());
  });

  ipcMain.handle(IpcChannels.RENAME_ITEM, async (_, itemPath: string, newName: string) => {
    if (typeof itemPath !== 'string' || typeof newName !== 'string' || !newName.trim()) {
      return {
        success: false,
        error: {
          code: 'EINVALID_ARG',
          message: 'Parameters "itemPath" and "newName" are required and must be strings.',
        },
      };
    }
    return fileSystemService.renameItem(itemPath, newName.trim());
  });

  ipcMain.handle(IpcChannels.DELETE_ITEM, async (_, itemPath: string) => {
    if (typeof itemPath !== 'string') {
      return {
        success: false,
        error: {
          code: 'EINVALID_ARG',
          message: 'Parameter "itemPath" must be a string.',
        },
      };
    }
    return fileSystemService.deleteItem(itemPath);
  });

  ipcMain.handle(IpcChannels.GET_HOME_DIRECTORY, async () => {
    try {
      const home = fileSystemService.getHomePath();
      return { success: true, data: home };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: 'EHOME_DIR',
          message: error.message || 'Unable to retrieve user home directory.',
        },
      };
    }
  });
  ipcMain.handle(IpcChannels.COPY_ITEMS, async (_, sourcePaths: string[], destDir: string) => {
    if (!Array.isArray(sourcePaths) || sourcePaths.length === 0 || typeof destDir !== 'string') {
      return {
        success: false,
        error: { code: 'EINVALID_ARG', message: '"sourcePaths" must be a non-empty string array and "destDir" must be a string.' },
      };
    }
    return fileSystemService.copyItems(sourcePaths, destDir);
  });

  ipcMain.handle(IpcChannels.MOVE_ITEMS, async (_, sourcePaths: string[], destDir: string) => {
    if (!Array.isArray(sourcePaths) || sourcePaths.length === 0 || typeof destDir !== 'string') {
      return {
        success: false,
        error: { code: 'EINVALID_ARG', message: '"sourcePaths" must be a non-empty string array and "destDir" must be a string.' },
      };
    }
    return fileSystemService.moveItems(sourcePaths, destDir);
  });
}
