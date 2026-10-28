import { useState } from "react";

/**
 * Hook (Shared). Limits a list to its first items and lets the caller reveal the rest.
 *
 * @remarks
 * ### Implementation Logic
 * - `expanded` state starts false.
 * - `visible` is the first `limit` items until expanded, then all items.
 * - `hasMore` is true only while collapsed and the list is longer than `limit`.
 * - `expand()` sets `expanded` to true. There is no collapse.
 *
 * ### Relationships
 * - Used by: `ImportBatch`, `ImportItem`, `EntityGroup`
 * - Pairs with: `MoreButton`
 *
 * @param items - The full list.
 * @param limit - How many items to show before truncating.
 * @returns `visible` (items to render), `hasMore` (whether to show the "..." button) and `expand` (reveals all items).
 */
export function useTruncate<T>(items: T[], limit: number) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? items : items.slice(0, limit);
  const hasMore = !expanded && items.length > limit;
  return { visible, hasMore, expand: () => setExpanded(true) };
}