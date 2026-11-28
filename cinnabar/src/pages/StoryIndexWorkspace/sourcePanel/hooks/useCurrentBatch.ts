import { useCallback, useEffect, useRef, useState } from "react";
import { createBatch, listBatches } from "../../shared/storyIndexCommands";
import type { ImportBatchData } from "../types/importBatchData"; 
import { isBatchActive } from "./isBatchActive";

/**
 * Hook (Import). Loads the project's open batch and lets the panel start one.
 *
 * @remarks
 * ### Implementation Logic
 * - `batch` state: the newest open batch, or null if there is none.
 * - `hasLoaded` state: true once a load has finished, so "still loading" differs from "no batch".
 * - `latestRequest` ref: numbers each load, so a slow older load cannot overwrite a newer one.
 * - `reloadBatch()`: asks `listBatches()` and keeps the first open batch. Errors go to the console.
 * - `startBatch()`: calls `createBatch()`, then reloads. It reloads, and does not use the created
 *   batch directly, so an older load still in flight cannot overwrite it.
 * - An effect loads once when the panel opens, and again if the project changes.
 *
 * ### Relationships
 * - Used by: `CurrentBatchPanel`
 * - Uses: `listBatches`, `createBatch`, `isBatchOpen`
 *
 * @param projectPath - The active project's folder, or null when there is none.
 * @returns `batch`, `hasLoaded`, `isBusy` and `startBatch`.
 */
export default function useCurrentBatch(projectPath: string | null) {
  const [batch, setBatch] = useState<ImportBatchData | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const latestRequest = useRef(0);

  const reloadBatch = useCallback(async () => {
    if (projectPath === null) return;
    const id = latestRequest.current + 1;
    latestRequest.current = id;
    setIsLoading(true);
    try {
      const batches = await listBatches(projectPath);
      if (id === latestRequest.current) {
        setBatch(batches.find(isBatchActive) ?? null);
        setHasLoaded(true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      if (id === latestRequest.current) {
        setIsLoading(false);
      }
    }
  }, [projectPath]);

  useEffect(() => {
    reloadBatch();
  }, [reloadBatch]);

  async function startBatch() {
    if (projectPath === null || isStarting) return;
    setIsStarting(true);
    try {
      await createBatch(projectPath);
      await reloadBatch();
    } catch (error) {
      console.error(error);
    } finally {
      setIsStarting(false);
    }
  }

  return { batch, hasLoaded, isBusy: isLoading || isStarting, startBatch };
}