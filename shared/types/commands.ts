
export interface CustomCommand {
  id: string;
  name: string;
  command: string;
}

export interface ExecuteCommandResult {
  output?: string;
}
