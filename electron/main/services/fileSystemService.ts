import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { 
  FileEntry, 
  DirectoryListingResult, 
  FileOperationResult,
  BatchOperationResult,
} from 'shared/types/file';


export class FileSystemService {
  
  getHomePath(): string {
    return os.homedir();
  }

  
  async readDirectory(dirPath: string | null): Promise<FileOperationResult<DirectoryListingResult>> {
    try {
      const resolvedPath = dirPath ? path.resolve(dirPath) : this.getHomePath();
      
      
      const stat = await fs.stat(resolvedPath);
      if (!stat.isDirectory()) {
        return {
          success: false,
          error: {
            code: 'ENOTDIR',
            message: `Path is not a directory: ${resolvedPath}`,
          },
        };
      }

      const files = await fs.readdir(resolvedPath, { withFileTypes: true });
      const entries: FileEntry[] = [];

      for (const file of files) {
        const fullPath = path.join(resolvedPath, file.name);
        try {
          const fileStat = await fs.stat(fullPath);
          entries.push({
            name: file.name,
            path: fullPath,
            isDirectory: file.isDirectory(),
            size: file.isDirectory() ? 0 : fileStat.size,
            createdAt: fileStat.birthtimeMs,
            modifiedAt: fileStat.mtimeMs,
            extension: file.isDirectory() ? '' : path.extname(file.name),
          });
        } catch (statErr) {
          
          continue;
        }
      }

      
      const parent = path.dirname(resolvedPath);
      const parentPath = parent === resolvedPath ? null : parent;

      const platform = process.platform === 'win32' ? 'win32' : process.platform === 'darwin' ? 'darwin' : 'linux';

      return {
        success: true,
        data: {
          currentPath: resolvedPath,
          parentPath,
          entries,
          platform,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.code || 'EREADDIR',
          message: error.message || 'Failed to read directory',
        },
      };
    }
  }

  
  async createDirectory(parentPath: string, dirName: string): Promise<FileOperationResult<FileEntry>> {
    try {
      const fullPath = path.join(parentPath, dirName);
      await fs.mkdir(fullPath, { recursive: false });
      
      const stat = await fs.stat(fullPath);
      return {
        success: true,
        data: {
          name: dirName,
          path: fullPath,
          isDirectory: true,
          size: 0,
          createdAt: stat.birthtimeMs,
          modifiedAt: stat.mtimeMs,
          extension: '',
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.code || 'EMKDIR',
          message: error.message || 'Failed to create directory',
        },
      };
    }
  }

  
  async renameItem(itemPath: string, newName: string): Promise<FileOperationResult<FileEntry>> {
    try {
      const parentDir = path.dirname(itemPath);
      const newPath = path.join(parentDir, newName);
      
      await fs.rename(itemPath, newPath);
      const stat = await fs.stat(newPath);
      
      return {
        success: true,
        data: {
          name: newName,
          path: newPath,
          isDirectory: stat.isDirectory(),
          size: stat.isDirectory() ? 0 : stat.size,
          createdAt: stat.birthtimeMs,
          modifiedAt: stat.mtimeMs,
          extension: stat.isDirectory() ? '' : path.extname(newName),
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.code || 'ERENAME',
          message: error.message || 'Failed to rename item',
        },
      };
    }
  }

  
  async deleteItem(itemPath: string): Promise<FileOperationResult<void>> {
    try {
      await fs.rm(itemPath, { recursive: true, force: true });
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.code || 'EDELETE',
          message: error.message || 'Failed to delete item',
        },
      };
    }
  }
  
  async copyItems(sourcePaths: string[], destDir: string): Promise<FileOperationResult<BatchOperationResult>> {
    const failures: BatchOperationResult['failures'] = [];

    for (const src of sourcePaths) {
      try {
        const baseName = path.basename(src);
        const dest = await this._resolveConflict(destDir, baseName);
        await fs.cp(src, dest, { recursive: true });
      } catch (err: any) {
        failures.push({ path: src, message: err.message ?? 'Copy failed' });
      }
    }

    return {
      success: failures.length === 0,
      data: { total: sourcePaths.length, succeeded: sourcePaths.length - failures.length, failures },
      ...(failures.length > 0 && {
        error: {
          code: 'ECOPY_PARTIAL',
          message: `${failures.length} of ${sourcePaths.length} item(s) failed to copy.`,
        },
      }),
    };
  }

  
  async moveItems(sourcePaths: string[], destDir: string): Promise<FileOperationResult<BatchOperationResult>> {
    const failures: BatchOperationResult['failures'] = [];

    for (const src of sourcePaths) {
      try {
        const baseName = path.basename(src);
        const dest = await this._resolveConflict(destDir, baseName);
        try {
          await fs.rename(src, dest);
        } catch (renameErr: any) {
          if (renameErr.code === 'EXDEV') {
            
            await fs.cp(src, dest, { recursive: true });
            await fs.rm(src, { recursive: true, force: true });
          } else {
            throw renameErr;
          }
        }
      } catch (err: any) {
        failures.push({ path: src, message: err.message ?? 'Move failed' });
      }
    }

    return {
      success: failures.length === 0,
      data: { total: sourcePaths.length, succeeded: sourcePaths.length - failures.length, failures },
      ...(failures.length > 0 && {
        error: {
          code: 'EMOVE_PARTIAL',
          message: `${failures.length} of ${sourcePaths.length} item(s) failed to move.`,
        },
      }),
    };
  }

  
  private async _resolveConflict(destDir: string, baseName: string): Promise<string> {
    const ext = path.extname(baseName);
    const nameWithoutExt = path.basename(baseName, ext);
    let candidate = path.join(destDir, baseName);
    let counter = 2;
    while (true) {
      try {
        await fs.access(candidate);
        
        candidate = path.join(destDir, `${nameWithoutExt} (${counter})${ext}`);
        counter++;
      } catch {
        
        return candidate;
      }
    }
  }
}
export const fileSystemService = new FileSystemService();
