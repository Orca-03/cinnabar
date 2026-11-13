const UNKNOWN_DATE = "—";

/** Pads a number to two digits. */
function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Utility (Shared). Formats a point in time as a local date.
 *
 * @remarks
 * Uses the user's local time zone. Shows an em dash when the time is unknown.
 *
 * ### Relationships
 * - Used by: `ProjectListItem`, `PendingCard`
 *
 * @param timestamp - Milliseconds since 1970, or null if unknown.
 * @returns The local date as `YYYY/MM/DD`, for example `"2026/11/05"`, or `"—"` when the time is unknown.
 */
export function formatLocalDate(timestamp: number | null): string {
  if (timestamp === null) return UNKNOWN_DATE;
  const date = new Date(timestamp);
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())}`;
}
