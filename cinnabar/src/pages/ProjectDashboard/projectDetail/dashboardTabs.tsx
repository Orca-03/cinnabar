import DashboardTab from "./dashboardTab";

const TABS = [
  { label: "Project Overview", disabled: false },
  { label: "Import Overview", disabled: true },
  { label: "Entries", disabled: true },
] as const;

const ACTIVE_TAB = "Project Overview";

/**
 * Component (Dashboard, detail side). The tab bar under the banner.
 *
 * @remarks
 * ### Description
 * Shows Project Overview (selected), Import Overview and Entries. The last two are greyed out and disabled.
 *
 * ### Props
 * None.
 *
 * ### Implementation Logic
 * - `TABS` lists the labels and which ones are disabled. `ACTIVE_TAB` names the selected one.
 * - There is no state yet, because only one tab can be selected.
 *
 * ### Relationships
 * - Used by: `ProjectDashboard`
 * - Uses: `DashboardTab`
 *
 * ### Current limitations
 * - Import Overview and Entries have no content. They are placeholders.
 */
export default function DashboardTabs() {
  return (
    <nav role="tablist" className="flex">
      {TABS.map((tab) => (
        <DashboardTab
          key={tab.label}
          label={tab.label}
          active={tab.label === ACTIVE_TAB}
          disabled={tab.disabled}
        />
      ))}
    </nav>
  );
}
