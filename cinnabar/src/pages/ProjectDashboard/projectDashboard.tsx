import { useEffect, useState } from "react";
import { useActiveProject } from "../../context/activeProjectContext";
import useProjects from "./useProjects";
import { createProject } from "./shared/projectCommands";
import { emptyPendingSummary } from "./shared/pending";
import ProjectListPanel from "./projectList/projectListPanel";
import ProjectBanner from "./projectDetail/projectBanner";
import DashboardTabs from "./projectDetail/dashboardTabs";
import PendingCard from "./projectDetail/pendingCard";
import NoProjectSelectedMessage from "./projectDetail/noProjectSelectedMessage";

/**
 * Component (Projects, page root). The Projects page: a project list on the left and the selected project's overview on the right.
 *
 * @remarks
 * ### Description
 * - Left: `ProjectListPanel`, listing the projects found on disk.
 * - Right: `ProjectBanner`, `DashboardTabs`, `PendingCard` and the Index button for the selected project, or a message when none is selected.
 *
 * ### Props
 * - `onIndex`: function called when the Index button is clicked. The parent decides where it leads.
 *
 * ### Implementation Logic
 * - `useProjects()` supplies the list, its loading state and `refresh()`.
 * - The selected project comes from the active project context. Only a readable project can be selected.
 * - `creating` state: true while a project is being created.
 * - `handleAddProject()`: creates a project, reloads the list, then selects the new project.
 * - An effect clears the selection when the list has loaded and the active project is not in it anymore.
 * - `ProjectBanner` receives `key={selected.path}`, so its cover image resets when another project is selected.
 * - `onIndex` goes straight to the Index button, because this page renders it itself.
 *
 * ### Relationships
 * - Used by: `App` (when the Projects tab is active)
 * - Uses: `ProjectListPanel`, `ProjectBanner`, `DashboardTabs`, `PendingCard`, `useProjects`, `useActiveProject`, `createProject`
 *
 * ### Current limitations
 * - The Pending card shows zeros, because nothing produces pending counts yet.
 * - The cover image is not saved and resets when the page unmounts.
 * - Errors are only logged to the console.
 */
export default function ProjectDashboard({ onIndex }: { onIndex: () => void }) {
  const { activeProjectPath, selectProject, clearProject } = useActiveProject();
  const { projects, loading, loaded, refresh } = useProjects();
  const [creating, setCreating] = useState(false);

  const busy = loading || creating;
  const selected = projects.find(
    (p) => p.path === activeProjectPath && p.readable,
  );

  const handleAddProject = async () => {
    setCreating(true);
    try {
      const path = await createProject();
      await refresh();
      selectProject(path);
    } catch (error) {
      console.error(error);
    } finally {
      setCreating(false);
    }
  };

  useEffect(() => {
    if (loaded && activeProjectPath !== null) {
      const exists = projects.some(
        (p) => p.path === activeProjectPath && p.readable,
      );
      if (!exists) clearProject();
    }
  }, [loaded, projects, activeProjectPath, clearProject]);

  return (
    <div className="absolute inset-0 flex">
      <ProjectListPanel
        projects={projects}
        selectedPath={activeProjectPath}
        onSelect={selectProject}
        onAdd={handleAddProject}
        onReload={refresh}
        busy={busy}
      />
      <div className="flex-1 overflow-y-auto">
        {selected ? (
          <>
            <ProjectBanner key={selected.path} title={selected.name} />
            <DashboardTabs />
            <PendingCard lastModified={selected.lastModified} pending={emptyPendingSummary()} />
            <div className="flex justify-center py-8">
              <button
                type="button"
                onClick={onIndex}
                className="text-4xl px-6 py-2 rounded cursor-pointer hover:bg-(--bg-light) hover:text-(color:--primary)"
              >
                Index
              </button>
            </div>
          </>
        ) : (
          <NoProjectSelectedMessage />
        )}
      </div>
    </div>
  );
}

