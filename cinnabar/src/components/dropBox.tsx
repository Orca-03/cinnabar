import { useState, type DragEvent } from "react";

/**
 * Component (Import side). Dashed drop zone for dragging files or folders into the Import panel.
 *
 * @remarks
 * ### Description
 * - Shows the text "Drag Files or Folders" and the accepted types (txt, epub, pdf).
 * - Highlights its border while something is dragged over it.
 *
 * ### Props
 * None.
 *
 * ### Implementation Logic
 * - `isDragging` state: true while a drag is over the box, used to switch the border style.
 * - `handleDragOver()`: prevents the default browser behavior so a drop is allowed, then sets `isDragging` to true.
 * - `handleDragLeave()`: sets `isDragging` to false.
 * - `handleDrop()`: prevents the default browser behavior and sets `isDragging` to false.
 *
 * ### Relationships
 * - Used by: `SourcePanel`
 *
 * ### Current limitations
 * - `handleDrop()` does not read or store the dropped files.
 */
export default function DropBox() {
  const [isDragging, setIsDragging] = useState(false);

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave() {
    setIsDragging(false);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
  }

  const state = isDragging
    ? "border-(color:--primary) bg-(--bg-light)"
    : "border-(color:--text-more-muted)";

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col justify-between h-32 rounded-xl border border-dashed p-4 ${state}`}
    >
      <p className="text-lg">↓ Drag Files or Folders</p>
      <p className="text-center text-xs text-(color:--text-muted)">txt, epub, pdf</p>
    </div>
  );
}