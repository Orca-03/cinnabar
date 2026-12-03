import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { OutputBatchData } from "../../shared/mockData"; 

export function useOutputBatches(projectPath: string) {
  const [batches, setBatches] = useState<OutputBatchData[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setError(null);

    invoke<OutputBatchData[]>("load_output_batches", { projectPath })
      .then((data) => {
        if (active) setBatches(data);
      })
      .catch((err) => {
        if (active) setError(String(err));
      });

    return () => {
      active = false;
    };
  }, [projectPath]);

  return { batches, error };
}
