The plan is below. These are the assumptions I made beyond your three answers:
- The list shows each project's **folder name**, not the name stored in the settings file.
- An **unreadable row can't be selected**. It shows an error line in the error color, and the kebab stays a stub.
- **Last Modified** is the folder's modified time, sent from Rust as milliseconds since 1970 and formatted in the frontend.
- A folder with no `.cinnabar/project-settings.json` is **not a project** and is skipped. Only a settings file that exists but can't be read produces an "unreadable" row.

I can't see your Rust command, so the plan tells the agent to review it against the contract and make only the edits needed.

---

# Plan: real project list

## Goal
Replace the mock project list with projects found on disk. The Rust list command runs when the Projects page opens, when the reload button is clicked, and after a project is created. Follow `Agents.md`: edit files directly, use atomic functions, pass only the parameters needed, and use no hardcoded colors.

## Decisions
- The Pending card stays but shows zeros. The Pending line in the list is removed.
- A folder with an unreadable settings file shows as an "unreadable" row.
- The list shows the folder name.

## Out of scope
- The Import, Browse and Write pages, extraction, and real pending counts.
- Rename and delete, the kebab menu, remembering the last project, and auto-reload on window focus or file changes.
- Any change to what `create_project` writes.

## The contract between Rust and the frontend

One item per project folder:

```
ProjectData = {
  path: string               absolute folder path; identifies the project
  name: string               the folder name
  lastModified: number|null  folder modified time, milliseconds since 1970
  readable: boolean          false if the settings file exists but cannot be read
}
```

Rust rules for the list command:
1. Look one level down in `~/Cinnabar`, using the same `projects_root` function as `create_project`, so paths match exactly. There is no deeper crawl.
2. If `~/Cinnabar` does not exist, return an empty list and no error.
3. Skip anything that is not a folder.
4. Skip a folder with no `.cinnabar/project-settings.json`. It is not a project.
5. If that file exists but is not valid JSON, or has no `schemaVersion`, return the entry with `readable: false`.
6. Sort by name, ignoring case.
7. The struct uses `#[serde(rename_all = "camelCase")]`, so the keys match the TypeScript type.

## Step 1: Review the Rust command
Read `src-tauri/src/commands/find_project.rs`, `commands/mod.rs` and `lib.rs`. Compare the command with the rules above and fix only the differences. If it already matches, change nothing. Confirm it is registered in `generate_handler!` and declared in `mod.rs`. Use its existing name below, written as `<listCommand>`. If you changed Rust, compile-check with `cargo check` in `src-tauri`, with a one-line explanation before running it.

## Step 2: Types, formatting and the command wrapper
Find the file holding `ProjectData`, `PendingGroup`, `PendingSummary` and the mock `projects` array (probably `projectMockData.ts`).
- Rename it to `projectTypes.ts` and update every import.
- Delete the mock `projects` array.
- Change `ProjectData` to the contract above.
- Add `emptyPending: PendingSummary` with count 0 and no names for New, Updated and Merged.

In `projectUtils.ts`:
- Change `formatLastModified` to take `timestamp: number | null`. It returns the local date as `YYYY/MM/DD`, or `"—"` for null. Build it from `new Date(timestamp)` with padded local month and day.
- `totalPending` has no caller after Step 5. Leave it in place.

In `projectCommands.ts`, add `listProjects(): Promise<ProjectData[]>`, which calls `invoke("<listCommand>")`.

```ts
/** Placeholder pending summary: all zeros, until extraction produces real counts. */
```
Above `emptyPending`. Replace the comment above `ProjectData` with:
```ts
/**
 * Data (Projects). One project folder found on disk.
 *
 * @remarks
 * `path` is the absolute folder path and identifies the project. `name` is the folder name. `lastModified` is the folder's modified time in milliseconds since 1970, or null if the system could not give it. `readable` is false when the folder has a settings file that could not be read.
 *
 * This type is the contract with the Rust list command. Changing it means changing the command's result (and the other way round).
 */
```
Replace the `formatLastModified` comment with:
```ts
/**
 * Utility. Formats a modified time for display.
 *
 * ### Relationships
 * - Used by: `ProjectListItem`, `PendingCard`
 *
 * @param timestamp - Milliseconds since 1970, or null if unknown.
 * @returns The local date as `YYYY/MM/DD`, for example `"2026/11/05"`, or `"—"` when the time is unknown.
 */
```
Above `listProjects`:
```ts
/**
 * Utility (Projects). Asks the backend for the projects found in the Cinnabar folder.
 *
 * @remarks
 * Calls the Rust list command, which looks one level down in the Cinnabar folder in the home directory. A folder counts as a project when it has `.cinnabar/project-settings.json`. If that file cannot be read, the project is still listed with `readable` set to false.
 *
 * ### Relationships
 * - Used by: `useProjects`
 *
 * @returns The projects, sorted by name.
 */
```
`PendingCard`: change its `lastModified` prop type to `number | null`.

