import { PlatformCommandFactory } from '../platform/platformCommandFactory';
import { FileOperationResult } from 'shared/types/file';


export class PlatformService {
  
  async openPath(path: string): Promise<FileOperationResult<void>> {
    try {
      const strategy = PlatformCommandFactory.getStrategy();
      await strategy.openItem(path);
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: 'EPLATFORM_OPEN',
          message: error.message || 'Failed to open item via default system application.',
        },
      };
    }
  }

  
  async revealPath(path: string): Promise<FileOperationResult<void>> {
    try {
      const strategy = PlatformCommandFactory.getStrategy();
      await strategy.revealItem(path);
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: 'EPLATFORM_REVEAL',
          message: error.message || 'Failed to reveal item in explorer.',
        },
      };
    }
  }

  
  async getDiskUsage(path: string): Promise<FileOperationResult<{ free: number; total: number; output: string }>> {
    try {
      const strategy = PlatformCommandFactory.getStrategy();
      const data = await strategy.getDiskUsage(path);
      return { success: true, data };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: 'EPLATFORM_DISK',
          message: error.message || 'Failed to query disk metrics.',
        },
      };
    }
  }
}
export const platformService = new PlatformService();
