/**
 * Data (Projects). Types that describe projects and pending entries.
 *
 * @remarks
 * A project is a folder, and its identity is its `path`. There is no project id.
 *
 * These types are the contract with the Rust list command. Changing a type here means changing the command's result (and the other way round).
 *
 * @packageDocumentation
 */

import type { EntityStatus } from "../../StoryIndexWorkspace/mockData";

/** Pending entries of one status. `count` is the full count, and `names` is a short sample that may be shorter than the count. */
export type PendingGroup = { count: number; names: string[] };

/** Pending entries of a project, one group per status (`"New"`, `"Updated"` and `"Merged"`). */
export type PendingSummary = Record<EntityStatus, PendingGroup>;

/**
 * Data (Projects). One project folder found on disk.
 *
 * @remarks
 * `path` is the absolute folder path and identifies the project. `name` is the folder name. `lastModified` is the folder's modified time in milliseconds since 1970, or null if the system could not give it. `readable` is false when the folder has a settings file that could not be read.
 *
 * This type is the contract with the Rust list command. Changing it means changing the command's result (and the other way round).
 */
export type ProjectData = {
  path: string;
  name: string;
  lastModified: number | null;
  readable: boolean;
};

/** Placeholder pending summary: all zeros, until extraction produces real counts. */
export const emptyPending: PendingSummary = {
  New: { count: 0, names: [] },
  Updated: { count: 0, names: [] },
  Merged: { count: 0, names: [] },
};
