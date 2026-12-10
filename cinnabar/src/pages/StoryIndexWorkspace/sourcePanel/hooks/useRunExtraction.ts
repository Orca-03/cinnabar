import { useState } from "react";
import { useStatusMessage } from "@/context/statusMessageContext";
import { extract } from "../../shared/storyIndexCommands";

export default function useRunExtraction(projectPath: string | null, reloadBatches: () => Promise<void>) {
  const [isExtracting, setIsExtracting] = useState(false);
  const { showMessage } = useStatusMessage();

  async function runExtraction() {

    if (projectPath === null ) return;
    setIsExtracting(true);
    showMessage("Extracting...");
    try {
      const result = await extract(projectPath);
      const failed = result.errors.length > 0 ? `, ${result.errors.length} failed: ${result.errors.join("; ")}` : "";
      showMessage(`${result.extracted} files extracted${failed}`, result.errors.length > 0 ? "error" : "info");
    } catch (error) {
      showMessage(error instanceof Error ? error.message : String(error), "error");
    } finally {
      await reloadBatches();
      setIsExtracting(false);
    }
  }

  return { runExtraction, isExtracting };
  // return { runExtraction};
}