import EntriesCompiledBatch from "./entriesCompiledBatch";
import { sortNewestFirst } from "../shared/batchUtils";
import { outputBatches } from "../shared/mockData.old";

/**
 * Component (Output side). The Output panel: one card per import batch, newest first.
 *
 * @remarks
 * ### Description
 * Title "Output" followed by a centered column of `EntriesCompiledBatch` cards. The panel scrolls when the cards exceed the view.
 *
 * ### Props
 * None.
 *
 * ### Relationships
 * - Used by: `StoryIndexWorkspace`
 * - Uses: `EntriesCompiledBatch`, `sortNewestFirst`, `outputBatches`
 *
 * ### Current limitations
 * - Scroll container only, no infinite scroll yet.
 * - Data comes from `mockData`.
 */
export default function OutputPanel() {
  return (
    <div className="h-full overflow-y-auto bg-(--bg) p-6 text-(color:--text)">
      <h2 className="mb-6 text-center text-3xl">Output</h2>
      <div className="mx-auto flex max-w-(--max-width) flex-col gap-6">
        {sortNewestFirst(outputBatches).map((batch) => (
          <EntriesCompiledBatch key={batch.id} batch={batch} />
        ))}
      </div>
    </div>
  );
}