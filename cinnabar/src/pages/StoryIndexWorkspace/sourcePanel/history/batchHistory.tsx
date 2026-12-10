import type { ImportBatchData } from "../types/importBatchData";
import HistoryRow from "./historyRow.tsx";

export default function BatchHistory({ batches }: { batches: ImportBatchData[] }) {
  return (
    <section className="flex h-full flex-col">
      <h3 className="px-3 py-1 text-center text-xs uppercase text-(color:--text-muted)">History</h3>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {batches.length === 0 ? (
          <p className="px-3 text-sm text-(color:--text-muted)">No finished batches yet.</p>
        ) : (
          batches.map((batch) => <HistoryRow key={batch.id} batch={batch} />)
        )}
      </div>
    </section>
  );
}