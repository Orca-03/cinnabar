import { formatBatchName } from "../../shared/batchUtils";
import type { ImportBatchData } from "../types/importBatchData"; 
import { countEntityChanges } from "../logic/countEntityChanges";
import StatusCounts from "./statusCounts.tsx";

export default function HistoryRow({ batch }: { batch: ImportBatchData }) {
  return (
    <div className="flex h-7 items-center justify-between gap-2 px-3 hover:bg-(--bg-light)">
      <span className="truncate">{formatBatchName(batch.createdAt)}</span>
      <StatusCounts counts={countEntityChanges(batch)} />
    </div>
  );
}