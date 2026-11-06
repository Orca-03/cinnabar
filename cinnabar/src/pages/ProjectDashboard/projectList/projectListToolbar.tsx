import IconButton from "../../../components/iconButton";
import { invoke } from '@tauri-apps/api/core';

/**
 * Component (Dashboard, list side). The row of tools above the project list: filter, search and add.
 *
 * @remarks
 * ### Props
 * None.
 *
 * ### Relationships
 * - Used by: `ProjectListPanel`
 * - Uses: `IconButton`
 *
 * ### Current limitations
 * - Filter, search and add all do nothing.
 */
export default function ProjectListToolbar() {
  return (
    <div className="flex items-center justify-between p-2">
      <div className="flex gap-1">
        <IconButton icon="reload" label="Reload projects" onClick={() => { invoke('find_projects'); }} />
        <IconButton icon="filter" label="Filter projects" />
        <IconButton icon="search" label="Search projects" />
      </div>
      <IconButton icon="plus" label="Add project"  onClick={() => { invoke('add_project'); }}/>
    </div>
  );
}
