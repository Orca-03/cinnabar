import type { EntityStatus } from "../../StoryIndexWorkspace/mockData";
import type { PendingGroup } from "../shared/projectMockData";
import { formatNamePreview } from "../shared/projectUtils";

/**
 * Component (Dashboard, detail side). One line of the Pending card: a status, its count and a preview of names.
 *
 * @remarks
 * ### Props
 * - `status`: `"New"`, `"Updated"` or `"Merged"`.
 * - `group`: the count and sample names for that status (`PendingGroup`).
 *
 * ### Implementation Logic
 * - The name preview comes from `formatNamePreview()`. A status with no names shows an empty preview.
 *
 * ### Relationships
 * - Used by: `PendingCard`
 * - Uses: `formatNamePreview`
 *
 * ### Current limitations
 * - Status labels are plain text, not colored like the Output panel tags.
 */
export default function PendingRow({
  status,
  group,
}: {
  status: EntityStatus;
  group: PendingGroup;
}) {
  return (
    <div className="grid grid-cols-3 gap-2 py-1">
      <span>{status}</span>
      <span>{group.count}</span>
      <span className="text-(color:--text-muted)">{formatNamePreview(group.names)}</span>
    </div>
  );
}
