import { CustomCommand, ExecuteCommandResult } from './commands';
import { BatchOperationResult, DirectoryListingResult, FileEntry, FileOperationResult } from './file';
import { SearchFilesResult, SearchMaxDepth } from './search';


export interface IpcApi {
  
  readDirectory(directoryPath: string | null): Promise<FileOperationResult<DirectoryListingResult>>;

  
  createDirectory(parentPath: string, dirName: string): Promise<FileOperationResult<FileEntry>>;

  
  renameItem(itemPath: string, newName: string): Promise<FileOperationResult<FileEntry>>;

  
  deleteItem(itemPath: string): Promise<FileOperationResult<void>>;

  
  openItem(itemPath: string): Promise<FileOperationResult<void>>;

  
  revealItem(itemPath: string): Promise<FileOperationResult<void>>;

  
  copyItems(sourcePaths: string[], destDir: string): Promise<FileOperationResult<BatchOperationResult>>;

  
  moveItems(sourcePaths: string[], destDir: string): Promise<FileOperationResult<BatchOperationResult>>;

  
  getHomeDirectory(): Promise<FileOperationResult<string>>;

  
  searchFiles(
    query: string,
    rootPath: string,
    maxDepth?: SearchMaxDepth,
  ): Promise<FileOperationResult<SearchFilesResult>>;

  
  getCustomCommands(): Promise<FileOperationResult<CustomCommand[]>>;

  
  saveCustomCommands(commands: CustomCommand[]): Promise<FileOperationResult<CustomCommand[]>>;

  
  executeCustomCommand(
    commandId: string,
    filePaths: string[],
    cwd: string,
  ): Promise<FileOperationResult<ExecuteCommandResult>>;
}
