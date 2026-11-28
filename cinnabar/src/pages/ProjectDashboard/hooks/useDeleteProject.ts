import { useState } from "react";
import { deleteProject } from "../shared/projectCommands"; 
import type { ProjectData } from "../shared/projectData";

/** Turns whatever was thrown into text for the dialog. */
function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Hook (Projects). Holds the state of the delete confirmation and runs the delete.
 *
 * @remarks
 * ### Implementation Logic
 * - `projectToDelete` state: the project the dialog is asking about, or null when no dialog is open.
 * - `isDeleting` state: true while the delete is running.
 * - `deleteErrorMessage` state: the text of the last failed delete, or null.
 * - `requestDelete()`: opens the dialog for a project and clears any earlier error.
 * - `cancelDelete()`: closes the dialog and clears the error. It does nothing while a delete is running.
 * - `confirmDelete()`: calls `deleteProject()`. On success it closes the dialog. On failure it keeps the dialog open and stores the error text. In both cases it then reloads the list, so the page shows what is really on disk. If the deleted project was the active one, the stale-selection check in `useProjectDashboard` clears the selection after the reload.
 * - `errorText()` (internal): turns a thrown value into text.
 *
 * ### Relationships
 * - Used by: `useProjectDashboard`
 * - Uses: `deleteProject`
 *
 * ### Current limitations
 * - If a delete fails halfway (for example a file is open in another program), the folder may be left in either state. The reload shows which.
 *
 * @param reloadProjects - Reloads the project list. Called after every delete attempt.
 * @returns `projectToDelete`, `isDeleting`, `deleteErrorMessage`, `requestDelete`, `confirmDelete` and `cancelDelete`.
 */
export default function useDeleteProject(reloadProjects: () => Promise<void>) {
  const [projectToDelete, setProjectToDelete] = useState<ProjectData | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteErrorMessage, setDeleteErrorMessage] = useState<string | null>(null);

  function requestDelete(project: ProjectData) {
    setDeleteErrorMessage(null);
    setProjectToDelete(project);
  }

  function cancelDelete() {
    if (isDeleting) return;
    setProjectToDelete(null);
    setDeleteErrorMessage(null);
  }

  async function confirmDelete() {
    if (projectToDelete === null || isDeleting) return;
    setIsDeleting(true);
    setDeleteErrorMessage(null);
    try {
      await deleteProject(projectToDelete.path);
      setProjectToDelete(null);
    } catch (error) {
      setDeleteErrorMessage(errorText(error));
    } finally {
      setIsDeleting(false);
    }
    await reloadProjects();
  }

  return {
    projectToDelete,
    isDeleting,
    deleteErrorMessage,
    requestDelete,
    confirmDelete,
    cancelDelete,
  };
}
