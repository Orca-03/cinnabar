import { useState, type MouseEvent } from "react";
import MoreButton from "../../components/moreButton";
import ImportContextMenu, { type ImportMenuAction } from "./importContextMenu";
import { useHighlight } from "./highlightContext";
import { useTruncate } from "./useTruncate";
import type { ImportItemData } from "./mockData";

const VISIBLE_CHILDREN = 3;

function ItemIcon({ kind }: { kind: ImportItemData["kind"] }) {
  const path = kind === "folder" ? "M1.5 3.5h4l1.5 1.5h7.5v8h-13z" : "M3 1.5h6l4 4v9H3z";
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" aria-hidden>
      <path d={path} />
    </svg>
  );
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="w-24 text-center">
      <div className="h-1 rounded bg-(--text-more-muted)">
        <div className="h-1 rounded bg-(--success)" style={{ width: `${value}%` }} />
      </div>
      <span className="text-[10px] text-(color:--text-muted)">{value >= 100 ? "Complete" : "Loading"}</span>
    </div>
  );
}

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