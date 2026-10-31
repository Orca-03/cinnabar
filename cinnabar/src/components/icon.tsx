// Eventually I'll import a library rather than rely on this pure math icon creation. + it looks better

/** Data. The icon names `Icon` can draw. */
export type IconName = "filter" | "search" | "plus" | "kebab";

const ICON_PATHS: Record<IconName, string> = {
  filter:
    '<path d="M3 5h18l-7 8v6l-4-2v-4L3 5z" stroke-linejoin="round" />',
  search:
    '<circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />',
  plus: '<path d="M12 5v14M5 12h14" />',
  kebab:
    '<circle cx="12" cy="5" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="12" cy="19" r="1.5" />',
};

/**
 * Component (Shared). Inline SVG icon chosen by name.
 *
 * @remarks
 * ### Description
 * Draws one of a small fixed set of icons: `filter`, `search`, `plus` or `kebab`. It uses `currentColor`, so an icon follows the text color of its parent.
 *
 * ### Props
 * - `name`: which icon to draw (`IconName`).
 *
 * ### Implementation Logic
 * - `ICON_PATHS` maps each name to its SVG markup, so adding an icon means adding one entry.
 *
 * ### Relationships
 * - Used by: `IconButton`
 *
 * ### Current limitations
 * - Placeholder drawings, to be replaced with the final icon set.
 */
export default function Icon({ name }: { name: IconName }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] }}
    />
  );
}
