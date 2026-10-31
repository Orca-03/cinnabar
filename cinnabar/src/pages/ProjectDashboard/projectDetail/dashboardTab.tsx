const TAB_STATE_CLASS = {
  active: "border-b-2 border-(color:--text) text-(color:--text)",
  enabled: "text-(color:--text-muted) hover:text-(color:--primary)",
  disabled: "text-(color:--text-more-muted) cursor-not-allowed",
} as const;

/**
 * Component (Dashboard, detail side). One tab in the dashboard tab bar.
 *
 * @remarks
 * ### Props
 * - `label`: the tab text.
 * - `active`: whether this is the selected tab.
 * - `disabled`: whether the tab is greyed out and cannot be clicked.
 *
 * ### Implementation Logic
 * - `TAB_STATE_CLASS` maps the three states (active, enabled, disabled) to styles, so there are no nested conditions.
 * - Disabled uses the native `disabled` attribute, so it cannot be focused or clicked.
 *
 * ### Relationships
 * - Used by: `DashboardTabs`
 */
export default function DashboardTab({
  label,
  active,
  disabled,
}: {
  label: string;
  active: boolean;
  disabled: boolean;
}) {
  const state = disabled ? "disabled" : active ? "active" : "enabled";
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      disabled={disabled}
      className={`flex-1 py-2 ${TAB_STATE_CLASS[state]}`}
    >
      {label}
    </button>
  );
}
