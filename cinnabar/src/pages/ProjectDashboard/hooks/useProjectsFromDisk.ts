import { useCallback, useEffect, useRef, useState } from "react";
import { listProjects } from "../shared/projectCommands";
import type { ProjectData } from "../shared/projectData";

/**
 * Hook (Projects). Loads the projects found on disk and lets callers reload them.
 *
 * @remarks
 * ### Implementation Logic
 * - `projects` state: the latest list from the backend, empty until the first load finishes.
 * - `isLoading` state: true while a load is running.
 * - `hasLoaded` state: true once a load has finished successfully, so callers can tell "still loading" from "no projects".
 * - `latestRequest` ref: numbers each load. A result is applied only if it belongs to the most recent load, so a slow older load cannot overwrite a newer one.
 * - `reloadProjects()`: asks `listProjects()` for the list. Errors are logged to the console and the previous list is kept.
 * - An effect calls `reloadProjects()` once when the page opens.
 *
 * ### Relationships
 * - Used by: `useProjectDashboard`
 * - Uses: `listProjects`
 *
 * ### Current limitations
 * - Errors are only logged to the console.
 * - If the first load fails, `hasLoaded` stays false, so callers cannot tell a failed load from one that is still running.
 * - There is no automatic reload when the window regains focus or when folders change on disk.
 *
 * @returns `projects` (the list), `isLoading` (whether a load is running), `hasLoaded` (whether a load has finished) and `reloadProjects` (loads the list again).
 */
export default function useProjectsFromDisk() {
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const latestRequest = useRef(0);

  const reloadProjects = useCallback(async () => {
    const id = latestRequest.current + 1;
    latestRequest.current = id;
    setIsLoading(true);
    try {
      const list = await listProjects();
      if (id === latestRequest.current) {
        setProjects(list);
        setHasLoaded(true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      if (id === latestRequest.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    reloadProjects();
  }, [reloadProjects]);

  return { projects, isLoading, hasLoaded, reloadProjects };
}
