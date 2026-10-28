/**
 * Data (Shared). Placeholder data and the types that describe it.
 *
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

/** The files and folders imported on one date. */
export type ImportBatchData = { id: string; date: string; items: ImportItemData[] };

/** How an entity changed in a batch: "New", "Merged" or "Updated". */
export type EntityStatus = "New" | "Merged" | "Updated";

/** One compiled entity. Merged entities list several names. sourceIds are the ids of the ImportItemData it came from. */
export type EntityData = {
  id: string;
  names: string[];
  status: EntityStatus;
  sourceIds: string[];
};

/** Entities of one type, for example "Characters". */
export type EntityGroupData = { name: string; entities: EntityData[] };

/** The compiled entity groups of one import batch. */
export type OutputBatchData = { id: string; date: string; groups: EntityGroupData[] };

/** Placeholder import batches for the Import panel. */
export const importBatches: ImportBatchData[] = [
  {
    id: "b1",
    date: "2026-09-12",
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
    date: "2026-09-11",
    items: Array.from({ length: 5 }, (_, i) => ({
      id: `b2-f${i}`,
      name: `Notes_${i + 1}.txt`,
      kind: "file" as const,
      progress: 100,
    })),
  },
];

/** Placeholder output batches for the Output panel. */
export const outputBatches: OutputBatchData[] = [
  {
    id: "b1",
    date: "2026-09-12",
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
    date: "2026-09-11",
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
];

/** Placeholder entry for the Preview panel. */
export const previewEntry = {
  name: "Harry Potter",
  summary: "Placeholder summary of the selected entry.",
  mentions: ["chapter 1", "chapter 2"],
};