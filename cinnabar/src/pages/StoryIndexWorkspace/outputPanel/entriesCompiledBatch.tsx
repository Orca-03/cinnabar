/**
 * Output side. The compiled entries of one import batch, grouped by entity type.
 * Contains `EntriesCompiledBatch` (default export) and its helpers `sortBySignificance`, `EntityRow` and `EntityGroup`.
 *
 * @packageDocumentation
 */


import { formatBatchName } from "../batchUtils";
import type {
  EntityData,
  EntityGroupData,
  EntityStatus,
  OutputBatchData,
} from "../mockData";
import { EntityGroup } from "./entityGroup";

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
export default function EntriesCompiledBatch({
  batch,
}: {
  batch: OutputBatchData;
}) {
  const relevantGroups = batch.groups.filter(
    (group) => group.entities.length > 0,
  );

  return (
    <article className="rounded-xl border border-(color:--text-more-muted) bg-(--bg-light)">
      <h3 className="border-b border-(color:--text-more-muted) px-5 py-3 text-xl">
        {formatBatchName(batch.createdAt)}
      </h3>
      <div className="p-5">
        {relevantGroups.map((group) => (
          <EntityGroup key={group.name} group={group} />
        ))}
      </div>
    </article>
  );
}
