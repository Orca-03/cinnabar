import { previewEntry } from "./mockData";

export default function PreviewPanel() {
  return (
    <div className="h-full overflow-y-auto bg-(--bg) p-4 text-(color:--text)">
      <h2 className="mb-4 text-center text-2xl">Preview</h2>
      <article className="rounded-md bg-(--bg-dark) p-5">
        <h3 className="mb-4 text-xl">{previewEntry.name}</h3>
        <h4 className="mb-1 text-(color:--text-muted)">Summary</h4>
        <p className="mb-6">{previewEntry.summary}</p>
        <h4 className="mb-1 text-(color:--text-muted)">Mentions</h4>
        <ul>
          {previewEntry.mentions.map((mention) => (
            <li key={mention}>
              <button className="cursor-pointer text-(color:--primary) underline">{mention}</button>
            </li>
          ))}
        </ul>
      </article>
    </div>
  );
}