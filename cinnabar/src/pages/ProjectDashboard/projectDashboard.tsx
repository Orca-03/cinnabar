import { useState } from "react";
import type { ProjectData } from "./shared/projectMockData";
import { projects } from "./shared/projectMockData";
import ProjectListPanel from "./projectList/projectListPanel";
import ProjectBanner from "./projectDetail/projectBanner";
import DashboardTabs from "./projectDetail/dashboardTabs";
import PendingCard from "./projectDetail/pendingCard";


/**
 * Component (Dashboard, page root). The Projects page: a project list on the left and the selected project's overview on the right.
 *
 * @remarks
 * ### Description
 * - Left: `ProjectListPanel`.
 * - Right: `ProjectBanner`, `DashboardTabs`, `PendingCard` and `IndexButton`, stacked.
 * - Holds the selected project, because both sides need it.
 *
 * ### Props
 * - `onIndex`: function called when the Index button is clicked. The parent decides where it leads.
 *
 * ### Implementation Logic
 * - `selectedPath` state: the folder path of the selected project. It starts as the first project's path.
 * - The selected project is looked up from `selectedPath` on each render, so there is one source of truth.
 * - `ProjectBanner` receives `key={selected.path}`, so its cover image resets when another project is selected.
 * - `onIndex` goes straight to `IndexButton`, because this page renders the button itself and no other component needs to forward it.
 *
 * ### Relationships
 * - Used by: `App` (when the Projects tab is active)
 * - Uses: `ProjectListPanel`, `ProjectBanner`, `DashboardTabs`, `PendingCard`, `IndexButton`, `projects`
 *
 * ### Current limitations
 * - Data comes from `projectMockData`.
 * - The selection and the cover image reset when the user leaves the Projects tab, because `App` unmounts the page.
 * - The selected project is not passed to the Import page yet.
 */
export default function ProjectDashboard({ onIndex }: { onIndex: () => void }) {
  const [selectedPath, setSelectedPath] = useState(projects[0].path);
  const selected = projects.find((p) => p.path === selectedPath) as ProjectData; // This is hardcoded must change or drop.

  return (
    <div className="absolute inset-0 flex">
      <ProjectListPanel
        projects={projects}
        selectedPath={selectedPath}
        onSelect={setSelectedPath}
      />
      <div className="flex-1 overflow-y-auto">
        <ProjectBanner key={selected.path} title={selected.name} />
        <DashboardTabs />
        <PendingCard lastModified={selected.lastModified} pending={selected.pending} />
        <div className="flex justify-center py-8">
        <button
          type="button"
          onClick={onIndex}
          className="text-4xl px-6 py-2 rounded cursor-pointer hover:bg-(--bg-light) hover:text-(color:--primary)"
        >
          Index
        </button>
      </div>
      </div>
    </div>
  );
}
