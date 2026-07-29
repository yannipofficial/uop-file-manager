
export interface FileEntry {
  name: string;
  path: string;
  isDirectory: boolean;
  size: number; 
  createdAt: number; 
  modifiedAt: number; 
  extension: string;
}


export interface DirectoryListingResult {
  currentPath: string;
  parentPath: string | null;
  entries: FileEntry[];
  platform: 'win32' | 'darwin' | 'linux';
}


export interface AppError {
  code: string;
  message: string;
  details?: string;
}


export interface FileOperationResult<T = void> {
  success: boolean;
  data?: T;
  error?: AppError;
}


export type ClipboardOperation = 'copy' | 'cut';


export interface BatchOperationResult {
  
  total: number;
  
  succeeded: number;
  
  failures: Array<{ path: string; message: string }>;
}
