/**
 * Utility (Context). Helpers for working with project paths.
 *
 * @packageDocumentation
 */

/**
 * Utility. Returns the last segment of a path, splitting on `/` and `\`
 * and ignoring empty parts. The project's name is its folder name.
 *
 * @param path - A filesystem path.
 * @returns The folder name (last segment), or an empty string for an empty path.
 */
export function folderName(path: string): string {
  const parts = path.split(/[\\/]/).filter((part) => part.length > 0);
  return parts.length === 0 ? "" : parts[parts.length - 1];
}
