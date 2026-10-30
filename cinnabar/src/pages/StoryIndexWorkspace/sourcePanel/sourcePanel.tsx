import DropBox from "@/components/dropBox";
import ImportBatch from "./importBatch";
import { sortNewestFirst } from "../batchUtils";
import { importBatches } from "../mockData";

/**
 * Component (Import side). The Import panel: header, drop zone and the list of import batches.
 *
 * @remarks
 * ### Description
 * - Header with the title "Import" and an add (⊕) button.
 * - `DropBox` below the header.
 * - A scrollable list of `ImportBatch` cards, newest first.
 *
 * ### Props
 * None.
 *
 * ### Implementation Logic
 * - Sorts the batches with `sortNewestFirst()` before rendering.
 * - The batch list is the only scrolling area, so the header and drop zone stay in view.
 *
 * ### Relationships
 * - Used by: `StoryIndexWorkspace`
 * - Uses: `DropBox`, `ImportBatch`, `sortNewestFirst`, `importBatches`
 *
 * ### Current limitations
 * - The add (⊕) button does nothing.
 * - Scroll container only, no infinite scroll yet.
 * - Data comes from `mockData`.
 */
export default function SourcePanel() {
  return (
    <div className="h-full flex flex-col bg-(--bg) text-(color:--text)">
      <header className="flex items-center justify-between p-4">
        <h2 className="text-2xl">Import</h2>
        <button
          aria-label="Add import"
          className="text-xl text-(color:--text-muted) hover:text-(color:--primary) cursor-pointer"
        >
          ⊕
        </button>
      </header>
      <div className="px-4 pb-3">
        {/*<DropBox />
        
        <p className="px-4 pb-3 text-sm text-(color:--text-muted)">
          {activeProject.name} · entries merge within this project
        </p>

        */}
      </div>
      {/* scrolls when batches exceed the viewport */}
      <div className="flex-1 overflow-y-auto px-4">
        {sortNewestFirst(importBatches).map((batch) => (
          <ImportBatch key={batch.id} batch={batch} />
        ))}

        {/* Version if project is implemented
        
        {sortNewestFirst(filterByProject(importBatches, activeProject.id)).map((batch) => (
          <ImportBatch key={batch.id} batch={batch} />
        ))}
        
        */}
      </div>
    </div>
  );
}