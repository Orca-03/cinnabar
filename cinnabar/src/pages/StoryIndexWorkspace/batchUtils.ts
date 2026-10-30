/**
 * Utility (Shared). Helpers for naming and ordering batches.
 *
 * @packageDocumentation
 */


// Formatter, creates leading 0s to date 
// e.g. 2004/02/01
function pad(value: number): string {
  // pad start() parts:
  // Object: String(value). The string to append to
  // parameters: 
  //  2 -> The max length of string
  //  "0", the string to append if String(value).len < 2
  return String(value).padStart(2, "0");
}

/**
 * Utility. Builds the batch title from a date.
 *
 * @remarks
 * The title is based on the batch date, because a new import batch starts on a new day.
 *
 * ### Relationships
 * - Used by: `ImportBatch`, `EntriesCompiledBatch`
 *
 * @param isoDate - A date in `YYYY-MM-DD` form.
 * @returns The title, for example `"Import Batch 2026/09/12"`.
 */

export function formatBatchName(isoTimestamp: string): string {
  const d = new Date(isoTimestamp);
  const date = `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}`;
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return `Import Batch ${date} ${time}`;
}

/**
 * Utility. Sorts batches by date, newest first.
 *
 * ### Relationships
 * - Used by: `SourcePanel`, `OutputPanel`
 *
 * @param batches - Batches that each have a `date` in `YYYY-MM-DD` form.
 * @returns A new sorted array. The input is not changed.
 */
export function sortNewestFirst<T extends { createdAt: string }>(batches: T[]): T[] {
  return [...batches].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function filterByProject<T extends { projectId: string }>(batches: T[], projectId: string): T[] {
  return batches.filter((batch) => batch.projectId === projectId);
}