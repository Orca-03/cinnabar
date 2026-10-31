import { formatLastModified } from "../shared/projectUtils";

/**
 * Component (Dashboard, list side). The two small lines under a project name: last modified and pending.
 *
 * @remarks
 * ### Props
 * - `lastModified`: the date the project was last modified (`YYYY-MM-DD`).
 * - `pendingTotal`: the number of pending entries.
 *
 * ### Implementation Logic
 * - The date is formatted with `formatLastModified()`.
 * - The Pending line is left out when `pendingTotal` is 0.
 *
 * ### Relationships
 * - Used by: `ProjectListItem`
 * - Uses: `formatLastModified`
 */
export default function ProjectMeta({
  lastModified,
  pendingTotal,
}: {
  lastModified: string;
  pendingTotal: number;
}) {
  return (
    <div className="text-xs text-(color:--text-muted)">
      <div>Last Modified {formatLastModified(lastModified)}</div>
      {pendingTotal > 0 && <div>Pending: {pendingTotal}</div>}
    </div>
  );
}
