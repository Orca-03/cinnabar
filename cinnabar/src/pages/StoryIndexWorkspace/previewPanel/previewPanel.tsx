import { previewEntry } from "../shared/mockData.old";

/**
 * Component (Preview side). The Preview panel showing one encyclopedia entry: name, summary and mentions.
 *
 * @remarks
 * ### Description
 * Displays the entry in a dark card with a "Summary" section and a "Mentions" list of chapter links. The panel scrolls when its content exceeds the view.
 *
 * ### Props
 * None.
 *
 * ### Relationships
 * - Used by: `StoryIndexWorkspace`
 * - Uses: `previewEntry`
 *
 * ### Current limitations
 * - Shows a static entry and is not connected to the selection in the Output panel.
 * - The mention links do nothing.
 * - Scroll container only, no infinite scroll yet.
 */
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