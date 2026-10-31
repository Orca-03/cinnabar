/**
 * Data (Dashboard). Placeholder projects and the types that describe them.
 *
 * @remarks
 * A project is a folder, and its identity is its `path`. There is no project id. The paths here are placeholders.
 *
 * These types are the contract the Python engine output must match once the frontend is connected to real data. Changing a type here means changing the engine output (and the other way round).
 *
 * All values in this file are placeholders to be replaced later.
 *
 * @packageDocumentation
 */

import type { EntityStatus } from "../../StoryIndexWorkspace/mockData";

/** Pending entries of one status. `count` is the full count, and `names` is a short sample that may be shorter than the count. */
export type PendingGroup = { count: number; names: string[] };

/** Pending entries of a project, one group per status (`"New"`, `"Updated"` and `"Merged"`). */
export type PendingSummary = Record<EntityStatus, PendingGroup>;

/** One project (a folder). `lastModified` is a `YYYY-MM-DD` date. */
export type ProjectData = { path: string; name: string; lastModified: string; pending: PendingSummary };

/** Placeholder projects for the project list. */
export const projects: ProjectData[] = [
  {
    path: "C:/Cinnabar/Projects/HarryPotter",
    name: "Harry Potter",
    lastModified: "2020-01-01",
    pending: {
      New: { count: 3, names: ["Harry Potter", "Dumbledore", "Voldemort"] },
      Updated: { count: 3, names: ["Hermione", "Ron", "Snape"] },
      Merged: { count: 3, names: ["Draco", "Neville", "Luna"] },
    },
  },
  {
    path: "C:/Cinnabar/Projects/BookTitle1",
    name: "Book Title",
    lastModified: "2020-12-12",
    pending: {
      New: { count: 0, names: [] },
      Updated: { count: 0, names: [] },
      Merged: { count: 0, names: [] },
    },
  },
  {
    path: "C:/Cinnabar/Projects/BookTitle2",
    name: "Book Title",
    lastModified: "2020-12-12",
    pending: {
      New: { count: 2, names: ["Alpha", "Beta", "Gamma", "Delta", "Epsilon"] },
      Updated: { count: 1, names: ["Zeta"] },
      Merged: { count: 1, names: ["Eta"] },
    },
  },
  {
    path: "C:/Cinnabar/Projects/BookTitle3",
    name: "Book Title",
    lastModified: "2020-12-12",
    pending: {
      New: { count: 2, names: ["One", "Two"] },
      Updated: { count: 1, names: ["Three"] },
      Merged: { count: 1, names: ["Four"] },
    },
  },
];
