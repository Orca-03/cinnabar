import { useState, type MouseEvent } from "react";
import ImportContextMenu, { type ImportMenuAction } from "./importContextMenu";
import StageLabel from "./stageLabel";
import { useHighlight } from "../../shared/highlightContext";
import type { ImportItemData } from "../types/importItemData";

const ROW_PADDING_PX = 8;
const INDENT_PX = 12;

export function ItemIcon({ kind }: { kind: ImportItemData["kind"] }) {
  const path = kind === "folder" ? "M1.5 3.5h4l1.5 1.5h7.5v8h-13z" : "M3 1.5h6l4 4v9H3z";
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" aria-hidden>
      <path d={path} />
    </svg>
  );
}

export default function ImportItem({ item, depth }: { item: ImportItemData; depth: number }) {
  const [menuPos, setMenuPos] = useState<{ x: number; y: number } | null>(null);
  const [isOmitted, setIsOmitted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const { highlightedIds } = useHighlight();

  function openMenu(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setMenuPos({ x: e.clientX, y: e.clientY });
  }

  function closeMenu() {
    setMenuPos(null);
  }

  function handleAction(action: ImportMenuAction) {
    if (action === "omit") setIsOmitted((prev) => !prev);
    if (action === "copyPath") navigator.clipboard.writeText(item.name);
  }

  const isFolder = item.kind === "folder";
  // const rowColor = highlightedIds.includes(item.id)
  //   ? "bg-(--bg-light) text-(color:--primary)"
  //   : "hover:bg-(--bg-light)";
  const dim = isOmitted ? "opacity-40" : item.stage === "skipped" ? "opacity-60" : "";

  return (
    <>
      <div
        role="treeitem"
        aria-expanded={isFolder ? isExpanded : undefined}
        onContextMenu={openMenu}
        onClick={isFolder ? () => setIsExpanded((prev) => !prev) : undefined}
        style={{ paddingLeft: ROW_PADDING_PX + depth * INDENT_PX }}
        // className={`group flex h-6 items-center gap-1 pr-2 ${rowColor} ${dim} ${isFolder ? "cursor-pointer" : ""}`}
        className={`group flex h-6 items-center gap-1 pr-2 ${dim} ${isFolder ? "cursor-pointer" : ""}`}
      >
        <span className="w-3 shrink-0 text-center text-xs text-(color:--text-muted)">
          {isFolder ? (isExpanded ? "▾" : "▸") : ""}
        </span>
        <ItemIcon kind={item.kind} />
        <span className="flex-1 truncate">{item.name}</span>
        {item.stage && <StageLabel stage={item.stage} skipReason={item.skipReason} />}
        <button
          aria-label="Remove"
          onClick={(e) => e.stopPropagation()}
          className="hidden cursor-pointer text-(color:--text-muted) hover:text-(color:--error-color) group-hover:block"
        >
          ×
        </button>
      </div>
      {isFolder && isExpanded && item.children?.map((child) => <ImportItem key={child.id} item={child} depth={depth + 1} />)}
      <ImportContextMenu
        x={menuPos?.x ?? 0}
        y={menuPos?.y ?? 0}
        visible={menuPos !== null}
        onClose={closeMenu}
        onSelect={handleAction}
      />
    </>
  );
}