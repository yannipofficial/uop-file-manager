import { contextBridge, ipcRenderer } from 'electron';
import { IpcChannels } from '../main/ipc/channels';
import { IpcApi } from 'shared/types/ipc';


const api: IpcApi = {
  readDirectory: (directoryPath) => 
    ipcRenderer.invoke(IpcChannels.READ_DIRECTORY, directoryPath),
    
  createDirectory: (parentPath, dirName) => 
    ipcRenderer.invoke(IpcChannels.CREATE_DIRECTORY, parentPath, dirName),
    
  renameItem: (itemPath, newName) => 
    ipcRenderer.invoke(IpcChannels.RENAME_ITEM, itemPath, newName),
    
  deleteItem: (itemPath) => 
    ipcRenderer.invoke(IpcChannels.DELETE_ITEM, itemPath),
    
  openItem: (itemPath) => 
    ipcRenderer.invoke(IpcChannels.OPEN_ITEM, itemPath),
    
  revealItem: (itemPath) => 
    ipcRenderer.invoke(IpcChannels.REVEAL_ITEM, itemPath),
    
  copyItems: (sourcePaths, destDir) =>
    ipcRenderer.invoke(IpcChannels.COPY_ITEMS, sourcePaths, destDir),

  moveItems: (sourcePaths, destDir) =>
    ipcRenderer.invoke(IpcChannels.MOVE_ITEMS, sourcePaths, destDir),

  getHomeDirectory: () => 
    ipcRenderer.invoke(IpcChannels.GET_HOME_DIRECTORY),

  searchFiles: (query, rootPath, maxDepth = null) =>
    ipcRenderer.invoke(IpcChannels.SEARCH_FILES, query, rootPath, maxDepth),

  getCustomCommands: () =>
    ipcRenderer.invoke(IpcChannels.GET_CUSTOM_COMMANDS),

  saveCustomCommands: (commands) =>
    ipcRenderer.invoke(IpcChannels.SAVE_CUSTOM_COMMANDS, commands),

  executeCustomCommand: (commandId, filePaths, cwd) =>
    ipcRenderer.invoke(IpcChannels.EXECUTE_CUSTOM_COMMAND, commandId, filePaths, cwd),
};

contextBridge.exposeInMainWorld('api', api);
