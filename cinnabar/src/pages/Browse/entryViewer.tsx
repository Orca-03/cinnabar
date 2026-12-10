type EntryViewerProps = {
  selectedEntry: string | null;
  content: string | null;
  isLoading: boolean;
  error: string | null;
};

export default function EntryViewer({
  selectedEntry,
  content,
  isLoading,
  error,
}: EntryViewerProps) {
  return (
    <section className="flex-1 overflow-y-auto bg-(--bg) p-6 text-(color:--text)">
      <div className="mx-auto max-w-(--max-width)">
        {error ? (
          <p className="rounded-md bg-(--bg-dark) p-4 text-sm text-(color:--warning)">
            {error}
          </p>
        ) : !selectedEntry ? (
          <p className="text-sm text-(color:--text-muted)">
            Select an entry from the list to view its Markdown contents.
          </p>
        ) : isLoading ? (
          <p className="text-sm text-(color:--text-muted)">Reading {selectedEntry}.md...</p>
        ) : (
          <article className="rounded-md bg-(--bg-light) p-5">
            <pre className="whitespace-pre-wrap break-words font-mono text-sm leading-relaxed text-(color:--text)">
              {content ?? ""}
            </pre>
          </article>
        )}
      </div>
    </section>
  );
}