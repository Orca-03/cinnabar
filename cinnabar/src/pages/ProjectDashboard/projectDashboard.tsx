import useProjectDashboard from "./hooks/useProjectDashboard";
import ProjectListPanel from "./projectList/projectListPanel";
import ProjectBanner from "./projectDetail/projectBanner";
import DashboardTabs from "./projectDetail/dashboardTabs";
import PendingCard from "./projectDetail/pendingCard";
import ConfirmDialog from "../../components/confirmDialog";

/**
 * Component (Projects, page root). The Projects page: a project list on the left and the selected project's overview on the right.
 *
 * @remarks
 * ### Description
 * - Left: `ProjectListPanel`, listing the projects found on disk.
 * - Right: `ProjectBanner`, `ProjectSectionBar`, `PendingCard` and the Index button for the selected project, or a message when none is selected. A confirmation dialog appears when a project's "Delete project" option is chosen.
 *
 * ### Props
 * - `onIndex`: function called when the Index button is clicked. The parent decides where it leads.
 *
 * ### Implementation Logic
 * - All behavior comes from `useProjectDashboard()`. The page only passes its values to the components.
 * - `ProjectBanner` receives `key={selectedProject.path}`, so its cover image resets when another project is selected.
 * - `onIndex` goes straight to the Index button, because this page renders it itself.
 *
 * ### Relationships
 * - Used by: `App` (when the Projects tab is active)
 * - Uses: `ProjectListPanel`, `ProjectBanner`, `ProjectSectionBar`, `PendingCard`, `useProjectDashboard`, `ConfirmDialog`
 *
 * ### Current limitations
 * - The Pending card shows zeros, because nothing produces pending counts yet.
 * - The cover image is not saved and resets when the page unmounts.
 */
export default function ProjectDashboard({ onIndex }: { onIndex: () => void }) {
  const { projects, selectedPath, selectedProject, pendingSummary, isBusy, selectProject, addProject, requestDelete, projectToDelete, isDeleting, deleteErrorMessage, confirmDelete, cancelDelete, reloadProjects } = useProjectDashboard();

  return (
    <div className="absolute inset-0 flex">
      <ProjectListPanel
        projects={projects}
        selectedPath={selectedPath}
        onSelect={selectProject}
        onAdd={addProject}
        onReload={reloadProjects}
        isBusy={isBusy}
        onDeleteProject={requestDelete}
      />
      <div className="flex-1 overflow-y-auto">
        {selectedProject ? (
          <>
            <ProjectBanner key={selectedProject.path} title={selectedProject.name} />
            <DashboardTabs />
            <PendingCard lastModified={selectedProject.lastModified} pending={pendingSummary} />
            <div className="flex justify-center py-8">
              <button
                type="button"
                onClick={onIndex}
                className="text-4xl px-6 py-2 rounded cursor-pointer card hover:bg-(--bg-light) hover:text-(color:--primary)"
              >
                Index Files ➤
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-(color:--text-muted)">
            Select a project, or click + to create one.
          </div>
        )}
      </div>
      {projectToDelete && (
        <ConfirmDialog
          title="Delete project"
          message={`Are you sure you want to delete "${projectToDelete.name}" ?`} 
          confirmLabel="Delete"
          isBusy={isDeleting}
          errorMessage={deleteErrorMessage}
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
        />
      )}
    </div>
  );
}

