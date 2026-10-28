import { useState, type DragEvent } from "react";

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