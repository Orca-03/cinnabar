import { Layout, Model, type IJsonModel, type TabNode } from "flexlayout-react";
import "flexlayout-react/style/alpha_dark.css";
import { HighlightProvider } from "./shared/highlightContext";
import SourcePanel from "./sourcePanel/sourcePanel";
import OutputPanel from "./outputPanel/outputPanel";
import PreviewPanel from "./previewPanel/previewPanel";

const json: IJsonModel = {
  global: { tabEnableClose: false },
  borders: [
    {
      type: "border",
      location: "left",
      size: 320,
      selected: 0,
      children: [{ type: "tab", id: "import", name: "Import", component: "source" }],
    },
    {
      type: "border",
      location: "right",
      size: 320,
      selected: 0,
      children: [{ type: "tab", id: "preview", name: "Preview", component: "preview" }],
    },
  ],
  layout: {
    type: "row",
    children: [
      {
        type: "tabset",
        children: [{ type: "tab", id: "output", name: "Output", component: "output" }],
      },
    ],
  },
};

const model = Model.fromJson(json);

function factory(node: TabNode) {
  switch (node.getComponent()) {
    case "source":
      return <SourcePanel />;
    case "output":
      return <OutputPanel />;
    case "preview":
      return <PreviewPanel />;
    default:
      return undefined;
  }
}

/**
 * Component (Shared). Root of the Import page. Lays out the three panels with flexlayout-react.
 *
 * @remarks
 * ### Description
 * - Import panel (`SourcePanel`) in the left border.
 * - Output panel (`OutputPanel`) in the center tabset.
 * - Preview panel (`PreviewPanel`) in the right border.
 * - The flexlayout model is created once at module level, not on every render.
 *
 * ### Implementation Logic
 * - `factory()`: receives a flexlayout tab node and returns the panel component matching its component name (`source`, `output` or `preview`).
 * - Wraps the layout in `HighlightProvider` so all three panels can share the highlight state.
 *
 * ### Relationships
 * - Used by: `App` (when the Import tab is active)
 * - Uses: `SourcePanel`, `OutputPanel`, `PreviewPanel`, `HighlightProvider`
 */
export default function StoryIndexWorkspace() {
  return (
    <main className="absolute inset-0">
      <HighlightProvider>
        <Layout model={model} factory={factory} />
      </HighlightProvider>
    </main>
  );
}
