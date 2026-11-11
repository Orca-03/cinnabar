/**
 * Utility (Dashboard). Helpers that turn project data into display values.
 *
 * @packageDocumentation
 */
import type { PendingSummary } from "./projectTypes";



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
 * Utility. Formats a modified time for display.
 *
 * ### Relationships
 * - Used by: `ProjectListItem`, `PendingCard`
 *
 * @param timestamp - Milliseconds since 1970, or null if unknown.
 * @returns The local date as `YYYY/MM/DD`, for example `"2026/11/05"`, or `"—"` when the time is unknown.
 */
export function formatLastModified(timestamp: number | null): string {
  if (timestamp === null) return "—";
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}/${month}/${day}`;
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
