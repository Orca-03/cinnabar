import { invoke } from "@tauri-apps/api/core";

export async function listEntryFiles(projectPath: string): Promise<string[]> {
  return invoke<string[]>("list_entry_files", { projectPath });
}

export async function readEntryFile(projectPath: string, entryName: string): Promise<string> {
  return invoke<string>("read_entry_file", { projectPath, entryName });
}