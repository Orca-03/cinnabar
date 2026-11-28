import type { EntityStatus } from "../../../shared/entityStatus";

/**
 * Data (Shared). Placeholder data and the types that describe it.

 * @remarks
 * These types are the contract the Python engine output must match once the frontend is connected to real data. Changing a type here means changing the engine output (and the other way round).
 *
 * All values in this file are placeholders to be replaced later.
 *
 * @packageDocumentation
 */

/** One file or folder in an import batch. Folders hold their files in children. progress is 0 to 100. */
export type ImportItemData = {
  id: string;
  name: string;
  kind: "file" | "folder";
  progress: number;
  children?: ImportItemData[];
};

export type ProjectData = { id: string; name: string };

export type ImportBatchData = {
  id: string;
  // projectId: string;
  createdAt: string;
  items: ImportItemData[];
};

export type EntityData = {

  id: string;
  names: string[];
  status: EntityStatus;
  sourceIds: string[];
};

export type EntityGroupData = { name: string; entities: EntityData[] };

export type OutputBatchData = {
  id: string;
  projectId: string;
  createdAt: string;
  groups: EntityGroupData[];
};

export const activeProject: ProjectData = { id: "p1", name: "Harry Potter Series" };

export const importBatches: ImportBatchData[] = [
  {
    id: "b1",
    // projectId: "p1",
    createdAt: "2026-09-12T09:15:00",
    items: [
      { id: "f1", name: "Harry_Potter_1.epub", kind: "file", progress: 100 },
      {
        id: "d1",
        name: "Folder",
        kind: "folder",
        progress: 40,
        children: [
          { id: "d1-c1", name: "Chapter 1.txt", kind: "file", progress: 100 },
          { id: "d1-c2", name: "Chapter 2.txt", kind: "file", progress: 20 },
        ],
      },
    ],
  },
  {
    id: "b2",
    // projectId: "p1",
    createdAt: "2026-09-12T16:40:00",
    items: Array.from({ length: 5 }, (_, i) => ({
      id: `b2-f${i}`,
      name: `Notes_${i + 1}.txt`,
      kind: "file" as const,
      progress: 100,
    })),
  },
  {
    id: "b3",
    //projectId: "p2",
    createdAt: "2026-09-10T20:05:00",
    items: [{ id: "b3-f0", name: "Other_Book.epub", kind: "file", progress: 100 }],
  },
];

export const outputBatches: OutputBatchData[] = [
  {
    id: "b1",
    projectId: "p1",
    createdAt: "2026-09-12T09:15:00",
    groups: [
      {
        name: "Characters",
        entities: [
          { id: "e1", names: ["Harry Potter"], status: "Updated", sourceIds: ["d1-c1", "d1-c2"] },
          { id: "e2", names: ["Voldemort", "Tom Riddle"], status: "Merged", sourceIds: ["f1", "d1-c1"] },
          { id: "e3", names: ["Dumbledore"], status: "New", sourceIds: ["f1"] },
        ],
      },
      {
        name: "Locations",
        entities: [{ id: "e4", names: ["Hogwarts"], status: "Updated", sourceIds: ["d1-c1"] }],
      },
      { name: "Organizations", entities: [] },
    ],
  },
  {
    id: "b2",
    projectId: "p1",
    createdAt: "2026-09-12T16:40:00",
    groups: [
      {
        name: "Characters",
        entities: Array.from({ length: 6 }, (_, i) => ({
          id: `b2-e${i}`,
          names: [`Character ${i + 1}`],
          status: "New" as const,
          sourceIds: [`b2-f${i % 5}`],
        })),
      },
    ],
  },
  {
    id: "b3",
    projectId: "p2",
    createdAt: "2026-09-10T20:05:00",
    groups: [
      {
        name: "Characters",
        entities: [{ id: "b3-e0", names: ["Unrelated Hero"], status: "New", sourceIds: ["b3-f0"] }],
      },
    ],
  },
];

export const previewEntry = {
  name: "Harry Potter",
  summary: "Placeholder summary of the selected entry.",
  mentions: ["chapter 1", "chapter 2"],
};