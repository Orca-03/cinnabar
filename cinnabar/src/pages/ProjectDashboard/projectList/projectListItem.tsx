import { formatLastModified } from "../shared/projectUtils";
import type { ProjectData } from "../shared/projectTypes";

import IconButton from "../../../components/iconButton";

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
 *
 * ### Implementation Logic
 * - The select button and the kebab button are siblings, because a button cannot contain another button.
 * - `totalPending()` computes the pending number shown in `ProjectMeta`.
 * - The selected row has a lighter background and a primary-colored left border, so it stays distinct from a hovered row.
 *
 * ### Relationships
 * - Used by: `ProjectListPanel`
 * - Uses: `ProjectMeta`, `IconButton`, `totalPending`
 *
 * ### Current limitations
 * - The kebab button does nothing.
 */
export default function ProjectListItem({
  project,
  selected,
  onSelect,
}: {
  project: ProjectData;
  selected: boolean;
  onSelect: () => void;
}) {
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
            <div>Last Modified {formatLastModified(project.lastModified)}</div>
          ) : (
            <div className="text-(color:--error-color)">Could not read project settings</div>
          )}
        </div>
      </button>
      <IconButton icon="kebab" label="Project options" />
    </div>
  );
}
