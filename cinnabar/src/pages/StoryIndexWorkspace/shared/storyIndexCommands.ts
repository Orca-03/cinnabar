import { invoke } from "@tauri-apps/api/core";
import type { OutputBatchData } from "./mockData";
import type { ImportBatchData } from "../sourcePanel/types/importBatchData"; 
import type { ExecuteImportResult } from "../sourcePanel/types/executeImportResults";

/**
 * Utility (Import). Asks the backend for every import batch of a project, newest first.
 * Calls the Rust command `list_batches`.
 */
export async function listBatches(projectPath: string): Promise<ImportBatchData[]> {
  return invoke<ImportBatchData[]>("list_batches", { projectPath });
}

/**
 * Utility (Import). Asks the backend to start the project's open batch. If one is already open,
 * that one comes back and no second is made. Calls the Rust command `create_batch`.
 */
export async function createBatch(projectPath: string): Promise<ImportBatchData> {
  return invoke<ImportBatchData>("create_batch", { projectPath });
}

/** Copies the dropped paths into the batch. A conflicting path is skipped, so no decisions are sent. */
export async function commitImport(
  projectPath: string,
  batchId: string,
  pathsToImport: string[],
): Promise<ExecuteImportResult> {
  return invoke<ExecuteImportResult>("execute_import", { projectPath, batchId, pathsToImport, decisions: {} });
}

export type ExtractResult = { extracted: number; errors: string[] };

/** Extracts the active batch's staged files with Python. Calls the Rust command `extract`. */
export async function extract(projectPath: string): Promise<ExtractResult> {
  return invoke<ExtractResult>("extract", { projectPath });
}


/** The Output panel's cards, newest first. Calls the Rust command `read_batch_outputs`. */
export async function readBatchOutputs(projectPath: string): Promise<OutputBatchData[]> {
  return invoke<OutputBatchData[]>("read_batch_outputs", { projectPath });
}

