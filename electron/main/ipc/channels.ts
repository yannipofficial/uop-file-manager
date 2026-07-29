
export const IpcChannels = {
  READ_DIRECTORY: 'read-directory',
  CREATE_DIRECTORY: 'create-directory',
  RENAME_ITEM: 'rename-item',
  DELETE_ITEM: 'delete-item',
  COPY_ITEMS: 'copy-items',
  MOVE_ITEMS: 'move-items',
  OPEN_ITEM: 'open-item',
  REVEAL_ITEM: 'reveal-item',
  GET_HOME_DIRECTORY: 'get-home-directory',
  SEARCH_FILES: 'search-files',
  GET_CUSTOM_COMMANDS: 'get-custom-commands',
  SAVE_CUSTOM_COMMANDS: 'save-custom-commands',
  EXECUTE_CUSTOM_COMMAND: 'execute-custom-command',
} as const;

export type IpcChannelType = typeof IpcChannels[keyof typeof IpcChannels];
