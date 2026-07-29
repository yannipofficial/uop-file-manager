import { ipcMain } from 'electron';
import { IpcChannels } from '../channels';
import { platformService } from '../../services/platformService';


export function registerOsHandlers(): void {
  ipcMain.handle(IpcChannels.OPEN_ITEM, async (_, itemPath: string) => {
    if (typeof itemPath !== 'string') {
      return {
        success: false,
        error: {
          code: 'EINVALID_ARG',
          message: 'Parameter "itemPath" must be a string.',
        },
      };
    }
    return platformService.openPath(itemPath);
  });

  ipcMain.handle(IpcChannels.REVEAL_ITEM, async (_, itemPath: string) => {
    if (typeof itemPath !== 'string') {
      return {
        success: false,
        error: {
          code: 'EINVALID_ARG',
          message: 'Parameter "itemPath" must be a string.',
        },
      };
    }
    return platformService.revealPath(itemPath);
  });
}
