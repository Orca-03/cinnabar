import { useHighlight } from "../shared/highlightContext";
import type { EntityStatus } from "../../../shared/entityStatus";
import type { OutputEntityData } from "../shared/mockData";

/**
 * Component (Output side, internal). One entity with its status tag and name or names.
 *
 * @remarks
 * ### Props
 * - `entity`: the entity data (`OutputEntityData`).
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
export function EntityRow({ entity }: { entity: OutputEntityData }) {
  const STATUS_CLASS: Record<EntityStatus, string> = {
    New: "text-(color:--success)",
    Merged: "text-(color:--merge)",
    Updated: "text-(color:--warning)",
  };
  const { setHighlightedIds } = useHighlight();

  return (
    <li
      onMouseEnter={() => setHighlightedIds(entity.source_ids)}
      onMouseLeave={() => setHighlightedIds([])}
      className="flex items-center gap-4 rounded px-2 py-1 hover:bg-(--bg-light)"
    >
      <span className={`w-20 text-sm ${STATUS_CLASS[entity.status as EntityStatus] ?? ""}`}>
        {entity.status}
      </span>
      <div className="flex flex-col">
        {entity.names.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
    </li>
  );
}
