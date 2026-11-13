import { formatLocalDate } from "../../../shared/formatLocalDate";
import type { ProjectData } from "../shared/projectData";

import IconButton from "../../../components/iconButton";
import useContextMenuState from "../../../shared/useContextMenuState";
import ProjectContextMenu from "./projectContextMenu";

/**
 * Component (Dashboard, list side). One selectable project row.
 *
 * @remarks
 * ### Description
 * Shows the project name with its last modified date and pending count. Clicking the text selects the project. The kebab (⋮) button sits beside it.
 *
 * ### Props
 * - `project`: the project data (`ProjectData`).
 * - `selected`: whether this row is the selected project.
 * - `onSelect`: function called when the row is clicked.
 * - `onDelete`: function called when "Delete project" is chosen from the row's menu.
 *
 * ### Implementation Logic
 * - The select button and the kebab button are siblings, because a button cannot contain another button.
 * - The selected row has a lighter background and a primary-colored left border, so it stays distinct from a hovered row.
 * - `useContextMenuState()` supplies the menu's position and the function that opens it. The kebab button opens the menu under itself.
 *
 * ### Relationships
 * - Used by: `ProjectListPanel`
 * - Uses: `ProjectMeta`, `IconButton`, `ProjectContextMenu`, `useContextMenuState`
 *
 * ### Current limitations
 * - Choosing "Delete project" only logs the project's name for now.
 */
export default function ProjectListItem({
  project,
  selected,
  onSelect,
  onDelete,
}: {
  project: ProjectData;
  selected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const { menuProps, openBelow } = useContextMenuState();

  return (
    <div
      className={`flex items-center border-l-2 ${
        selected
          ? "bg-(--bg-light) border-(color:--primary)"
          : project.readable
          ? "border-transparent hover:bg-(--bg-light)"
          : "border-transparent"
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        disabled={!project.readable}
        aria-current={selected ? "true" : undefined}
        className={`flex-1 text-left p-3 ${project.readable ? "cursor-pointer" : "cursor-not-allowed opacity-60"}`}
      >
        <div className="font-medium">{project.name}</div>
        <div className="text-xs text-(color:--text-muted)">
          {project.readable ? (
            <div>Last Modified {formatLocalDate(project.lastModified)}</div>
          ) : (
            <div className="text-(color:--error-color)">Could not read project settings</div>
          )}
        </div>
      </button>
      <IconButton icon="kebab" label="Project options" onClick={openBelow} />
      <ProjectContextMenu {...menuProps} onDelete={onDelete} />
    </div>
  );
}
