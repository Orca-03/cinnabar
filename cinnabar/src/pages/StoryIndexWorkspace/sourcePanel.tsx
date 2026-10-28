import DropBox from "../../components/dropBox";
import ImportBatch from "./importBatch";
import { sortNewestFirst } from "./batchUtils";
import { importBatches } from "./mockData";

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
        <DropBox />
      </div>
      {/* scrolls when batches exceed the viewport */}
      <div className="flex-1 overflow-y-auto px-4">
        {sortNewestFirst(importBatches).map((batch) => (
          <ImportBatch key={batch.id} batch={batch} />
        ))}
      </div>
    </div>
  );
}