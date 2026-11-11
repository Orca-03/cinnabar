import type { EntityStatus } from "../../StoryIndexWorkspace/mockData";
import type { PendingSummary } from "../shared/projectTypes";
import { formatLastModified } from "../shared/projectUtils";
import PendingRow from "./pendingRow";

const STATUS_ORDER: EntityStatus[] = ["New", "Updated", "Merged"];

/**
 * Component (Dashboard, detail side). Card summarizing what is waiting to be accepted into the project.
 *
 * @remarks
 * ### Description
 * Shows the last modified date, a "Pending" heading and one row each for New, Updated and Merged.
 *
 * ### Props
 * - `lastModified`: the date the project was last modified (`YYYY-MM-DD`).
 * - `pending`: the pending summary of the project (`PendingSummary`).
 *
 * ### Implementation Logic
 * - `STATUS_ORDER` fixes the order of the rows, so the order does not depend on how the data was built.
 *
 * ### Relationships
 * - Used by: `ProjectDashboard`
 * - Uses: `PendingRow`, `formatLastModified`
 *
 * ### Current limitations
 * - The rows are not clickable.
 */
export default function PendingCard({
  lastModified,
  pending,
}: {
  lastModified: number | null;
  pending: PendingSummary;
}) {
  return (
    <div className="rounded-xl border border-(color:--text-more-muted) bg-(--bg-light) p-6">
      <div className="text-center text-(color:--text-muted) mb-2">
        Last Modified {formatLastModified(lastModified)}
      </div>
      <h2 className="text-center text-xl mb-3">Pending</h2>
      {STATUS_ORDER.map((status) => (
        <PendingRow key={status} status={status} group={pending[status]} />
      ))}
    </div>
  );
}
