import { EntityRow } from "./entityRow";
import { useTruncate } from "../shared/useTruncate";
import MoreButton from "@/components/moreButton";

import type { EntityStatus } from "../../../shared/entityStatus";

import type {
  OutputEntityData,
  OutputGroupData,
} from "../shared/mockData";

const VISIBLE_ENTITIES = 4;

const STATUS_RANK: Record<EntityStatus, number> = {
  New: 0,
  Merged: 1,
  Updated: 2,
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
// export function sortBySignificance(entities: OutputEntityData[]): OutputEntityData[] {
//   return [...entities].sort(
//     (a, b) => STATUS_RANK[a.status] - STATUS_RANK[b.status],
//   );
// }
export function sortBySignificance(entities: OutputEntityData[]): OutputEntityData[] {
  return [...entities].sort(
    (a, b) =>
      (STATUS_RANK[a.status as EntityStatus] ?? Number.MAX_SAFE_INTEGER) -
      (STATUS_RANK[b.status as EntityStatus] ?? Number.MAX_SAFE_INTEGER),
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
export function EntityGroup({ group }: { group: OutputGroupData }) {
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
