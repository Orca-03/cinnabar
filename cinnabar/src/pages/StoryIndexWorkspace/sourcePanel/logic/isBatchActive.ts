import type { ImportBatchData } from "../types/importBatchData"; 

/**
 * Utility (Import). Tells whether files can still be added to a batch.
 *
 * @remarks
 * A batch is open while no file is extracting or extracted. This is the same rule as
 * `ImportBatch::is_active` in the Rust file `batch_record.rs`, so keep the two in step.
 */
export function isBatchActive(batch: ImportBatchData): boolean {
  return batch.files.every((file) => file.stage === "staged" || file.stage === "skipped");
}