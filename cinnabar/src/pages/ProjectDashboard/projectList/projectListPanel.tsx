import type { ProjectData } from "../shared/projectData";
import ProjectListToolbar from "./projectListToolbar";
import ProjectListItem from "./projectListItem";

/**
 * Component (Dashboard, list side). The side panel with the project list.
 *
 * @remarks
 * ### Description
 * A toolbar on top and a scrollable list of projects below it.
 *
 * ### Props
 * - `projects`: the projects to list (`ProjectData[]`).
 * - `selectedPath`: the path of the selected project.
 * - `onSelect`: function called with a project's path when it is clicked.
 * - `onDeleteProject`: function called with a project when its "Delete project" option is chosen.
 *
 * ### Implementation Logic
 * - A row is marked selected when its path equals `selectedPath`.
 * - Each row's `onSelect` is bound to its own path, so rows do not need to know about paths.
 * - The list is the only scrolling area, so the toolbar stays in view.
 *
 * ### Relationships
 * - Used by: `ProjectDashboard`
 * - Uses: `ProjectListToolbar`, `ProjectListItem`
 *
 * ### Current limitations
 * - Scroll container only, no infinite scroll yet.
 * - No empty state when there are no projects.
 */
export default function ProjectListPanel({
  projects,
  selectedPath,
  onSelect,
  onAdd,
  onReload,
  isBusy,
  onDeleteProject,
}: {
  projects: ProjectData[];
  selectedPath: string | null;
  onSelect: (path: string) => void;
  onAdd: () => void;
  onReload: () => void;
  isBusy: boolean;
  onDeleteProject: (project: ProjectData) => void;
}) {
  return (
    <aside className="w-72 shrink-0 bg-(--bg-dark) flex flex-col">
      <ProjectListToolbar onAdd={onAdd} onReload={onReload} isBusy={isBusy} />
      <ul className="flex-1 overflow-y-auto">
        {projects.map((project) => (
          <li key={project.path}>
            <ProjectListItem
              project={project}
              selected={project.path === selectedPath}
              onSelect={() => onSelect(project.path)}
              onDelete={() => onDeleteProject(project)}
            />
          </li>
        ))}
      </ul>
    </aside>
  );
}
