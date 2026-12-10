import type { BatchFile } from "../types/importBatchData";
import type { ImportItemData } from "../types/importItemData";

type FolderRow = ImportItemData & { children: ImportItemData[] };

const NAME_COLLATOR = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

/** Folders first, then files. Names compare in natural order, so "Chapter 2" comes before "Chapter 10". */
function sortRows(rows: ImportItemData[]): void {
  rows.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === "folder" ? -1 : 1;
    return NAME_COLLATOR.compare(a.name, b.name);
  });
  rows.forEach((row) => row.children && sortRows(row.children));
}

/** A skipped file gets an id from its source, because its path can match a staged file's path. */
function buildFileRow(batchId: string, file: BatchFile, name: string): ImportItemData {
  const id = file.stage === "skipped" ? `${batchId}:skipped:${file.sourcePath}` : `${batchId}:${file.path}`;
  return { id, name, kind: "file", stage: file.stage, skipReason: file.skipReason };
}

/**
 * Utility (Import). Turns a batch's flat file list into nested folder and file rows.
 *
 * @remarks
 * `Harry Potter/Sub/Chapter 3.txt` becomes a `Harry Potter` folder holding a `Sub` folder holding
 * the file. Folders match ignoring letter case, as Windows does, and keep the name they were first
 * seen with. Rows are sorted by `sortRows`.
 *
 * @param batchId - The batch's id, used to make row ids unique across batches.
 * @param files - The batch's files.
 * @returns The top-level rows.
 */
export function buildItemTree(batchId: string, files: BatchFile[]): ImportItemData[] {
  const topRows: ImportItemData[] = [];
  const foldersByPath = new Map<string, FolderRow>();

  for (const file of files) {
    const segments = file.path.split("/");
    const fileName = segments.pop() ?? file.path;
    let rows = topRows;
    let folderPath = "";
    for (const segment of segments) {
      folderPath = folderPath ? `${folderPath}/${segment}` : segment;
      let folder = foldersByPath.get(folderPath.toLowerCase());
      if (!folder) {
        folder = { id: `${batchId}:folder:${folderPath}`, name: segment, kind: "folder", children: [] };
        foldersByPath.set(folderPath.toLowerCase(), folder);
        rows.push(folder);
      }
      rows = folder.children;
    }
    rows.push(buildFileRow(batchId, file, fileName));
  }
  sortRows(topRows);
  return topRows;
}