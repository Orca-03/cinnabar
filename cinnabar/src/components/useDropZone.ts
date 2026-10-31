import { useEffect, useRef, useState } from "react";
import { getCurrentWebviewWindow } from "@tauri-apps/api/webviewWindow";

function toCssPixels(value: number): number {
  return value / window.devicePixelRatio;
}

function isInsideElement(element: HTMLElement, x: number, y: number): boolean {
  const rect = element.getBoundingClientRect();
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

/**
 * Hook (Shared). Makes an element accept dropped files and reports when a drag is over it. Uses Tauri's native drag-and-drop event, so it works with absolute file paths.
 *
 * @remarks
 * ### Implementation Logic
 * - The hook is generic over the element type it is attached to.
 * - `ref`: attached to the element, used to find where it is on screen.
 * - `isDragging` state: true while a drag is over the element.
 * - `onPathsRef`: holds the latest `onPaths`, so the listener is registered once and not on every render.
 * - `toCssPixels()`: Tauri reports positions in physical pixels, so this divides by `window.devicePixelRatio` to match the element's measurements.
 * - `isInsideElement()`: tells whether a position falls inside the element's bounding box.
 * - An effect registers a listener for Tauri's drag-drop event. "enter" and "over" set `isDragging` from the position, "leave" clears it, and "drop" clears it and calls `onPaths` only if the drop landed on the element.
 * - Cleanup removes the listener. If the component unmounts before the listener is ready, it is removed as soon as it is.
 *
 * ### Relationships
 * - Used by: `ProjectBanner`
 *
 * ### Current limitations
 * - The Tauri event covers the whole window, so every instance receives every drop and checks the position itself.
 * - It needs Tauri's default file-drop handling (`dragDropEnabled` left on). In this mode the browser's drag events never fire, which may affect other drag features such as flexlayout tab dragging (to be tested).
 * - The hover highlight does not check the file type.
 *
 * @param onPaths - Called with the absolute paths of the files dropped on the element.
 * @returns `isDragging` (whether a drag is over the element) and `dropProps` (an object holding the `ref` to spread onto the element).
 */
export function useDropZone<T extends HTMLElement>(onPaths: (paths: string[]) => void) {
  const ref = useRef<T>(null);
  const onPathsRef = useRef(onPaths);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    onPathsRef.current = onPaths;
  });

  useEffect(() => {
    let cancelled = false;
    let unlisten: (() => void) | undefined;

    function isOver(position: { x: number; y: number }): boolean {
      const element = ref.current;
      if (!element) return false;
      return isInsideElement(element, toCssPixels(position.x), toCssPixels(position.y));
    }

    getCurrentWebviewWindow()
      .onDragDropEvent((event) => {
        const payload = event.payload;
        if (payload.type === "leave") {
          setIsDragging(false);
        } else if (payload.type === "drop") {
          setIsDragging(false);
          if (isOver(payload.position)) onPathsRef.current(payload.paths);
        } else {
          setIsDragging(isOver(payload.position));
        }
      })
      .then((stop) => {
        if (cancelled) stop();
        else unlisten = stop;
      });

    return () => {
      cancelled = true;
      unlisten?.();
    };
  }, []);

  return { isDragging, dropProps: { ref } };
}
