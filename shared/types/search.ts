
export type SearchMaxDepth = number | null;

export const SEARCH_DEPTH_OPTIONS: ReadonlyArray<{ label: string; value: SearchMaxDepth }> = [
  { label: '1 level', value: 1 },
  { label: '2 levels', value: 2 },
  { label: '3 levels', value: 3 },
  { label: 'All', value: null },
];


export interface SearchResult {
  name: string;
  path: string;
  relativePath: string;
  isDirectory: boolean;
}

export interface SearchFilesResult {
  results: SearchResult[];
  
  usedFd: boolean;
  
  truncated: boolean;
}
