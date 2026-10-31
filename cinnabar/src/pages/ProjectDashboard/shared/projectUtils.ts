/**
 * Utility (Dashboard). Helpers that turn project data into display values.
 *
 * @packageDocumentation
 */
import type { PendingSummary } from "./projectMockData";



const PREVIEW_NAME_LIMIT = 3;

/**
 * Utility. Adds up the pending counts of all statuses.
 *
 * ### Relationships
 * - Used by: `ProjectListItem`
 *
 * @param pending - The pending summary of a project.
 * @returns The total number of pending entries.
 */
export function totalPending(pending: PendingSummary): number {
  return pending.New.count + pending.Updated.count + pending.Merged.count;
}

/**
 * Utility. Formats a date for display.
 *
 * @remarks
 * Works on the text and does not create a `Date`, so the day cannot shift with the time zone. This assumes the backend sends a local `YYYY-MM-DD` date.
 *
 * ### Relationships
 * - Used by: `ProjectMeta`, `PendingCard`
 *
 * @param isoDate - A date in `YYYY-MM-DD` form.
 * @returns The date in `YYYY/MM/DD` form, for example `"2020/12/12"`.
 */
export function formatLastModified(isoDate: string): string {
  return isoDate.slice(0, 10).replace(/-/g, "/");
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
  const preview = names.slice(0, PREVIEW_NAME_LIMIT).join(", ");
  return names.length > PREVIEW_NAME_LIMIT ? `${preview}, …` : preview;
}
