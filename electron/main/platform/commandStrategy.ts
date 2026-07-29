export interface IPlatformCommandStrategy {
  openItem(itemPath: string): Promise<void>;
  revealItem(itemPath: string): Promise<void>;
  getDiskUsage(path: string): Promise<{ free: number; total: number; output: string }>;
}

