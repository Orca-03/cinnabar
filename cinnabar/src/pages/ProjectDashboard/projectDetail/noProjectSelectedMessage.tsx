/**
 * Component (Dashboard, detail side). Shown when no project is selected.
 *
 * @remarks
 * ### Description
 * Small placeholder message prompting the user to select a project.
 *
 * ### Relationships
 * - Used by: `ProjectDashboard`
 */
export default function NoProjectSelectedMessage() {
  return (
    <div className="flex-1 flex items-center justify-center text-(color:--text-muted)">
      Select a project, or click + to create one.
    </div>
  );
}
