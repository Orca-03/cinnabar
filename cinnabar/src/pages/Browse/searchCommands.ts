import { invoke } from "@tauri-apps/api/core";

export type SearchKind = "entry" | "file";
export type SearchFilter = { kind?: SearchKind; appearsIn?: string; appearsWith?: string };
export type SearchHit = { id: string; kind: SearchKind; title: string; score: number; matchedTerms: string[] };

/** Builds the in-memory index for a project. Returns how many documents it holds. */
export async function reloadSearchIndex(projectPath: string): Promise<number> {
  return invoke<number>("reload_search_index", { projectPath });
}

export async function searchProject(projectPath: string, query: string, filter: SearchFilter): Promise<SearchHit[]> {
  return invoke<SearchHit[]>("search_project", { projectPath, query, filter });
}

/** Searches the entries and returns the project files they appear in. */
export async function searchProjectFiles(projectPath: string, query: string, filter: SearchFilter): Promise<SearchHit[]> {
  return invoke<SearchHit[]>("search_project_files", { projectPath, query, filter });
}