## Step 3: `useProjects.ts` (new, next to `projectDashboard.tsx`)
Returns `{ projects, loading, loaded, refresh }`.

```
useProjects():
    projects = state []
    loading = state false
    loaded = state false
    latestRequest = ref 0
    refresh():                       # wrapped in useCallback with no dependencies
        id = latestRequest + 1; latestRequest = id
        loading = true
        try:
            list = await listProjects()
            if id == latestRequest: projects = list; loaded = true
        catch error: console.error(error)      # previous list and loaded stay as they were
        finally: if id == latestRequest: loading = false
    on first render: refresh()
    return { projects, loading, loaded, refresh }
```
The request counter makes sure a slow older load cannot overwrite a newer one, for example a reload that finishes after the refresh following a create.

```ts
/**
 * Hook (Projects). Loads the projects found on disk and lets the page reload them.
 *
 * @remarks
 * ### Implementation Logic
 * - `projects` state: the latest list from the backend, empty until the first load finishes.
 * - `loading` state: true while a load is running.
 * - `loaded` state: true once a load has finished successfully, so callers can tell "still loading" from "no projects".
 * - `latestRequest` ref: numbers each load. A result is applied only if it belongs to the most recent load, so a slow older load cannot overwrite a newer one.
 * - `refresh()`: asks `listProjects()` for the list. Errors are logged to the console and the previous list is kept.
 * - An effect calls `refresh()` once when the page opens.
 *
 * ### Relationships
 * - Used by: `ProjectDashboard`
 * - Uses: `listProjects`
 *
 * ### Current limitations
 * - Errors are only logged to the console.
 * - There is no automatic reload when the window regains focus or when folders change on disk.
 *
 * @returns `projects` (the list), `loading` (whether a load is running), `loaded` (whether a load has finished), and `refresh` (loads the list again).
 */
```

## Step 4: `IconButton`, toolbar and panel
- `components/iconButton.tsx`: add an optional `disabled` prop, which sets the `disabled` attribute. A disabled button shows reduced opacity, `cursor-not-allowed` and no hover color. Add the line `- disabled: whether the button is greyed out and cannot be clicked.` to the Props in its comment.
- `projectListToolbar.tsx`: props `onAdd`, `onReload` and `busy: boolean`. Wire the reload button (already present) to `onReload`, the plus button to `onAdd`, and pass `disabled={busy}` to both.
- `projectListPanel.tsx`: pass `onAdd`, `onReload` and `busy` through to the toolbar.
- Update the Props lists in both comments, and remove the "add and reload do nothing" limitation lines.

## Step 5: `ProjectListItem`
Props are unchanged, but `project` now has the new `ProjectData` shape.
- Remove the Pending line, and drop `totalPending` and `ProjectMeta` from this file if they are used here.
- Show the name and `Last Modified {formatLastModified(project.lastModified)}`.
- If `!project.readable`: keep the name, replace the Last Modified line with `Could not read project settings` in `text-(color:--error-color)`, set `disabled` on the select button, and remove the hover background.

```ts
/**
 * Component (Projects, list side). One project row.
 *
 * @remarks
 * ### Description
 * Shows the project name and its last modified date. Clicking the text selects the project. The kebab (⋮) button sits beside it. A project whose settings could not be read shows an error line and cannot be selected.
 *
 * ### Props
 * - `project`: the project data (`ProjectData`).
 * - `selected`: whether this row is the selected project.
 * - `onSelect`: function called when the row is clicked.
 *
 * ### Implementation Logic
 * - The select button and the kebab button are siblings, because a button cannot contain another button.
 * - `formatLastModified()` formats the date.
 * - When `readable` is false, the select button is disabled and the hover background is removed.
 * - The selected row has a lighter background and a primary-colored left border, so it stays distinct from a hovered row.
 *
 * ### Relationships
 * - Used by: `ProjectListPanel`
 * - Uses: `IconButton`, `formatLastModified`
 *
 * ### Current limitations
 * - The kebab button does nothing.
 * - The Pending count is not shown, because nothing produces it yet.
 */
```

