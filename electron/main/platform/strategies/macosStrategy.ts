import { shell } from 'electron';
import { exec } from 'child_process';
import { promisify } from 'util';
import { IPlatformCommandStrategy } from '../commandStrategy';

const execPromise = promisify(exec);


export class MacosStrategy implements IPlatformCommandStrategy {
  async openItem(itemPath: string): Promise<void> {
    const error = await shell.openPath(itemPath);
    if (error) {
      throw new Error(`Failed to open path: ${error}`);
    }
  }

  async revealItem(itemPath: string): Promise<void> {
    shell.showItemInFolder(itemPath);
  }

  async getDiskUsage(path: string): Promise<{ free: number; total: number; output: string }> {
    try {
      
      const { stdout } = await execPromise(`df -P "${path}"`);
      const lines = stdout.trim().split('\n');
      
      if (lines.length < 2) {
        throw new Error('Unexpected df output format');
      }

      
      const parts = lines[1].split(/\s+/);
      
      
      const totalKB = parseInt(parts[1], 10);
      const freeKB = parseInt(parts[3], 10);

      const total = totalKB * 1024;
      const free = freeKB * 1024;

      return {
        free,
        total,
        output: `macOS Disk - Free: ${(free / (1024 * 1024 * 1024)).toFixed(2)} GB, Total: ${(total / (1024 * 1024 * 1024)).toFixed(2)} GB`,
      };
    } catch (err: any) {
      return {
        free: 0,
        total: 0,
        output: `macOS disk space retrieval failed: ${err.message}`,
      };
    }
  }
}
