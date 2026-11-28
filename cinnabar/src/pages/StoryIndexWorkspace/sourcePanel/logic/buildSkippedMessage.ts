import type { BatchFile } from "../types/importBatchData";

const MAX_LISTED = 3;

function fileName(path: string): string {
  return path.split("/").pop() ?? path;
}

/** Turns the skipped files into one line for the status bar, or null if nothing was skipped. */
export function buildSkippedMessage(skipped: BatchFile[]): string | null {
  if (skipped.length === 0) return null;
  const listed = skipped
    .slice(0, MAX_LISTED)
    .map((file) => `${fileName(file.path)} (${file.skipReason ?? "skipped"})`)
    .join(", ");
  const more = skipped.length > MAX_LISTED ? `, and ${skipped.length - MAX_LISTED} more` : "";
  const noun = skipped.length === 1 ? "file" : "files";
  return `${skipped.length} ${noun} skipped: ${listed}${more}`;
}