import { useActiveProject } from "@/context/activeProjectContext";
import EntryList from "./entryList";
import EntryViewer from "./entryViewer";
import { useBrowseEntries } from "./hooks/useBrowseEntries";
import IconButton from "@/components/iconButton"; 

export default function BrowsePage() {
  const { activeProjectPath } = useActiveProject();
  const {
    entries,
    selectedEntry,
    content,
    isLoadingList,
    isLoadingContent,
    error,
    reloadEntries,
    selectEntry,
  } = useBrowseEntries(activeProjectPath);

  return (
    <div className="flex h-full min-h-0 bg-(--bg) text-(color:--text)">
      <EntryList
        entries={entries}
        selectedEntry={selectedEntry}
        isLoading={isLoadingList}
        onSelect={selectEntry}
        onReload={reloadEntries}
      />
      <EntryViewer
        selectedEntry={selectedEntry}
        content={content}
        isLoading={isLoadingContent}
        error={error}
      />
    </div>
  );
}