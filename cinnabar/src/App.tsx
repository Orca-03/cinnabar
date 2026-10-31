import { useState } from "react";
import StoryIndexWorkspace from "./pages/StoryIndexWorkspace/storyIndexWorkspace";
import ProjectDashboard from "./pages/ProjectDashboard/projectDashboard";
import "./App.css";

const TABS = ["Projects", "Import", "Browse", "Write"] as const;
type Tab = (typeof TABS)[number];

function NavTab({ label, active, onSelect }: { label: Tab; active: boolean; onSelect: () => void }) {
  const state = active
    ? "border-(color:--primary) text-(color:--primary)"
    : "border-transparent text-(color:--text-muted)";
  return (
    <button onClick={onSelect} className={`px-4 py-3 border-b-2 cursor-pointer ${state}`}>
      {label}
    </button>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState<Tab>("Projects");

  return (
    <div className="flex flex-col h-screen bg-(--bg) text-(color:--text)">
      <header className="bg-(--bg-dark) px-4 py-2 text-sm">Cinnabar</header>
      <nav className="bg-(--bg-dark) flex border-t border-(color:--text-more-muted)">
        {TABS.map((tab) => (
          <NavTab key={tab} label={tab} active={tab === activeTab} onSelect={() => setActiveTab(tab)} />
        ))}
      </nav>
      <div className="relative flex-1 min-h-0">
        {activeTab === "Projects" ? (
          <ProjectDashboard onIndex={() => setActiveTab("Import")} />
        ) : activeTab === "Import" ? (
          <StoryIndexWorkspace />
        ) : (
          <p className="p-6 text-(color:--text-muted)">{activeTab} is not built yet.</p>
        )}
      </div>
    </div>
  );
}

export default App;