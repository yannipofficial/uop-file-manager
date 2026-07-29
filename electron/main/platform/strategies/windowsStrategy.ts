import { shell } from 'electron';
import { exec } from 'child_process';
import { promisify } from 'util';
import { IPlatformCommandStrategy } from '../commandStrategy';

const execPromise = promisify(exec);


export class WindowsCommandStrategy implements IPlatformCommandStrategy {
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
      
      const driveLetter = path.substring(0, 2); 
      const cmd = `powershell.exe -Command "Get-CimInstance -ClassName Win32_LogicalDisk | Where-Object DeviceID -eq '${driveLetter}' | Select-Object FreeSpace, Size | ConvertTo-Json"`;
      
      const { stdout } = await execPromise(cmd);
      const data = JSON.parse(stdout);
      
      const free = data ? Number(data.FreeSpace) : 0;
      const total = data ? Number(data.Size) : 0;

      return {
        free,
        total,
        output: `Drive ${driveLetter} - Free: ${(free / (1024 * 1024 * 1024)).toFixed(2)} GB, Total: ${(total / (1024 * 1024 * 1024)).toFixed(2)} GB`,
      };
    } catch (err: any) {
      return {
        free: 0,
        total: 0,
        output: `Windows disk space retrieval failed: ${err.message}`,
      };
    }
  }
}
