import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const KEY_STEP = 16;

// Height of a bottom panel the user can drag or resize with the arrow keys.
export default function useVerticalSplit(initialHeight: number, minHeight: number) {
  const [height, setHeight] = useState(initialHeight);
  const drag = useRef<{ startY: number; startHeight: number } | null>(null);

  function clamp(value: number) {
    return Math.max(minHeight, value);
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { startY: event.clientY, startHeight: height };
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!drag.current) return;
    setHeight(clamp(drag.current.startHeight + drag.current.startY - event.clientY));
  }

  function stopDragging() {
    drag.current = null;
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "ArrowUp") setHeight((h) => clamp(h + KEY_STEP));
    if (event.key === "ArrowDown") setHeight((h) => clamp(h - KEY_STEP));
  }

  return {
    height,
    dividerProps: { onPointerDown, onPointerMove, onPointerUp: stopDragging, onPointerCancel: stopDragging, onKeyDown },
  };
}