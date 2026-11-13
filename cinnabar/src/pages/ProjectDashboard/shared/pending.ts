import { ENTITY_STATUSES, type EntityStatus } from "../../../shared/entityStatus";

/**
 * Data (Projects). The pending summary of a project and the helpers that build and display it.
 *
 * @remarks
 * "Pending" means entries waiting for the user's attention, grouped by status. Nothing produces real counts yet, so the page shows an empty summary.
 * 
 * ### Relationships 
 * Used by ProjectDashboard for project preview
 * Used by OutputPanel within StoryIndexWorkspace
 * 
 * @packageDocumentation
*/

const PREVIEW_NAME_LIMIT = 3;

/** Pending entries of one status (new, updated, merged). `count` is the full count, and `names` is a short sample that may be shorter than the count. */
export type PendingGroup = { count: number; names: string[] };

/** Pending entries of a project, one group per status (see `ENTITY_STATUSES`). */
export type PendingSummary = Record<EntityStatus, PendingGroup>;

/**
 * Utility. Builds a pending summary with nothing pending.
 *
 * @remarks
 * Builds one empty group per status from `ENTITY_STATUSES`, so adding a status does not need a change here. This is a placeholder until the backend sends real counts.
 *
 * ### Relationships
 * - Used by: `ProjectDashboard`
 *
 * @returns A summary where every status has a count of 0 and no names.
 */
export function emptyPendingSummary(): PendingSummary {
  const summary = {} as PendingSummary;
  for (const status of ENTITY_STATUSES) {
    summary[status] = { count: 0, names: [] };
  }
  return summary;
}

/**
 * Utility. Builds a one-line preview of entry names.
*
 * @remarks
 * Shows the first 3 names. When there are more, the line ends with an ellipsis.
 *
 * ### Relationships
 * - Used by: `PendingRow`
 *
 * @param names - The names to preview.
 * @returns The names joined with commas, for example `"Harry Potter, Dumbledore, Voldemort"`.
*/
export function formatNamePreview(names: string[]): string {
  const shown = names.slice(0, PREVIEW_NAME_LIMIT).join(", ");
  return names.length > PREVIEW_NAME_LIMIT ? `${shown}, …` : shown;
}
