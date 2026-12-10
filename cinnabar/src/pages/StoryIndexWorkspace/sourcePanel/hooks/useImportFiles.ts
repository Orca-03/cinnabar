import { useRef, useState } from "react";
import { useStatusMessage } from "@/context/statusMessageContext";
import { commitImport } from "../../shared/storyIndexCommands";
import { buildSkippedMessage } from "../logic/buildSkippedMessage";

export default function useImportFiles(
  projectPath: string | null,
  batchId: string | null,
  reloadBatches: () => Promise<void>,
) {
  const [isImporting, setIsImporting] = useState(false);
  const isImportingRef = useRef(false); // stops a second drop in the same moment
  const { showMessage } = useStatusMessage();

  async function importPaths(paths: string[]) {
    if (projectPath === null || batchId === null || isImportingRef.current) return;
    isImportingRef.current = true;
    setIsImporting(true);
    try {
      const result = await commitImport(projectPath, batchId, paths);
      const text = buildSkippedMessage(result.skipped);
      if (text) showMessage(text);
    } catch (error) {
      showMessage(error instanceof Error ? error.message : String(error), "error");
    } finally {
      await reloadBatches(); // files copied before a failure are real, so always reload
      isImportingRef.current = false;
      setIsImporting(false);
    }
  }

  return { importPaths, isImporting };
}