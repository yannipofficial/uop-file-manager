import { IPlatformCommandStrategy } from './commandStrategy';
import { WindowsCommandStrategy } from './strategies/windowsStrategy';
import { MacosStrategy } from './strategies/macosStrategy';
import { LinuxStrategy } from './strategies/linuxStrategy';


export class PlatformCommandFactory {
  private static strategyInstance: IPlatformCommandStrategy | null = null;

  
  static getStrategy(): IPlatformCommandStrategy {
    if (this.strategyInstance) {
      return this.strategyInstance;
    }

    const platform = process.platform;
    switch (platform) {
      case 'win32':
        this.strategyInstance = new WindowsCommandStrategy();
        break;
      case 'darwin':
        this.strategyInstance = new MacosStrategy();
        break;
      default:
        this.strategyInstance = new LinuxStrategy();
        break;
    }

    return this.strategyInstance;
  }
}