## Step 6: `ProjectDashboard`
- Replace the mock list with `const { projects, loading, loaded, refresh } = useProjects()`.
- Add `creating` state (boolean).
- `busy = loading || creating`.
- `selected = projects.find(p => p.path === activeProjectPath && p.readable)`.
- `handleAddProject()`:
```
    creating = true
    try:
        path = await createProject()
        await refresh()
        selectProject(path)
    catch error: console.error(error)
    finally: creating = false
```
- Stale selection check, as an effect on `[loaded, projects, activeProjectPath]`: if `loaded` and `activeProjectPath` is not null and no readable project has that path, call `clearProject()`. It must wait for `loaded`. Otherwise the selection would be cleared on every visit, before the first list arrives.
- Pass `projects`, `selectedPath={activeProjectPath}`, `onSelect={selectProject}`, `onAdd={handleAddProject}`, `onReload={refresh}` and `busy` to `ProjectListPanel`.
- On the detail side use `selected.name`, and `lastModified={selected.lastModified}` with `pending={emptyPending}` on `PendingCard`. Keep `key={selected.path}` on `ProjectBanner`.
- Check that `createProject` returns the same path format as the list command. If they differ, fix it in Rust, not in the frontend.
- `NoProjectSelectedMessage` text becomes: "Select a project, or click + to create one."

Replace the `ProjectDashboard` comment with:
```ts
/**
 * Component (Projects, page root). The Projects page: a project list on the left and the selected project's overview on the right.
 *
 * @remarks
 * ### Description
 * - Left: `ProjectListPanel`, listing the projects found on disk.
 * - Right: `ProjectBanner`, `ProjectSectionBar`, `PendingCard` and the Index button for the selected project, or a message when none is selected.
 *
 * ### Props
 * - `onIndex`: function called when the Index button is clicked. The parent decides where it leads.
 *
 * ### Implementation Logic
 * - `useProjects()` supplies the list, its loading state and `refresh()`.
 * - The selected project comes from the active project context. Only a readable project can be selected.
 * - `creating` state: true while a project is being created.
 * - `handleAddProject()`: creates a project, reloads the list, then selects the new project.
 * - An effect clears the selection when the list has loaded and the active project is not in it anymore.
 * - `ProjectBanner` receives `key={selected.path}`, so its cover image resets when another project is selected.
 * - `onIndex` goes straight to the Index button, because this page renders it itself.
 *
 * ### Relationships
 * - Used by: `App` (when the Projects tab is active)
 * - Uses: `ProjectListPanel`, `ProjectBanner`, `ProjectSectionBar`, `PendingCard`, `useProjects`, `useActiveProject`, `createProject`
 *
 * ### Current limitations
 * - The Pending card shows zeros, because nothing produces pending counts yet.
 * - The cover image is not saved and resets when the page unmounts.
 * - Errors are only logged to the console.
 */
```
Adjust that comment if a component name in it differs from your real names.

## Step 7: Guides and TypeDoc
- Add `src/pages/ProjectDashboard/useProjects.ts` and the renamed types file to the `typedoc.json` entry points. Check that `activeProjectContext.tsx` and `projectPath.ts` are there too.
- Create `guides/project-list-flow.md`:

````markdown
# Project List Flow

The project list comes from folders on disk. Reload, add and opening the page all go through one function.

```mermaid
sequenceDiagram
    participant UI as Toolbar buttons
    participant PD as ProjectDashboard
    participant UP as useProjects
    participant RS as Rust list command

    UI->>PD: onReload() or onAdd()
    PD->>UP: refresh() (after create_project for onAdd)
    UP->>RS: list the Cinnabar folder
    RS-->>UP: projects (path, name, lastModified, readable)
    UP-->>PD: projects and loaded
    PD->>PD: clears the selection if the active project is gone
```

## Notes
- A folder is a project only if `.cinnabar/project-settings.json` exists. If the file exists but cannot be read, the row is shown as unreadable and cannot be selected.
- The list is not stored anywhere. Every visit to the page loads it again.
````
- Add the guide to `guides/index.md`.

## Step 8: Verify
1. Run the build script from `package.json`, with a one-line explanation first. It must pass with no type errors.
2. Run `npm run docs`. Every new entry point has one `.md`.
3. Search the changed files for hex, hsl or rgb values. The only color is `--error-color`.
4. Confirm nothing imports the deleted mock `projects` array.

## User test (in `tauri dev`)
1. With no `~\Cinnabar` folder, the list is empty and the detail says "Select a project, or click + to create one."
2. Click +. A project appears in the list and is selected, and the Pending card shows zeros.
3. Create another project and check that both are listed and sorted by name.
4. Click reload after deleting a project folder in Explorer. The row disappears, and if it was selected, the selection clears and Import is disabled.
5. Break a project's `project-settings.json` (for example delete its contents) and click reload. The row shows the unreadable message and can't be selected.
6. Select a project, switch to Import and back. The selection is still there.
7. Click + twice quickly. Only one project is created.

---
