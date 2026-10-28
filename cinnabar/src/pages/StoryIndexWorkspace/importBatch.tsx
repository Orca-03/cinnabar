import MoreButton from "../../components/moreButton";
import ImportItem from "./importItem"; 
import { formatBatchName } from "./batchUtils";
import { useTruncate } from "./useTruncate";
import type { ImportBatchData } from "./mockData";

const VISIBLE_ITEMS = 3;

export default function ImportBatch({ batch }: { batch: ImportBatchData }) {
  const { visible, hasMore, expand } = useTruncate(batch.items, VISIBLE_ITEMS);

  return (
    <section className="mb-3 rounded-xl border border-(color:--text-more-muted) bg-(--bg-light) p-3">
      <h3 className="pb-2 text-center text-lg">{formatBatchName(batch.date)}</h3>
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