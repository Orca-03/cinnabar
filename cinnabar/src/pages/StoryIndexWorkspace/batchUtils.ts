/**
 * Utility (Shared). Helpers for naming and ordering batches.
 *
 * @packageDocumentation
 */

// Utility functions 
// get date when batch is created. 
// sort import batch based on date 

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
export function formatBatchName(isoDate: string): string {
  return `Import Batch ${isoDate.replace(/-/g, "/")}`;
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
export function sortNewestFirst<T extends { date: string }>(batches: T[]): T[] {
  return [...batches].sort((a, b) => b.date.localeCompare(a.date));
}