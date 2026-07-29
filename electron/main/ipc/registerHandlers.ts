import { registerFileHandlers } from './handlers/fileHandlers';
import { registerOsHandlers } from './handlers/osHandlers';
import { registerSearchHandlers } from './handlers/searchHandlers';
import { registerCommandHandlers } from './handlers/commandHandlers';


export function registerIpcHandlers(): void {
  registerFileHandlers();
  registerOsHandlers();
  registerSearchHandlers();
  registerCommandHandlers();
}
