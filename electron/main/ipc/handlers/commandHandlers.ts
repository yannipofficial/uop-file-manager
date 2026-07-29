import { ipcMain } from 'electron';
import { IpcChannels } from '../channels';
import { customCommandsService } from '../../services/customCommandsService';
import type { CustomCommand } from 'shared/types/commands';

export function registerCommandHandlers(): void {
  ipcMain.handle(IpcChannels.GET_CUSTOM_COMMANDS, async () => {
    return customCommandsService.getCommands();
  });

  ipcMain.handle(
    IpcChannels.SAVE_CUSTOM_COMMANDS,
    async (_, commands: CustomCommand[]) => {
      if (!Array.isArray(commands)) {
        return {
          success: false,
          error: {
            code: 'EINVALID_ARG',
            message: 'Parameter "commands" must be an array.',
          },
        };
      }

      return customCommandsService.saveCommands(commands);
    },
  );

  ipcMain.handle(
    IpcChannels.EXECUTE_CUSTOM_COMMAND,
    async (_, commandId: string, filePaths: string[], cwd: string) => {
      if (typeof commandId !== 'string') {
        return {
          success: false,
          error: {
            code: 'EINVALID_ARG',
            message: 'Parameter "commandId" must be a string.',
          },
        };
      }

      if (!Array.isArray(filePaths) || filePaths.some((p) => typeof p !== 'string')) {
        return {
          success: false,
          error: {
            code: 'EINVALID_ARG',
            message: 'Parameter "filePaths" must be a string array.',
          },
        };
      }

      if (typeof cwd !== 'string' || !cwd.trim()) {
        return {
          success: false,
          error: {
            code: 'EINVALID_ARG',
            message: 'Parameter "cwd" must be a non-empty string.',
          },
        };
      }

      return customCommandsService.executeCommand(commandId, filePaths, cwd);
    },
  );
}
