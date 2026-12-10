import type { FileStage } from "./importBatchData";

/** One row in the Current Batch tree: a file, or a folder holding rows. Built by `buildItemTree`. */
export type ImportItemData = {
  /** Unique across batches, because the highlight list can hold ids from any batch. */
  id: string;
  name: string;
  kind: "file" | "folder";
  /** Files only. */
  stage?: FileStage;
  /** Skipped files only. */
  skipReason?: string | null;
  /** Folders only. */
  children?: ImportItemData[];
};