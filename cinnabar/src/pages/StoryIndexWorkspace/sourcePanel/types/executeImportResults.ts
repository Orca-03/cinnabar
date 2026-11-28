import type { BatchFile, ImportBatchData } from "./importBatchData";

/** What `commit_import` returns. Mirrors `ExecuteImportResult` in Rust. */
export type ExecuteImportResult = { batch: ImportBatchData; skipped: BatchFile[] };