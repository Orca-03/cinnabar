import IconButton from "../../../components/iconButton";

/**
 * Component (Dashboard, list side). The row of tools above the project list: filter, search and add.
 *
 * @remarks
 * ### Props
 * - `onAdd`: called when the add button is clicked.
 * - `onReload`: called when the reload button is clicked.
 * - `isBusy`: whether the buttons are disabled.
 *
 * ### Relationships
 * - Used by: `ProjectListPanel`
 * - Uses: `IconButton`
 *
 * ### Current limitations
 * - Filter and search do nothing.
 */
export default function ProjectListToolbar({
  onAdd,
  onReload,
  isBusy,
}: {
  onAdd: () => void;
  onReload: () => void;
  isBusy: boolean;
}) {
  return (
    <div className="flex items-center justify-between p-2">
      <div className="flex gap-1">
        <IconButton icon="reload" label="Reload projects" onClick={onReload} disabled={isBusy} />
        <IconButton icon="filter" label="Filter projects" />
        <IconButton icon="search" label="Search projects" />
      </div>
      <IconButton icon="plus" label="Add project" onClick={onAdd} disabled={isBusy} />
    </div>
  );
}
