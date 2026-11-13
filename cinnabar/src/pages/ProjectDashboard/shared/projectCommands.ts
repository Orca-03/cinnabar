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
