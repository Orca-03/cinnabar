import { useCallback, useEffect, useRef, useState } from "react";
import { createBatch, listBatches } from "../../shared/storyIndexCommands"; 
import type { ImportBatchData } from "../types/importBatchData";
import { isBatchActive } from "../logic/isBatchActive";

// One load gives both parts of the panel: the open batch, and the finished ones for History.
export default function useImportBatches(projectPath: string | null) {
  const [batches, setBatches] = useState<ImportBatchData[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const latestRequest = useRef(0);

  const reloadBatches = useCallback(async () => {
    if (projectPath === null) return;
    const id = latestRequest.current + 1;
    latestRequest.current = id;
    setIsLoading(true);
    try {
      const list = await listBatches(projectPath);
      if (id === latestRequest.current) {
        setBatches(list);
        setHasLoaded(true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      if (id === latestRequest.current) setIsLoading(false);
    }
  }, [projectPath]);

  useEffect(() => {
    setBatches([]);
    setHasLoaded(false);
    reloadBatches();
  }, [reloadBatches]);

  async function startBatch() {
    if (projectPath === null || isStarting) return;
    setIsStarting(true);
    try {
      await createBatch(projectPath);
      await reloadBatches();
    } catch (error) {
      console.error(error);
    } finally {
      setIsStarting(false);
    }
  }

  return {
    currentBatch: batches.find(isBatchActive) ?? null,
    historyBatches: batches.filter((batch) => !isBatchActive(batch)),
    hasLoaded,
    isBusy: isLoading || isStarting,
    startBatch,
    reloadBatches,
  };
}