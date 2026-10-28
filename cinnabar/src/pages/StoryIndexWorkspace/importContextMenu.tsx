import ContextMenu from "../../components/contextMenu";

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