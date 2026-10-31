/**
 * Utility (Shared). Picks the first image from a list of files.
 *
 * @remarks
 * ### Relationships
 * - Used by: `ProjectBanner`
 *
 * @param files - The files to search.
 * @returns The first file with an image type, or `null` if there is none.
 */
export function pickImageFile(files: File[]): File | null {
  return files.find((file) => file.type.startsWith("image/")) ?? null;
}
