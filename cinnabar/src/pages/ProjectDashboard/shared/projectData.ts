/**
 * Data (Projects). One project folder found on disk.
 *
 * @remarks
 * `path` is the absolute folder path and identifies the project. `name` is the folder name. `lastModified` is the folder's modified time in milliseconds since 1970, or null if the system could not give it. `readable` is false when the folder has a settings file that could not be read.
 *
 * This type is the contract with the Rust list command. Changing it means changing the command's result (and the other way round).
 *
 * @packageDocumentation
 */
export type ProjectData = {
  path: string;
  name: string;
  lastModified: number | null;
  readable: boolean;
};
