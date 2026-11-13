import { useEffect, type ReactNode } from "react";

/**
  * @name ContextMenu
  * @description
  * ----
  * 
  * ###### Description
  * - ContextMenu is a reusable component that displays a menu at a specific location on the screen.
  * 
  * - ContextMenu is used when users interact with elements that require additional actions, such as right-clicking or selecting a menu button.
  * 
  * - ContextMenu receives its position through the *x* and *y* props and displays its children inside the menu container.
  * 
  * - ContextMenu automatically closes when the user presses the mouse button outside the menu or presses the Escape key.
  * 
  * ----
  * 
  * 
  * ###### Impelentation Logic
  * 
  * ContextMenu receives the following props:
  * 
  * ```visible```
  * 
  * - Controls whether the menu is displayed or hidden.
  * 
  * ```onClose```
  * 
  * - A function passed from the parent component used to close the menu.
  * 
  * ```children```
  * 
  * - The content that will be displayed inside the menu.
  * 
  * 
  * **useEffect()**
  * 
  * - useEffect watches the *visible* state of the menu.
  * 
  * - When ContextMenu becomes visible, it adds event listeners to detect outside mouse presses and Escape key presses.
  * 
  * - When either event occurs, it calls the *onClose()* function.
  * 
  * - When ContextMenu becomes hidden or is removed, the event listeners are cleaned up.
  * 
  * 
  * **handleOutsidePress()**
  * 
  * - handleOutsidePress is a helper function.
  * 
  * - Closes the menu when the user presses a mouse button anywhere outside of ContextMenu.

  * - It listens for mousedown and not click, so pressing another menu's button closes this menu first, and only one menu is open at a time.
  * 
  * 
  * **handleEscape()**
  * 
  * - handleEscape is a helper function.
  * 
  * - Checks if the user presses the Escape key.
  * 
  * - Closes the menu if the Escape key is pressed.
  * 
  * 
  * The menu only renders when *visible* is true.
  * 
  * If *visible* is false, ContextMenu returns null and does not display anything.
  * 
  * 
  * The menu position is controlled using inline styles:
  * 
  * ```style={{
  *   left: x,
  *   top: y,
  * }}
  * ```
  * 
  * This allows the menu to appear where the user interacted with the screen.
  * 
  * 
  * The menu stops *mousedown* inside it from reaching the outside-press listener. Without this, pressing an option would close the menu before the option's click happens. It also stops *click*, so clicks inside the menu do not reach parent click handlers.
  * 
  * ----
  * 
  * @param {number} x - The horizontal position of the context menu
  * @param {number} y - The vertical position of the context menu
  * @param {boolean} visible - Determines if the context menu is displayed
  * @param {Function} onClose - Function used to close the context menu
  * @param {ReactNode} children - The content displayed inside the context menu
  */



type ContextMenuProps = {
  x: number;
  y: number;
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
};

export default function ContextMenu({ x, y, visible, onClose, children }: ContextMenuProps) {
  useEffect(() => {
    if (!visible) return;

    function handleOutsidePress() {
      onClose();
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("mousedown", handleOutsidePress);
    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("mousedown", handleOutsidePress);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <div
      className="fixed border bg-(--bg) text-(color:--text) border-(color:--text-muted) rounded-lg min-w-52 z-50 overflow-hidden"
      style={{ left: x, top: y }}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  );
}