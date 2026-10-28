// child of main input
import MoreButton from "../../components/moreButton";
import { formatBatchName } from "./batchUtils";
import { useHighlight } from "./highlightContext";
import { useTruncate } from "./useTruncate";
import type { EntityData, EntityGroupData, EntityStatus, OutputBatchData } from "./mockData";

const VISIBLE_ENTITIES = 4;

const STATUS_RANK: Record<EntityStatus, number> = { New: 0, Merged: 1, Updated: 2 };

const STATUS_CLASS: Record<EntityStatus, string> = {
  New: "text-(color:--success)",
  Merged: "text-(color:--merge)",
  Updated: "text-(color:--warning)",
};


// TODO: Implement scoring
function sortBySignificance(entities: EntityData[]): EntityData[] {
  return [...entities].sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status]);
}

// Highlight 
function EntityRow({ entity }: { entity: EntityData }) {
  const { setHighlightedIds } = useHighlight();

  return (
    <li
      onMouseEnter={() => setHighlightedIds(entity.sourceIds)}
      onMouseLeave={() => setHighlightedIds([])}
      className="flex items-center gap-4 rounded px-2 py-1 hover:bg-(--bg-light)"
    >
      <span className={`w-20 text-sm ${STATUS_CLASS[entity.status]}`}>{entity.status}</span>
      <div className="flex flex-col">
        {entity.names.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
    </li>
  );
}

function EntityGroup({ group }: { group: EntityGroupData }) {
  const sorted = sortBySignificance(group.entities);
  const { visible, hasMore, expand } = useTruncate(sorted, VISIBLE_ENTITIES);

  return (
    <section className="mb-6">
      <h4 className="mb-2 text-xl">{group.name}</h4>
      <ul className="ml-2 flex flex-col gap-1 border-l border-(color:--text-more-muted) pl-3">
        {visible.map((entity) => (
          <EntityRow key={entity.id} entity={entity} />
        ))}
        {hasMore && <MoreButton onClick={expand} />}
      </ul>
    </section>
  );
}

export default function EntriesCompiledBatch({ batch }: { batch: OutputBatchData }) {
  const relevantGroups = batch.groups.filter((group) => group.entities.length > 0);

  return (
    <article className="rounded-xl border border-(color:--text-more-muted) bg-(--bg-light)">
      <h3 className="border-b border-(color:--text-more-muted) px-5 py-3 text-xl">
        {formatBatchName(batch.date)}
      </h3>
      <div className="p-5">
        {relevantGroups.map((group) => (
          <EntityGroup key={group.name} group={group} />
        ))}
      </div>
    </article>
  );
}