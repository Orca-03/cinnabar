/**
 * Data (Import). An import batch as saved by the Rust side, and the pieces it is made of.
 *
 * @remarks
 * These types are the contract with the Rust commands `create_batch` and `list_batches`
 * (`batch_record.rs`). Changing one means changing the other.
 *
 * @packageDocumentation
 */

/** Where one file in a batch is in its life. A `skipped` file was found but not imported. */
export type FileStage = "staged" | "extracting" | "extracted" | "skipped";

/** Size in bytes and modified time (milliseconds since 1970, or null) of a file. */
export type FileSizeAndTime = { sizeInBytes: number; modifiedAtUnixMs: number | null };

/** One file in a batch. `path` is its place inside the project's files folder, with / separators. */
export type BatchFile = {
  sourcePath: string;
  path: string;
  stage: FileStage;
  skipReason: string | null;
  sizeAndTime: FileSizeAndTime;
};

/** The files imported together, before extraction runs. `createdAt` is local time like 2026-09-12T14:15:03. */
export type ImportBatchData = {
  schemaVersion: number;
  id: string;
  createdAt: string;
  active: boolean;
  files: BatchFile[];
};