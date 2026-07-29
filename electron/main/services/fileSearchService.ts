import fs from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { FileOperationResult } from 'shared/types/file';
import { SearchFilesResult, SearchMaxDepth, SearchResult } from 'shared/types/search';

const MAX_RESULTS = 500;

let fdAvailable: boolean | null = null;

async function checkFdAvailable(): Promise<boolean> {
  if (fdAvailable !== null) return fdAvailable;

  return new Promise((resolve) => {
    const proc = spawn('fd', ['--version'], { stdio: 'ignore' });
    proc.on('error', () => {
      fdAvailable = false;
      resolve(false);
    });
    proc.on('close', (code) => {
      fdAvailable = code === 0;
      resolve(fdAvailable);
    });
  });
}

function searchWithFd(
  query: string,
  rootPath: string,
  maxDepth: SearchMaxDepth,
): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const args = ['-H', '-i', '-t', 'f', '-t', 'd'];
    if (maxDepth !== null) {
      args.push('--max-depth', String(maxDepth));
    }
    args.push(query, rootPath);

    const proc = spawn('fd', args, { stdio: ['ignore', 'pipe', 'ignore'] });
    let stdout = '';

    proc.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString();
    });

    proc.on('error', reject);
    proc.on('close', (code) => {
      
      if (code === 0 || code === 1) {
        resolve(stdout.trim() ? stdout.trim().split('\n') : []);
      } else {
        reject(new Error(`fd exited with code ${code}`));
      }
    });
  });
}

async function searchRecursive(
  query: string,
  rootPath: string,
  results: string[],
  currentDepth: number,
  maxDepth: SearchMaxDepth,
): Promise<void> {
  if (results.length >= MAX_RESULTS) return;

  let entries;
  try {
    entries = await fs.readdir(rootPath, { withFileTypes: true });
  } catch {
    return;
  }

  const lowerQuery = query.toLowerCase();

  for (const entry of entries) {
    if (results.length >= MAX_RESULTS) return;

    const fullPath = path.join(rootPath, entry.name);
    if (entry.name.toLowerCase().includes(lowerQuery)) {
      results.push(fullPath);
    }

    if (entry.isDirectory() && (maxDepth === null || currentDepth < maxDepth)) {
      await searchRecursive(query, fullPath, results, currentDepth + 1, maxDepth);
    }
  }
}

async function toSearchResults(
  paths: string[],
  rootPath: string,
): Promise<SearchResult[]> {
  const results: SearchResult[] = [];

  for (const filePath of paths.slice(0, MAX_RESULTS)) {
    try {
      const stat = await fs.stat(filePath);
      results.push({
        name: path.basename(filePath),
        path: filePath,
        relativePath: path.relative(rootPath, filePath) || path.basename(filePath),
        isDirectory: stat.isDirectory(),
      });
    } catch {
      continue;
    }
  }

  return results;
}

export class FileSearchService {
  async searchFiles(
    query: string,
    rootPath: string,
    maxDepth: SearchMaxDepth = null,
  ): Promise<FileOperationResult<SearchFilesResult>> {
    const trimmed = query.trim();
    if (!trimmed) {
      return {
        success: true,
        data: { results: [], usedFd: false, truncated: false },
      };
    }

    const resolvedRoot = path.resolve(rootPath);

    try {
      const stat = await fs.stat(resolvedRoot);
      if (!stat.isDirectory()) {
        return {
          success: false,
          error: {
            code: 'ENOTDIR',
            message: `Search root is not a directory: ${resolvedRoot}`,
          },
        };
      }
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: 'ENOENT',
          message: error.message || `Directory not found: ${resolvedRoot}`,
        },
      };
    }

    try {
      const useFd = await checkFdAvailable();
      let paths: string[] = [];
      let truncated = false;

      if (useFd) {
        paths = await searchWithFd(trimmed, resolvedRoot, maxDepth);
        truncated = paths.length > MAX_RESULTS;
        paths = paths.slice(0, MAX_RESULTS);
      } else {
        await searchRecursive(trimmed, resolvedRoot, paths, 0, maxDepth);
        truncated = paths.length >= MAX_RESULTS;
      }

      const results = await toSearchResults(paths, resolvedRoot);

      return {
        success: true,
        data: { results, usedFd: useFd, truncated },
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: 'ESEARCH',
          message: error.message || 'File search failed.',
        },
      };
    }
  }
}

export const fileSearchService = new FileSearchService();
