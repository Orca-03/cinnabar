1. Rust: src-tauri/src/lib.rs

Add this above run():

Wrap
rust
use std::path::Path;

const MAX_IMAGE_BYTES: u64 = 10 * 1024 * 1024;
const IMAGE_EXTENSIONS: [&str; 5] = ["png", "jpg", "jpeg", "webp", "gif"];

/// Whether the path ends in one of the allowed image extensions.
fn has_image_extension(path: &Path) -> bool {
    path.extension()
        .and_then(|ext| ext.to_str())
        .map(|ext| IMAGE_EXTENSIONS.contains(&ext.to_lowercase().as_str()))
        .unwrap_or(false)
}

/// Reads an image file and returns its raw bytes. Refuses other file types and files over 10 MB.
#[tauri::command]
fn read_image(path: String) -> Result<tauri::ipc::Response, String> {
    let path = Path::new(&path);
    if !has_image_extension(path) {
        return Err("Not an image file".into());
    }
    let size = std::fs::metadata(path).map_err(|e| e.to_string())?.len();
    if size > MAX_IMAGE_BYTES {
        return Err("Image is too large".into());
    }
    let bytes = std::fs::read(path).map_err(|e| e.to_string())?;
    Ok(tauri::ipc::Response::new(bytes))
}

Then add the command to your existing handler list. I can’t see your file, so keep whatever is already there:

Wrap
rust
.invoke_handler(tauri::generate_handler![greet, read_image])

I believe commands defined in your own app are allowed by default in Tauri v2, so no capability change is needed. If invoke fails with a “not allowed” error, tell me. fs:default can stay or go, because nothing uses it now.

2. src/components/useDropZone.ts (replace the file)
Wrap
ts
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
3. src/components/fileUtils.ts (replace the file)
Wrap
ts
/**
 * Utility (Shared). Helpers for recognizing image files by their path.
 *
 * @packageDocumentation
 */

const IMAGE_MIME_TYPES = new Map([
  ["png", "image/png"],
  ["jpg", "image/jpeg"],
  ["jpeg", "image/jpeg"],
  ["webp", "image/webp"],
  ["gif", "image/gif"],
]);

function extensionOf(path: string): string {
  const dot = path.lastIndexOf(".");
  return dot === -1 ? "" : path.slice(dot + 1).toLowerCase();
}

/**
 * Utility. Picks the first image path from a list of paths.
 *
 * @remarks
 * Recognizes images by file extension (png, jpg, jpeg, webp, gif), because a path carries no type information. The Rust command `read_image` repeats this list, so keep the two in sync.
 *
 * ### Relationships
 * - Used by: `ProjectBanner`
 *
 * @param paths - The file paths to search.
 * @returns The first path with an image extension, or `null` if there is none.
 */
export function pickImagePath(paths: string[]): string | null {
  return paths.find((path) => IMAGE_MIME_TYPES.has(extensionOf(path))) ?? null;
}

/**
 * Utility. Gives the MIME type for an image path.
 *
 * ### Relationships
 * - Used by: `loadImageUrl`
 *
 * @param path - A file path.
 * @returns The MIME type, for example `"image/png"`, or an empty string if the extension is not a known image type.
 */
export function imageMimeType(path: string): string {
  return IMAGE_MIME_TYPES.get(extensionOf(path)) ?? "";
}
4. src/components/loadImageUrl.ts (new file)
Wrap
ts
import { invoke } from "@tauri-apps/api/core";
import { imageMimeType } from "./fileUtils";

/**
 * Utility (Shared). Reads an image file from disk and returns a URL the page can display.
 *
 * @remarks
 * Asks the Rust command `read_image` for the file's bytes and wraps them in a Blob. The caller must call `URL.revokeObjectURL` on the result when it is no longer needed.
 *
 * ### Relationships
 * - Used by: `ProjectBanner`
 * - Uses: `imageMimeType`
 *
 * ### Current limitations
 * - The Rust command only reads files with an image extension and refuses files over 10 MB. The returned promise rejects in those cases.
 * - The command reads any image on disk that the frontend asks for, so it is narrower than a general read permission, but not path-restricted.
 *
 * @param path - The absolute path of the image file.
 * @returns A promise of an object URL for the image.
 */
export async function loadImageUrl(path: string): Promise<string> {
  const bytes = await invoke<ArrayBuffer>("read_image", { path });
  const blob = new Blob([bytes], { type: imageMimeType(path) });
  return URL.createObjectURL(blob);
}
5. ProjectBanner

I haven’t seen your file, so these are the pieces to swap. Adjust the import paths to your folders. The cover state, the revoke effect and the JSX stay as they are.

Wrap
tsx
import { useDropZone } from "../../../components/useDropZone";
import { pickImagePath } from "../../../components/fileUtils";
import { loadImageUrl } from "../../../components/loadImageUrl";

Replace handleFiles with:

Wrap
tsx
async function handlePaths(paths: string[]) {
  const path = pickImagePath(paths);
  if (!path) return;
  try {
    setCoverUrl(await loadImageUrl(path));
  } catch (error) {
    console.error(error);
  }
}

Replace the hook call with:

Wrap
tsx
const { isDragging, dropProps } = useDropZone<HTMLElement>(handlePaths);

Replace the three sections of its comment with:

Wrap
 * ### Implementation Logic
 * - `coverUrl` state: an object URL for the dropped image, or null.
 * - `handlePaths()`: picks the first image path with `pickImagePath()`, loads it with `loadImageUrl()` and stores the URL. If loading fails, the current cover is kept.
 * - An effect revokes the previous URL when the cover changes and when the banner unmounts, so the browser does not keep old images in memory.
 * - `useDropZone()` supplies `isDragging` (used for the outline and the hint) and the `ref` that tells it where the banner is.
 *
 * ### Relationships
 * - Used by: `ProjectsPage`
 * - Uses: `useDropZone`, `pickImagePath`, `loadImageUrl`
 *
 * ### Current limitations
 * - The cover is not saved. It is lost when the page unmounts or another project is selected (the parent gives the banner a new key per project).
 * - There is no click-to-choose alternative, so people who cannot drag cannot set a cover yet.
 * - Only images up to 10 MB with a known image extension can be loaded.
6. Housekeeping
Add src/components/loadImageUrl.ts to the typedoc.json entry points.
In guides/index.md, change the banner line to ProjectBanner → useDropZone, pickImagePath, loadImageUrl and add the loadImageUrl link.
If @tauri-apps/plugin-fs was only installed for this test, you can remove it.