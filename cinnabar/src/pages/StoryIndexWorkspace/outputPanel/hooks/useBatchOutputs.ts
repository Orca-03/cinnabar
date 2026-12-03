import { useCallback, useEffect, useRef, useState } from "react";
import { readBatchOutputs } from "../../shared/storyIndexCommands";
import type { OutputBatchData } from "../../shared/mockData";

export default function useBatchOutputs(projectPath: string | null) {
  const [outputs, setOutputs] = useState<OutputBatchData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const latestRequest = useRef(0);

  const reloadOutputs = useCallback(async () => {
    if (projectPath === null) return;
    const id = latestRequest.current + 1;
    latestRequest.current = id;
    setIsLoading(true);
    try {
      const list = await readBatchOutputs(projectPath);
      if (id === latestRequest.current) setOutputs(list);
    } catch (error) {
      console.error(error);
    } finally {
      if (id === latestRequest.current) setIsLoading(false);
    }
  }, [projectPath]);

  useEffect(() => {
    reloadOutputs();
  }, [reloadOutputs]);

  return { outputs, isLoading, reloadOutputs };
}