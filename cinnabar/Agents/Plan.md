Plan: Step A, split projectTypes.ts by concept
Goal

Split projectTypes.ts into three files by concept, and give EntityStatus one home that both pages can use. No behavior change. Follow Agents.md: edit files directly, don’t add color values, and don’t run diagnostic commands.

Out of scope
projectUtils.ts is only touched where stated in Step 4. Renaming and splitting it is Step B.
Moving logic out of ProjectDashboard is Step C. Here it only changes emptyPending to a function call.
Do not edit Rust.
The Output panel keeps its own sorting (STATUS_RANK) and colors (STATUS_CLASS). Do not make them read ENTITY_STATUSES.
Step 0: Find things

Use the editor’s search (no terminal) to locate:

projectTypes.ts and every file that imports it.
projectUtils.ts.
The Import page data file that defines EntityStatus (probably mockData.ts under StoryIndexWorkspace), and every file that imports EntityStatus from it.
Every use of emptyPending, STATUS_ORDER and formatNamePreview.
Step 1: Create src/shared/entityStatus.ts (new folder src/shared/)
Wrap
ts
/**
 * Data (Shared). The statuses an entity can have in a batch.
 *
 * @remarks
 * `ENTITY_STATUSES` is the single list of statuses, and `EntityStatus` is derived from it, so adding a status means changing one line. Both the Import page and the Projects page use these labels, and the Python engine output must use them too.
 *
 * @packageDocumentation
 */

/** The entity statuses, in the order the Projects page shows them. The Output panel sorts by its own significance ranking and does not use this order. */
export const ENTITY_STATUSES = ["New", "Updated", "Merged"] as const;

/** How an entity changed in a batch: `"New"`, `"Updated"` or `"Merged"`. Derived from `ENTITY_STATUSES`. */
export type EntityStatus = (typeof ENTITY_STATUSES)[number];

If src/shared/ already exists, put the file there and tell the user.

Step 2: Remove EntityStatus from the Import page data file
Delete the EntityStatus type and its comment from that file.
Add import type { EntityStatus } from "<relative path>/shared/entityStatus"; where the file itself uses it.
In every other file that imports EntityStatus from the Import data file, change the import to shared/entityStatus. Do not re-export it from the old file.
Step 3: Create projectData.ts (in the same folder as projectTypes.ts)

Move the existing ProjectData type as it is. The shape should be the one below. If the existing fields differ, keep the existing fields and tell the user.

Wrap
ts
/**
 * Data (Projects). One project folder found on disk.
 *
 * @remarks
 * `path` is the absolute folder path and identifies the project. `name` is the folder name. `lastModified` is the folder's modified time in milliseconds since 1970, or null if the system could not give it. `readable` is false when the folder has a settings file that could not be read.
 *
 * This type is the contract with the Rust list command. Changing it means changing the command's result (and the other way round).
 *
 * @packageDocumentation
 */
export type ProjectData = {
  path: string;
  name: string;
  lastModified: number | null;
  readable: boolean;
};
Step 4: Create pending.ts (same folder)

Move the existing PendingGroup and PendingSummary types, and the existing formatNamePreview function with its PREVIEW_NAME_LIMIT constant out of projectUtils.ts. Move the existing function code as it is. The version below shows the expected behavior. The new part is emptyPendingSummary.

Wrap
ts
import { ENTITY_STATUSES, type EntityStatus } from "<relative path>/shared/entityStatus";

/**
 * Data (Projects). The pending summary of a project and the helpers that build and display it.
 *
 * @remarks
 * "Pending" means entries waiting for the user's attention, grouped by status. Nothing produces real counts yet, so the page shows an empty summary.
 *
 * @packageDocumentation
 */

const PREVIEW_NAME_LIMIT = 3;

/** Pending entries of one status. `count` is the full count, and `names` is a short sample that may be shorter than the count. */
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

In projectUtils.ts: remove formatNamePreview and PREVIEW_NAME_LIMIT, and change its import of PendingSummary (used by totalPending) to come from ./pending. Leave everything else in that file alone.

Step 5: Update the consumers
pendingCard.tsx:
Delete the STATUS_ORDER constant.
Render the rows with ENTITY_STATUSES.map(...), with key={status} and group={pending[status]}.
Import ENTITY_STATUSES from shared/entityStatus and PendingSummary from pending.
In its comment, replace the STATUS_ORDER line under Implementation Logic with: - Rows follow ENTITY_STATUSES, so the order does not depend on how the data was built, and a new status only needs to be added in one place.
pendingRow.tsx: import PendingGroup and formatNamePreview from pending, and EntityStatus from shared/entityStatus.
projectDashboard.tsx (and any other file using it): replace each use of emptyPending with emptyPendingSummary() imported from pending.
Any other file importing from projectTypes: point ProjectData at projectData, and the pending types at pending.
Step 6: Delete projectTypes.ts

Only after Steps 3 to 5, and only when a search finds no remaining import of it.

Step 7: Housekeeping
typedoc.json entry points: add src/shared/entityStatus.ts, projectData.ts and pending.ts (full paths), and remove projectTypes.ts.
guides/index.md: replace the projectTypes link with links to the three new generated docs.
Directory.md: add src/shared/ and the new files.
Step 8: Verify
Run the build script from package.json (one-line explanation first). No type errors.
Run npm run docs. Each new entry point has exactly one .md, and there is none for projectTypes. If TypeDoc flattens the output, stop and report.
Search to confirm that EntityStatus is defined only in src/shared/entityStatus.ts, and that nothing imports projectTypes or emptyPending.
Confirm nothing changed visually: the Pending card still shows New, Updated and Merged in that order with zeros, and the Output panel tags keep their colors and order.
Done when
The three new files exist with the comments above, and projectTypes.ts is gone.
Both pages import EntityStatus from src/shared/entityStatus.ts.
The app behaves exactly as before.