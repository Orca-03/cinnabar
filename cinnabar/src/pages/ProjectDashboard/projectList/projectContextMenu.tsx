import ContextMenu from "../../../components/contextMenu";

type ProjectContextMenuProps = {
  x: number;
  y: number;
  visible: boolean;
  onClose: () => void;
  onDelete: () => void;
};

/**
 * Component (Projects, list side). The menu that opens from a project row's kebab button.
 *
 * @remarks
 * ### Description
 * Lists one option, "Delete project", shown in the error color. It is a thin wrapper that supplies the option to the shared `ContextMenu`.
 *
 * ### Props
 * - `x`, `y`: screen position of the menu.
 * - `visible`: whether the menu is shown.
 * - `onClose`: function that closes the menu.
 * - `onDelete`: function called when "Delete project" is chosen.
 *
 * ### Implementation Logic
 * - `handleDelete()`: calls `onDelete`, then `onClose`. `ContextMenu` stops clicks inside it from reaching the window, so the menu has to close itself.
 *
 * ### Relationships
 * - Used by: `ProjectListItem`
 * - Uses: `ContextMenu`
 */
export default function ProjectContextMenu({ x, y, visible, onClose, onDelete }: ProjectContextMenuProps) {
  function handleDelete() {
    onDelete();
    onClose();
  }

  return (
    <ContextMenu x={x} y={y} visible={visible} onClose={onClose}>
      <button
        type="button"
        onClick={handleDelete}
        className="block w-full cursor-pointer px-4 py-3 text-left text-(color:--error-color) hover:bg-(--bg-light)"
      >
        Delete project
      </button>
    </ContextMenu>
  );
}
