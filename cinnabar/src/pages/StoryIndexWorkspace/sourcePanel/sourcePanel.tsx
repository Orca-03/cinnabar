import IconButton from "@/components/iconButton";
import { useActiveProject } from "@/context/activeProjectContext";
import useVerticalSplit from "@/shared/useVerticalSplit";
import ImportBatch from "./currentBatch/importBatch";
import BatchHistory from "./history/batchHistory";
import useImportBatches from "./hooks/useImportBatches";
import { useDropZone } from "@/components/useDropZone";
import useImportFiles from "./hooks/useImportFiles"; 
import useRunExtraction from "./hooks/useRunExtraction";


export default function SourcePanel() {
  const { activeProjectPath } = useActiveProject();
  // const { currentBatch, historyBatches, hasLoaded, isBusy, startBatch } = useImportBatches(activeProjectPath);
  const { height, dividerProps } = useVerticalSplit(160, 80);
  const { currentBatch, historyBatches, hasLoaded, isBusy, startBatch, reloadBatches } =
    useImportBatches(activeProjectPath);
  const { importPaths, isImporting } = useImportFiles(activeProjectPath, currentBatch?.id ?? null, reloadBatches);
  const { isDragging, dropProps } = useDropZone<HTMLDivElement>(importPaths);
  const { runExtraction, isExtracting } = useRunExtraction(activeProjectPath, reloadBatches);
  // const { runExtraction} = useRunExtraction(activeProjectPath, reloadBatches);

  return (
    <div className="flex h-full flex-col bg-(--bg) text-(color:--text)">
      <header className="flex items-center justify-end gap-1 px-2 py-1">
        <IconButton icon="plus" label="New batch" onClick={startBatch} />
        {/* Run does nothing until the Extract step exists. */}
        <IconButton icon="run" label="Run extraction" disabled={isExtracting || currentBatch === null} onClick={runExtraction} />
        {/* <IconButton icon="run" label="Run extraction" onClick={runExtraction} /> */}
      </header>
      <div
        {...dropProps}
        className={`min-h-0 flex-1 ${isImporting ? "opacity-60" : ""} ${
          isDragging && currentBatch ? "outline outline-2 -outline-offset-2 outline-dashed outline-(color:--primary)" : ""
        }`}
      >
        {currentBatch ? (
          <ImportBatch batch={currentBatch} />
        ) : (
          hasLoaded && <p className="px-3 text-sm text-(color:--text-muted)">No open batch. Click + to start one.</p>
        )}
      </div>
      <div
        role="separator"
        aria-orientation="horizontal"
        tabIndex={0}
        {...dividerProps}
        className="h-1 shrink-0 cursor-row-resize touch-none bg-(--text-more-muted) hover:bg-(--primary)"
      />
      <div style={{ height }} className="max-h-[70%] min-h-0 shrink-0">
        <BatchHistory batches={historyBatches} />
      </div>
    </div>
  );
}