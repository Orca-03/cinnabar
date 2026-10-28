/**
 * Component (Shared). The "..." button that expands a truncated list.
 *
 * @remarks
 * ### Description
 * Rendered at the end of a list that shows only its first items. Clicking it calls the parent's expand function.
 *
 * ### Props
 * - `onClick`: function called when the button is clicked.
 *
 * ### Relationships
 * - Used by: `ImportBatch`, `ImportItem`, `EntityGroup`
 * - Pairs with: `useTruncate`
 */
export default function MoreButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label="Show more"
      className="px-2 text-(color:--text-muted) hover:text-(color:--primary) cursor-pointer"
    >
      ...
    </button>
  );
}