import { useEffect, useState } from "react";
import { useActiveProject } from "../../context/activeProjectContext";
import { emptyPendingSummary } from "./shared/pending";
import { createProject } from "./shared/projectCommands";
import type { ProjectData } from "./shared/projectData";
import useDeleteProject from "./useDeleteProject";
import useProjectsFromDisk from "./useProjectsFromDisk";

/** Clears the active project when the list has loaded and the project is no longer in it. */
function useClearStaleSelection(projects: ProjectData[], hasLoaded: boolean) {
  const { activeProjectPath, clearProject } = useActiveProject();

  useEffect(() => {
    if (!hasLoaded || activeProjectPath === null) return;
    const stillListed = projects.some(
      (project) => project.path === activeProjectPath && project.readable,
    );
    if (!stillListed) clearProject();
  }, [hasLoaded, projects, activeProjectPath, clearProject]);
}

/**
 * Hook (Projects). The controller of the Projects page: combines the project list with the active project and the add action.
 *
 * @remarks
 * ### Implementation Logic
 * - `useProjectsFromDisk()` supplies the list from disk, its loading state and `reloadProjects()`.
 * - `useActiveProject()` supplies the active project's path and the function that changes it.
 * - `isCreating` state: true while a project is being created.
 * - `selectedProject`: the readable project whose path is the active path, or undefined. An unreadable project cannot be selected.
 * - `addProject()`: creates a project, reloads the list, then selects the new project. Errors are logged to the console.
 * - `useClearStaleSelection()` (internal): clears the active project when the list has loaded and the project is no longer in it. It waits for `hasLoaded`, so the selection is not cleared before the first list arrives.
 * - `pendingSummary`: a placeholder from `emptyPendingSummary()` until the backend sends real counts.
 * - `isBusy`: true while loading, creating or deleting, so the toolbar can disable its buttons.
 * - `useDeleteProject(reloadProjects)` supplies the state and actions of the delete dialog. It receives the reload function, so the list is reloaded after every delete attempt.
 *
 * ### Relationships
 * - Used by: `ProjectDashboard`
 * - Uses: `useProjectsFromDisk`, `useActiveProject`, `createProject`, `emptyPendingSummary`, `useDeleteProject`
 *
 * ### Current limitations
 * - Errors are only logged to the console.
 * - A second `addProject()` call is only prevented by the disabled button.
 *
 * @returns `projects`, `selectedPath`, `selectedProject`, `pendingSummary`, `isBusy`, `selectProject`, `addProject`, `projectToDelete`, `isDeleting`, `deleteErrorMessage`, `requestDelete`, `confirmDelete`, `cancelDelete` and `reloadProjects`.
 */
export default function useProjectDashboard() {
  const { projects, isLoading, hasLoaded, reloadProjects } = useProjectsFromDisk();
  const { projectToDelete, isDeleting, deleteErrorMessage, requestDelete, confirmDelete, cancelDelete } = useDeleteProject(reloadProjects);
  const { activeProjectPath, selectProject } = useActiveProject();
  const [isCreating, setIsCreating] = useState(false);

  useClearStaleSelection(projects, hasLoaded);

  const selectedProject = projects.find(
    (project) => project.path === activeProjectPath && project.readable,
  );

  async function addProject() {
    setIsCreating(true);
    try {
      const path = await createProject();
      await reloadProjects();
      selectProject(path);
    } catch (error) {
      console.error(error);
    } finally {
      setIsCreating(false);
    }
  }

  return {
    projects,
    selectedPath: activeProjectPath,
    selectedProject,
    pendingSummary: emptyPendingSummary(),
    isBusy: isLoading || isCreating || isDeleting,
    selectProject,
    addProject,
    requestDelete,
    projectToDelete,
    isDeleting,
    deleteErrorMessage,
    confirmDelete,
    cancelDelete,
    reloadProjects,
  };
}
