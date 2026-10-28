/**
 * Import side. One row in an import batch: a file, or a folder with child rows.
 * Contains `ImportItem` (default export) and its helpers `ItemIcon` and `ProgressBar`.
 *
 * @packageDocumentation
 */

import { useState, type MouseEvent } from "react";
import MoreButton from "../../components/moreButton";
import ImportContextMenu, { type ImportMenuAction } from "./importContextMenu";
import { useHighlight } from "./highlightContext";
import { useTruncate } from "./useTruncate";
import type { ImportItemData } from "./mockData";

const VISIBLE_CHILDREN = 3;

/**
 * Component (Import side, internal). Placeholder icon for a file or a folder.
 *
 * @remarks
 * ### Props
 * - `kind`: `"file"` or `"folder"`.
 *
 * ### Implementation Logic
 * Chooses a different inline SVG path depending on `kind`. Uses `currentColor`, so the icon follows the text color.
 *
 * ### Current limitations
 * - Placeholder icons, to be replaced with the final icon set.
 *
 * @internal
 */
export function ItemIcon({ kind }: { kind: ImportItemData["kind"] }) {
  const path = kind === "folder" ? "M1.5 3.5h4l1.5 1.5h7.5v8h-13z" : "M3 1.5h6l4 4v9H3z";
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" aria-hidden>
      <path d={path} />
    </svg>
  );
}

/**
 * Component (Import side, internal). Progress bar with a "Complete" or "Loading" label.
 *
 * @remarks
 * ### Props
 * - `value`: progress from 0 to 100.
 *
 * ### Implementation Logic
 * The fill width equals `value`. The label is "Complete" when `value` is 100 or more, otherwise "Loading".
 *
 * @internal
 */
export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="w-24 text-center">
      <div className="h-1 rounded bg-(--text-more-muted)">
        <div className="h-1 rounded bg-(--success)" style={{ width: `${value}%` }} />
      </div>
      <span className="text-[10px] text-(color:--text-muted)">{value >= 100 ? "Complete" : "Loading"}</span>
    </div>
  );
}

/**
 * Component (Import side). A single file or folder row with an icon, name, progress bar and remove button.
 *
 * @remarks
 * ### Description
 * - Folders render their children as nested `ImportItem` rows (recursive). Only the first 3 children are shown, and "..." reveals the rest.
 * - Opens a context menu on right click.
 * - Its border lights up when its id is in the shared highlight list.
 *
 * ### Props
 * - `item`: the file or folder data (`ImportItemData`).
 *
 * ### Implementation Logic
 * - `menuPos` state: the menu position, or null when the menu is closed.
 * - `omitted` state: true when the item was omitted, which dims the row.
 * - `openMenu()`: prevents the browser menu, stops propagation (so a parent folder does not also open its menu) and stores the click position.
 * - `closeMenu()`: clears `menuPos`.
 * - `handleAction()`: "omit" toggles `omitted`, "copyPath" copies the name to the clipboard, other actions are ignored.
 *
 * ### Relationships
 * - Used by: `ImportBatch`, and `ImportItem` itself for folder children
 * - Uses: `ImportContextMenu`, `MoreButton`, `useTruncate`, `useHighlight`, `ItemIcon`, `ProgressBar`
 * - Shared state: reads `highlightedIds` (see the highlight flow guide)
 *
 * ### Current limitations
 * - "omit file" only dims the row.
 * - "copy path" copies the file name, not a real path.
 * - The remove (×) button does nothing.
 * - Children hidden by truncation are not rendered, so they cannot light up.
 */
export default function ImportItem({ item }: { item: ImportItemData }) {
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);
  const [omitted, setOmitted] = useState(false);
  const { highlightedIds } = useHighlight();
  const { visible, hasMore, expand } = useTruncate(item.children ?? [], VISIBLE_CHILDREN);

  function openMenu(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setMenuPos({ x: e.clientX, y: e.clientY });
  }

  function closeMenu() {
    setMenuPos(null);
  }

  function handleAction(action: ImportMenuAction) {
    if (action === "omit") setOmitted((prev) => !prev);
    if (action === "copyPath") navigator.clipboard.writeText(item.name);
  }

  const border = highlightedIds.includes(item.id)
    ? "border-(color:--primary)"
    : "border-(color:--text-more-muted)";

  return (
    <div
      onContextMenu={openMenu}
      className={`rounded-md border bg-(--bg) px-2 py-1 ${border} ${omitted ? "opacity-40" : ""}`}
    >
      <div className="flex items-center gap-2">
        <ItemIcon kind={item.kind} />
        <span className="flex-1 truncate">{item.name}</span>
        <ProgressBar value={item.progress} />
        <button
          aria-label="Remove"
          className="text-(color:--text-muted) hover:text-(color:--error-color) cursor-pointer"
        >
          ×
        </button>
      </div>

      {item.children && (
        <ul className="ml-4 mt-1 flex flex-col gap-1">
          {visible.map((child) => (
            <li key={child.id}>
              <ImportItem item={child} />
            </li>
          ))}
          {hasMore && <MoreButton onClick={expand} />}
        </ul>
      )}

      <ImportContextMenu
        x={menuPos?.x ?? 0}
        y={menuPos?.y ?? 0}
        visible={menuPos !== null}
        onClose={closeMenu}
        onSelect={handleAction}
      />
    </div>
  );
}