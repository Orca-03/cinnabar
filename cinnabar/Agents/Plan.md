Plan: native drag-and-drop (branch B)
Goal

Replace the browser drag events in useDropZone with Tauri’s native drag-drop event, so drops give absolute paths. Keep the same structure and follow Agents.md.

Out of scope
Do not touch dropBox.tsx.
Do not edit anything outside src/ (tauri.conf.json, src-tauri/, capabilities). Report errors instead.
Do not change dragDropEnabled. Leave it at its default (on).
Prerequisites (done by the user, outside src/)
dragDropEnabled is not set to false in tauri.conf.json.
The Tauri fs plugin is installed (JS package and Rust side, registered in src-tauri/src/lib.rs), with a capability allowing readFile. I haven’t confirmed whether dropped paths are permitted automatically or need a scope entry, so test it.
Files changed
1. src/components/useDropZone.ts (rewrite)

Signature: useDropZone<T extends HTMLElement>(onPaths: (paths: string[]) => void). Returns { isDragging, dropProps }, where dropProps = { ref }.

ref = useRef<T>(null).
onPathsRef: holds the latest onPaths, updated every render, so the effect registers once.
Module helpers (not exported): toCssPixels(value: number): number (divide by window.devicePixelRatio) and isInsideElement(element: HTMLElement, x: number, y: number): boolean (compare against getBoundingClientRect()).
Effect with an empty dependency array registers getCurrentWebviewWindow().onDragDropEvent(handler) from @tauri-apps/api/webviewWindow:
"enter" and "over": setIsDragging(inside), where inside comes from payload.position.
"leave": setIsDragging(false).
"drop": setIsDragging(false), and if inside, call onPathsRef.current(payload.paths).
Ignore events while ref.current is null.
Cleanup: the registration is async. Use a cancelled flag and call the returned unlisten function if the cleanup ran first, otherwise on cleanup. This prevents a leftover listener under React StrictMode.

Replace the doc comment above useDropZone:

Wrap
ts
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
2. src/components/fileUtils.ts (rewrite, pure functions only)

Remove pickImageFile. Add:

IMAGE_MIME_TYPES constant: png, jpg, jpeg, webp, gif mapped to their image/* types.
extensionOf(path) (not exported): lowercase text after the last ., or "".
pickImagePath(paths: string[]): string | null: the first path with a known image extension.
imageMimeType(path: string): string: the MIME type for the path’s extension, or "" if unknown.
Wrap
ts
/**
 * Utility (Shared). Helpers for recognizing image files by their path.
 *
 * @packageDocumentation
 */
Wrap
ts
/**
 * Utility. Picks the first image path from a list of paths.
 *
 * @remarks
 * Recognizes images by file extension (png, jpg, jpeg, webp, gif), because a path carries no type information.
 *
 * ### Relationships
 * - Used by: `ProjectBanner`
 *
 * @param paths - The file paths to search.
 * @returns The first path with an image extension, or `null` if there is none.
 */
Wrap
ts
/**
 * Utility. Gives the MIME type for an image path.
 *
 * ### Relationships
 * - Used by: `loadImageUrl`
 *
 * @param path - A file path.
 * @returns The MIME type, for example `"image/png"`, or an empty string if the extension is not a known image type.
 */
3. src/components/loadImageUrl.ts (new)

Export loadImageUrl(path: string): Promise<string>. It uses readFile from @tauri-apps/plugin-fs, builds new Blob([bytes], { type: imageMimeType(path) }), and returns URL.createObjectURL(blob). Reading is the only job of this file, so it stays separate from fileUtils.ts.

Wrap
ts
/**
 * Utility (Shared). Reads an image file from disk and returns a URL the page can display.
 *
 * @remarks
 * Reads the file through the Tauri fs plugin and wraps it in a Blob. The caller must call `URL.revokeObjectURL` on the result when it is no longer needed.
 *
 * ### Relationships
 * - Used by: `ProjectBanner`
 * - Uses: `imageMimeType`
 *
 * ### Current limitations
 * - Needs permission to read the path in the Tauri capabilities. If the read is denied, the returned promise rejects.
 * - Loads the whole file into memory, which is fine for cover images.
 *
 * @param path - The absolute path of the image file.
 * @returns A promise of an object URL for the image.
 */
4. src/pages/Projects/detail/projectBanner.tsx (small change)
Rename handleFiles to async handlePaths(paths: string[]): const path = pickImagePath(paths). If none, return. Otherwise const url = await loadImageUrl(path) and setCoverUrl(url). On failure keep the current cover and log one console.error (temporary, to be removed once this branch is settled).
const { isDragging, dropProps } = useDropZone<HTMLElement>(handlePaths). The rest is unchanged, including {...dropProps} on the <header>.

Replace the “Implementation Logic”, “Relationships” and “Current limitations” parts of the comment with:

Wrap
ts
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
 * - Reading the image needs fs permission in the Tauri capabilities.
5. Docs housekeeping
typedoc.json: add src/components/loadImageUrl.ts to the entry points.
guides/index.md: change the banner line to ProjectBanner → useDropZone, pickImagePath, loadImageUrl, and add loadImageUrl to the generated links.
Do not edit guides/projects-state.md.
Verify (agent)
Run the build script from package.json (one-line explanation first). No type errors.
Run npm run docs. Every entry point has one matching .md. If TypeDoc flattens the output, stop and report.
Search the new code for hex, hsl or rgb values. There should be none.
dropBox.tsx and everything outside src/ are unchanged.
Test (user, in tauri dev)
Flexlayout first: drag a tab and a border panel on the Import page. If dragging breaks, stop here. It’s the one that decides between branches A and B.
Hover: drag an image over the banner. The dashed outline appears over the banner only and clears when you leave.
Hit-test at display scaling: repeat at 125% or 150% Windows scaling. If the outline appears offset from the banner, the pixel conversion is wrong. Report the logged position and the banner’s rectangle.
Drop: the cover appears. If you get a permission error, add the fs capability (and scope if needed) and retry.
Done when
The three source files and the new loadImageUrl.ts match this spec, with the comments inserted verbatim.
The hover and drop work on the banner in tauri dev, and flexlayout dragging still works.
No file outside src/ has been edited by the agent.