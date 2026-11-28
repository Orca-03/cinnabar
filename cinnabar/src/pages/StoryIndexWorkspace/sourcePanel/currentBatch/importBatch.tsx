import ImportItem from "./importItem";
import { buildItemTree } from "../logic/buildItemTree"; 
import { formatBatchName } from "../../shared/batchUtils";
import type { ImportBatchData } from "../types/importBatchData";

// The open batch as a file tree. It fills the space it is given and scrolls inside it.
export default function ImportBatch({ batch }: { batch: ImportBatchData }) {
  const rows = buildItemTree(batch.id, batch.files);

  return (
    <section className="flex h-full flex-col">
      <h3 className="truncate px-3 py-2 text-sm">{formatBatchName(batch.createdAt)}</h3>
      <div role="tree" className="min-h-0 flex-1 overflow-y-auto">
        {rows.length === 0 ? (
          <p className="px-3 text-sm text-(color:--text-muted)">Drag files or folders here</p>
        ) : (
          rows.map((row) => <ImportItem key={row.id} item={row} depth={0} />)
        )}
      </div>
    </section>
  );
}