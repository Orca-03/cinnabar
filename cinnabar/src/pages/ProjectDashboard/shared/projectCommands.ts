import { invoke } from "@tauri-apps/api/core";
import type { ProjectData } from "./projectData";

/**
 * Utility (Projects). Asks the backend for the projects found in the Cinnabar folder.
 *
 * @remarks
 * Calls the Rust list command, which looks one level down in the Cinnabar folder in the home directory. A folder counts as a project when it has `.cinnabar/project-settings.json`. If that file cannot be read, the project is still listed with `readable` set to false.
 *
 * ### Relationships
 * - Used by: `useProjectsFromDisk`
 *
 * @returns The projects, sorted by name.
 */
export async function listProjects(): Promise<ProjectData[]> {
  return invoke<ProjectData[]>("list_projects");
}

export async function createProject(): Promise<string> {
  return invoke<string>("add_project");
}

/**
 * Utility (Projects). Asks the backend to move a project folder to the Recycle Bin.
 *
 * @remarks
 * Calls the Rust command `delete_project`, which refuses anything that is not a project folder directly inside the Cinnabar folder. The promise rejects with the command's error text, for example when a file in the project is open in another program.
 *
 * ### Relationships
 * - Used by: `useDeleteProject`
 *
 * @param path - The absolute path of the project folder.
 */
export async function deleteProject(path: string): Promise<void> {
  await invoke("delete_project", { path });
}
