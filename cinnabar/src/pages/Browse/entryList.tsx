import IconButton from "@/components/iconButton";

type EntryListProps = {
  entries: string[];
  selectedEntry: string | null;
  isLoading: boolean;
  onSelect: (entryName: string) => void;
  onReload: () => void;
};

export default function EntryList({
  entries,
  selectedEntry,
  isLoading,
  onSelect,
  onReload,
}: EntryListProps) {
  return (
    
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-(color:--text-more-muted) bg-(--bg-dark)">
      {/* Files */}
      <div className="flex items-center border-b border-(color:--text-more-muted) px-4 py-3">
        <h3 className="text-lg">Files</h3>
        <div className="flex flex-row justify-end ml-24">
          <IconButton icon="filter" label="Filter projects" />
          <IconButton icon="search" label="Search projects" />
          <IconButton icon="reload" label="Search projects" />
        </div>
      </div>
      {/* Entries */}
      <div className="flex items-center border-b border-(color:--text-more-muted) px-4 py-3">
        <h3 className="text-lg">Entries</h3>
        <div className="flex flex-row justify-end ml-20">
          <IconButton icon="filter" label="Search projects" />
          <IconButton icon="search" label="Search projects" />
          <IconButton
            icon="reload"
            label="Reload entries"
            disabled={isLoading}
            onClick={onReload}
          />
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2">
        {isLoading && entries.length === 0 ? (
          <p className="px-2 py-3 text-sm text-(color:--text-muted)">Loading entries...</p>
        ) : entries.length === 0 ? (
          <p className="px-2 py-3 text-sm text-(color:--text-muted)">No entries found.</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {entries.map((name) => {
              const isSelected = name === selectedEntry;
              return (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => onSelect(name)}
                    className={`w-full cursor-pointer rounded px-3 py-2 text-left text-sm transition-colors ${
                      isSelected
                        ? "bg-(--bg-light) text-(color:--primary)"
                        : "text-(color:--text) hover:bg-(--bg-light)"
                    }`}
                  >
                    {name}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}