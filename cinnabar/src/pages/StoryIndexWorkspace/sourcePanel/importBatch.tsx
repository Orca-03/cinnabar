import MoreButton from "@/components/moreButton";
import ImportItem from "./importItem"; 
import { formatBatchName } from "../batchUtils";
import { useTruncate } from "../useTruncate";
import type { ImportBatchData } from "../mockData";

const VISIBLE_ITEMS = 3;

/**
 * Component (Import side). Card for one import date. Not to be confused with `EntriesCompiledBatch`, which is the Output side.
 *
 * @remarks
 * ### Description
 * - Shows the batch name (for example "Import Batch 2026/09/12") and the files or folders imported that day.
 * - Only the first 3 items are shown. The "..." button reveals the rest.
 *
 * ### Props
 * - `batch`: the import batch data (`ImportBatchData`).
 *
 * ### Implementation Logic
 * - `formatBatchName()` builds the title from the batch date.
 * - `useTruncate()` limits the visible items to `VISIBLE_ITEMS` (3) and provides `expand`.
 *
 * ### Relationships
 * - Used by: `SourcePanel`
 * - Uses: `ImportItem`, `MoreButton`, `useTruncate`, `formatBatchName`
 *
 * ### Current limitations
 * - A new batch per day is not created here; batches come from `mockData`.
 */
export default function ImportBatch({ batch }: { batch: ImportBatchData }) {
  const { visible, hasMore, expand } = useTruncate(batch.items, VISIBLE_ITEMS);

  return (
    <section className="mb-3 rounded-xl border border-(color:--text-more-muted) bg-(--bg-light) p-3">
      <h3 className="pb-2 text-center text-lg">{formatBatchName(batch.createdAt)}</h3>
      <ul className="flex flex-col gap-2">
        {visible.map((item) => (
          <li key={item.id}>
            <ImportItem item={item} />
          </li>
        ))}
      </ul>
      {hasMore && <MoreButton onClick={expand} />}
    </section>
  );
}