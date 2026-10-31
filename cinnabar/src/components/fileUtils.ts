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
