import { useCallback, useEffect, useRef, useState } from "react";
import { listProjects } from "./shared/projectCommands";
import type { ProjectData } from "./shared/projectTypes";

/**
 * Hook (Projects). Loads the projects found on disk and lets the page reload them.
 *
 * @remarks
 * ### Implementation Logic
 * - `projects` state: the latest list from the backend, empty until the first load finishes.
 * - `loading` state: true while a load is running.
 * - `loaded` state: true once a load has finished successfully, so callers can tell "still loading" from "no projects".
 * - `latestRequest` ref: numbers each load. A result is applied only if it belongs to the most recent load, so a slow older load cannot overwrite a newer one.
 * - `refresh()`: asks `listProjects()` for the list. Errors are logged to the console and the previous list is kept.
 * - An effect calls `refresh()` once when the page opens.
 *
 * ### Relationships
 * - Used by: `ProjectDashboard`
 * - Uses: `listProjects`
 *
 * ### Current limitations
 * - Errors are only logged to the console.
 * - There is no automatic reload when the window regains focus or when folders change on disk.
 *
 * @returns `projects` (the list), `loading` (whether a load is running), `loaded` (whether a load has finished), and `refresh` (loads the list again).
 */
export default function useProjects() {
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const latestRequest = useRef(0);

  const refresh = useCallback(async () => {
    const id = latestRequest.current + 1;
    latestRequest.current = id;
    setLoading(true);
    try {
      const list = await listProjects();
      if (id === latestRequest.current) {
        setProjects(list);
        setLoaded(true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      if (id === latestRequest.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { projects, loading, loaded, refresh };
}
