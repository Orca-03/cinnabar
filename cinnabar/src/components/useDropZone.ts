import { useState, type DragEvent } from "react";

/**
 * Hook (Shared). Makes an element accept dropped files and reports when a drag is over it.
 *
 * @remarks
 * ### Implementation Logic
 * - `isDragging` state: true while a drag is over the element.
 * - `handleDragOver()`: prevents the default browser behavior so a drop is allowed, then sets `isDragging` to true.
 * - `handleDragLeave()`: sets `isDragging` to false, except when the pointer only moved onto a child of the element (this avoids flicker).
 * - `handleDrop()`: prevents the default behavior, sets `isDragging` to false and passes the dropped files to `onFiles`.
 *
 * ### Relationships
 * - Used by: `ProjectBanner`
 *
 * ### Current limitations
 * - Uses the browser's drag events and gives `File` objects, not file paths.
 * - Inside the Tauri window these events do not fire by default, because Tauri handles file drops natively. The hook's return shape is meant to stay the same if its internals switch to Tauri's drag-drop event.
 *
 * @param onFiles - Called with the files dropped on the element.
 * @returns `isDragging` (whether a drag is over the element) and `dropProps` (the handlers to spread onto the element).
 */
export function useDropZone(onFiles: (files: File[]) => void) {
  const [isDragging, setIsDragging] = useState(false);

  function handleDragOver(e: DragEvent<HTMLElement>) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(e: DragEvent<HTMLElement>) {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setIsDragging(false);
  }

  function handleDrop(e: DragEvent<HTMLElement>) {
    e.preventDefault();
    setIsDragging(false);
    onFiles(Array.from(e.dataTransfer.files));
  }

  return {
    isDragging,
    dropProps: {
      onDragOver: handleDragOver,
      onDragLeave: handleDragLeave,
      onDrop: handleDrop,
    },
  };
}
