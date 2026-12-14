// Standalone fallback for src/lib/commands
export interface StudioCommand {
  id: string;
  title: string;
  category?: string;
  prompt?: string;
  description?: string;
}

export const commands: StudioCommand[] = [];
export const studioCommands: StudioCommand[] = [];
export const defaultCommands: StudioCommand[] = [];

export function getCommands(): StudioCommand[] {
  return commands;
}

export default commands;
