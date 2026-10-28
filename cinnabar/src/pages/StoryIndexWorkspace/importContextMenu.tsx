import ContextMenu from "../../components/contextMenu";

/**
 * Data. The actions the import context menu can trigger: `"omit"`, `"showUnaccepted"` or `"copyPath"`.
 */
export type ImportMenuAction = "omit" | "showUnaccepted" | "copyPath";

const OPTIONS: { action: ImportMenuAction; label: string }[] = [
  { action: "omit", label: "omit file" },
  { action: "showUnaccepted", label: "show unaccepted files" },
  { action: "copyPath", label: "copy path" },
];

type Props = {
  x: number;
  y: number;
  visible: boolean;
  onClose: () => void;
  onSelect: (action: ImportMenuAction) => void;
};

/**
 * Component (Import side). The right-click menu for an import item.
 *
 * @remarks
 * ### Description
 * Lists three options: "omit file", "show unaccepted files" and "copy path". It is a thin wrapper that supplies the options to the shared `ContextMenu`.
 *
 * ### Props
 * - `x`, `y`: screen position of the menu.
 * - `visible`: whether the menu is shown.
 * - `onClose`: function that closes the menu.
 * - `onSelect`: function called with the chosen `ImportMenuAction`.
 *
 * ### Implementation Logic
 * - `handleClick()`: calls `onSelect` with the chosen action, then calls `onClose`.
 * - The `OPTIONS` list defines each action and its label, so adding an option means adding one entry.
 *
 * ### Relationships
 * - Used by: `ImportItem`
 * - Uses: `ContextMenu`
 *
 * ### Current limitations
 * - "show unaccepted files" is not handled by `ImportItem` and does nothing.
 */
export default function ImportContextMenu({ x, y, visible, onClose, onSelect }: Props) {
  function handleClick(action: ImportMenuAction) {
    onSelect(action);
    onClose();
  }

  return (
    <ContextMenu x={x} y={y} visible={visible} onClose={onClose}>
      {OPTIONS.map(({ action, label }) => (
        <button
          key={action}
          onClick={() => handleClick(action)}
          className="block w-full cursor-pointer border-b border-(color:--text-more-muted) px-4 py-3 text-left last:border-b-0 hover:bg-(--bg-light)"
        >
          {label}
        </button>
      ))}
    </ContextMenu>
  );
}