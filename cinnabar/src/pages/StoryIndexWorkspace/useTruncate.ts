import { useState } from "react";

export function useTruncate<T>(items: T[], limit: number) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? items : items.slice(0, limit);
  const hasMore = !expanded && items.length > limit;
  return { visible, hasMore, expand: () => setExpanded(true) };
}