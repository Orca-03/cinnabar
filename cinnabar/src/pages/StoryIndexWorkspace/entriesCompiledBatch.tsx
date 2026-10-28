/**
 * Output side. The compiled entries of one import batch, grouped by entity type.
 * Contains `EntriesCompiledBatch` (default export) and its helpers `sortBySignificance`, `EntityRow` and `EntityGroup`.
 *
 * @packageDocumentation
 */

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
/**
 * Utility (Output side, internal). Sorts entities by significance: New first, then Merged, then Updated.
 *
 * @param entities - The entities to sort.
 * @returns A new sorted array. The input is not changed.
 *
 * @internal
 */
export function sortBySignificance(entities: EntityData[]): EntityData[] {
  return [...entities].sort((a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status]);
}

// Highlight 
/**
 * Component (Output side, internal). One entity with its status tag and name or names.
 *
 * @remarks
 * ### Props
 * - `entity`: the entity data (`EntityData`).
 *
 * ### Implementation Logic
 * - The status tag color comes from the `STATUS_CLASS` map (New, Merged and Updated each use a different App.css variable).
 * - Merged entities show all their names, one per line.
 * - On mouse enter it calls `setHighlightedIds(entity.sourceIds)`. On mouse leave it calls `setHighlightedIds([])`.
 *
 * ### Relationships
 * - Used by: `EntityGroup`
 * - Shared state: writes `highlightedIds` (see the highlight flow guide)
 *
 * @internal
 */
export function EntityRow({ entity }: { entity: EntityData }) {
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

/**
 * Component (Output side, internal). A titled list of entities, for example "Characters".
 *
 * @remarks
 * ### Props
 * - `group`: the group data (`EntityGroupData`).
 *
 * ### Implementation Logic
 * - Sorts the entities with `sortBySignificance()`.
 * - `useTruncate()` limits the visible rows to `VISIBLE_ENTITIES` (4). The "..." button reveals the rest.
 *
 * ### Relationships
 * - Used by: `EntriesCompiledBatch`
 * - Uses: `EntityRow`, `sortBySignificance`, `MoreButton`, `useTruncate`
 *
 * @internal
 */
export function EntityGroup({ group }: { group: EntityGroupData }) {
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

/**
 * Component (Output side). Card with the compiled entries of one import batch. Not to be confused with `ImportBatch`, which is the Import side.
 *
 * @remarks
 * ### Description
 * Shows the batch name and one `EntityGroup` per entity type that has at least one entity.
 *
 * ### Props
 * - `batch`: the output batch data (`OutputBatchData`).
 *
 * ### Implementation Logic
 * - Filters out groups with no entities, so empty groups (for example Organizations with nothing new) are hidden.
 * - `formatBatchName()` builds the title from the batch date.
 *
 * ### Relationships
 * - Used by: `OutputPanel`
 * - Uses: `EntityGroup`, `formatBatchName`
 */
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