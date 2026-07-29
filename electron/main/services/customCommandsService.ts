import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { app } from 'electron';
import { CustomCommand, ExecuteCommandResult } from 'shared/types/commands';
import { FileOperationResult } from 'shared/types/file';

const COMMANDS_FILE = 'custom-commands.json';

function shellEscapePath(filePath: string): string {
  if (process.platform === 'win32') {
    if (/[\s"]/.test(filePath)) {
      return `"${filePath.replace(/"/g, '\\"')}"`;
    }
    return filePath;
  }

  if (/[^\w\-./~]/.test(filePath)) {
    return `'${filePath.replace(/'/g, "'\\''")}'`;
  }

  return filePath;
}

export class CustomCommandsService {
  private getFilePath(): string {
    return path.join(app.getPath('userData'), COMMANDS_FILE);
  }

  async getCommands(): Promise<FileOperationResult<CustomCommand[]>> {
    try {
      const filePath = this.getFilePath();

      try {
        const raw = await fs.readFile(filePath, 'utf-8');
        const parsed = JSON.parse(raw);
        const commands = Array.isArray(parsed) ? parsed : parsed?.commands;

        if (!Array.isArray(commands)) {
          return { success: true, data: [] };
        }

        const valid = commands.filter(
          (cmd): cmd is CustomCommand =>
            typeof cmd?.id === 'string'
            && typeof cmd?.name === 'string'
            && typeof cmd?.command === 'string',
        );

        return { success: true, data: valid };
      } catch (error: any) {
        if (error.code === 'ENOENT') {
          return { success: true, data: [] };
        }
        throw error;
      }
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: 'ECOMMANDS_READ',
          message: error.message || 'Failed to read custom commands.',
        },
      };
    }
  }

  async saveCommands(commands: CustomCommand[]): Promise<FileOperationResult<CustomCommand[]>> {
    if (!Array.isArray(commands)) {
      return {
        success: false,
        error: {
          code: 'EINVALID_ARG',
          message: 'Commands must be an array.',
        },
      };
    }

    const sanitized = commands
      .filter(
        (cmd) =>
          typeof cmd.id === 'string'
          && typeof cmd.name === 'string'
          && typeof cmd.command === 'string'
          && cmd.name.trim()
          && cmd.command.trim(),
      )
      .map((cmd) => ({
        id: cmd.id,
        name: cmd.name.trim(),
        command: cmd.command.trim(),
      }));

    try {
      const filePath = this.getFilePath();
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, JSON.stringify(sanitized, null, 2), 'utf-8');
      return { success: true, data: sanitized };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: 'ECOMMANDS_WRITE',
          message: error.message || 'Failed to save custom commands.',
        },
      };
    }
  }

  async executeCommand(
    commandId: string,
    filePaths: string[],
    cwd: string,
  ): Promise<FileOperationResult<ExecuteCommandResult>> {
    const listResult = await this.getCommands();
    if (!listResult.success || !listResult.data) {
      return {
        success: false,
        error: listResult.error ?? { code: 'ECOMMANDS_READ', message: 'Failed to load commands.' },
      };
    }

    const command = listResult.data.find((cmd) => cmd.id === commandId);
    if (!command) {
      return {
        success: false,
        error: { code: 'ENOTFOUND', message: 'Custom command not found.' },
      };
    }

    if (command.command.includes('{files}') && filePaths.length === 0) {
      return {
        success: false,
        error: {
          code: 'ENOFILES',
          message: 'This command requires one or more selected files.',
        },
      };
    }

    const filesValue = filePaths.map(shellEscapePath).join(' ');
    const resolvedCommand = command.command.replace(/\{files\}/g, filesValue);

    return this.runShellCommand(resolvedCommand, cwd);
  }

  private runShellCommand(
    command: string,
    cwd: string,
  ): Promise<FileOperationResult<ExecuteCommandResult>> {
    return new Promise((resolve) => {
      const child = spawn(command, [], {
        shell: true,
        cwd,
        env: process.env,
        stdio: ['ignore', 'pipe', 'pipe'],
      });

      let stdout = '';
      let stderr = '';

      child.stdout?.on('data', (chunk: Buffer) => {
        stdout += chunk.toString();
      });

      child.stderr?.on('data', (chunk: Buffer) => {
        stderr += chunk.toString();
      });

      child.on('error', (error) => {
        resolve({
          success: false,
          error: {
            code: 'ECMD_ERROR',
            message: error.message,
          },
        });
      });

      child.on('close', (code) => {
        if (code === 0) {
          resolve({
            success: true,
            data: { output: stdout.trim() || undefined },
          });
          return;
        }

        resolve({
          success: false,
          error: {
            code: 'ECMD_FAILED',
            message: stderr.trim() || stdout.trim() || `Command exited with code ${code}`,
          },
        });
      });
    });
  }
}

export const customCommandsService = new CustomCommandsService();
