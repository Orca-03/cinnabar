import IconButton from "@/components/iconButton";
import { useActiveProject } from "../../../context/activeProjectContext";
import EntriesCompiledBatch from "./entriesCompiledBatch";
import useBatchOutputs from "./hooks/useBatchOutputs";

export default function OutputPanel() {
  const { activeProjectPath } = useActiveProject(); 
  const { outputs, isLoading, reloadOutputs } = useBatchOutputs(activeProjectPath);

  return (
    <div className="h-full overflow-y-auto bg-(--bg) p-6 text-(color:--text)">
      <div className="mb-6 flex items-center justify-center gap-2">
        <h2 className="text-3xl">Output</h2>
        <IconButton icon="reload" label="Reload output" disabled={isLoading} onClick={reloadOutputs} />
      </div>
      <div className="mx-auto flex max-w-(--max-width) flex-col gap-6">
        {outputs.map((batch) => (
          <EntriesCompiledBatch key={batch.id} batch={batch} />
        ))}
      </div>
    </div>
  );
}