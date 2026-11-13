import { useCallback, useState, type MouseEvent } from "react";

type MenuPosition = { x: number; y: number };

/**
 * Hook (Shared). Holds the position and visibility of a context menu, and opens it under the element that was clicked.
 *
 * @remarks
 * ### Implementation Logic
 * - `position` state: where the menu is shown, or null when it is closed.
 * - `close()`: sets `position` to null. Its identity is stable, because `ContextMenu` registers listeners that depend on it.
 * - `openBelow()`: places the menu at the bottom-left corner of the clicked element. A keyboard click has no useful pointer position, so the element's own position is used. It does not stop the click from propagating, because `ContextMenu` closes on `mousedown` and the click that opens a menu comes after it.
 * - `menuProps`: `x`, `y`, `visible` and `onClose`, ready to spread onto `ContextMenu` or a wrapper with the same props.
 *
 * ### Relationships
 * - Used by: `ProjectListItem`
 *
 * ### Current limitations
 * - Pressing the button of a menu that is already open closes the menu and then reopens it on release, so it appears to stay open.
 * - The menu does not move if it would leave the window.
 * - Opening at the pointer (for right-click) is not included yet. It will be added when `ImportItem` is moved onto this hook.
 *
 * @returns `menuProps` (the props for the menu) and `openBelow` (opens the menu under the clicked element).
 */
export default function useContextMenuState() {
  const [position, setPosition] = useState<MenuPosition | null>(null);

  const close = useCallback(() => setPosition(null), []);

  function openBelow(event: MouseEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setPosition({ x: rect.left, y: rect.bottom });
  }

  return {
    menuProps: {
      x: position?.x ?? 0,
      y: position?.y ?? 0,
      visible: position !== null,
      onClose: close,
    },
    openBelow,
  };
}
