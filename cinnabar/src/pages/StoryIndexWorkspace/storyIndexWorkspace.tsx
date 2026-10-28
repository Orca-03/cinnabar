import { Layout, Model, type IJsonModel, type TabNode } from "flexlayout-react";
import "flexlayout-react/style/alpha_dark.css";
import { HighlightProvider } from "./highlightContext";
import SourcePanel from "./sourcePanel";
import OutputPanel from "./outPanel";
import PreviewPanel from "./previewPanel";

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

export default function StoryIndexWorkspace() {
  return (
    <main className="absolute inset-0">
      <HighlightProvider>
        <Layout model={model} factory={factory} />
      </HighlightProvider>
    </main>
  );
}