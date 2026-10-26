import { Layout } from "flexlayout-react";
import PreviewPanel from "./previewPanel";
import SourcePanel from "./sourcePanel";

export default function StoryIndexWorkspace() {
    return (
        <main>
            {/* refer to side panel source code */}
            <Layout ref={layoutRef} model={model} factory={factory} />
            <Layout ref={layoutRef} model={model} factory={factory} />
        </main>
    )
}