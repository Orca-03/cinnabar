import { useState } from "react";
import { useActiveProject } from "@/context/activeProjectContext";
import StoryIndexWorkspace from "@/pages/StoryIndexWorkspace/storyIndexWorkspace";
import ProjectDashboard from "@/pages/ProjectDashboard/projectDashboard";
import BrowsePage from "./pages/Browse/browsePage";
import "./App.css";
import { StatusMessageProvider } from "@/context/statusMessageContext";
import GlobalStatusBar from "@/components/globalStatusBar";

const TABS = ["Projects", "Import", "Browse", "Write"] as const;
type Tab = (typeof TABS)[number];

function isTabDisabled(tab: Tab, hasProject: boolean): boolean {
  if (tab === "Projects") return false;
  return !hasProject;
}

function NavTab({ label, active, disabled, onSelect }: { label: Tab; active: boolean; disabled: boolean; onSelect: () => void }) {
  const state = active
    ? "border-(color:--primary) text-(color:--primary)"
    : disabled
      ? "border-transparent text-(color:--text-more-muted)"
      : "border-transparent text-(color:--text-muted)";
  return (
    <button
      onClick={disabled ? undefined : onSelect}
      disabled={disabled}
      className={`px-4 py-3 border-b-2 ${disabled ? "cursor-not-allowed" : "cursor-pointer"} ${state}`}
    >
      {label}
    </button>
  );
}

function App() {
  const { activeProjectPath } = useActiveProject();
  const [activeTab, setActiveTab] = useState<Tab>("Projects");
  const hasProject = activeProjectPath !== null;
  const currentTab = isTabDisabled(activeTab, hasProject) ? "Projects" : activeTab;

  return (
    <StatusMessageProvider>
    <div className="flex flex-col h-screen bg-(--bg) text-(color:--text)">
      <nav className="bg-(--bg-dark) flex border-t border-(color:--text-more-muted)">
        {TABS.map((tab) => (
          <NavTab
          key={tab}
          label={tab}
          active={tab === currentTab}
          disabled={isTabDisabled(tab, hasProject)}
          onSelect={() => setActiveTab(tab)}
          />
        ))}
      </nav>
      {/* instead of a header bar the project name would be in the title bar */}
      {/* <header className="bg-(--bg-dark) px-4 py-2 text-sm">Cinnabar</header>   */}
      <div className="relative flex-1 min-h-0">
        {currentTab === "Projects" ? (
          <ProjectDashboard onIndex={() => setActiveTab("Import")} />
        ) : currentTab === "Import" ? (
          <StoryIndexWorkspace />
        ) : currentTab === "Browse" ? (
          <BrowsePage />
        ) : (
          <p className="p-6 text-(color:--text-muted)">{currentTab} is not built yet.</p>
        )}
      </div>

        <GlobalStatusBar />
      
      {/* <header className="bg-(--bg-dark) px-4 py-2 text-sm">Tips bar</header>  */}
    </div>
    </StatusMessageProvider>
  );
}

export default App;