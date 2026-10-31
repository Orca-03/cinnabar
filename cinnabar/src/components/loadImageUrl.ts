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