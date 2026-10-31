---

# Plan: Project Dashboard (UI skeleton)

## Goal
Build the Projects page from the prototype: a project list on the left, and on the right a cover banner, tabs, a Pending summary card and an Index button. Skeleton only. Follow `Agents.md`: edit files directly, make small single-purpose functions, pass only the parameters needed, and use no hardcoded colors.

## Out of scope
- No real folders, file reading or persistence. All data is placeholder.
- No project ids. A project is identified by its folder `path`.
- Filter, search, add (+) and the kebab (⋮) menu do nothing yet.
- Disabled tabs (Import Overview, Entries) get no content.
- Do not edit `tauri.conf.json` or anything outside `src/` (except `typedoc.json`, `package.json` and `Directory.md`).
- Do not touch `dropBox.tsx`. Its drop handling will change when the Tauri drop strategy is decided.
- Do not use flexlayout on this page.

## Step 0: Read first
Read `Agents.md`, `App.css`, `App.tsx` and the files in `src/components/`. The Import page may have been reorganized into folders, so keep the existing import path of `StoryIndexWorkspace` and adapt the paths below to the real layout.

## Styling rules (all files)
- Use the Tailwind syntax already in the project, such as `bg-(--bg)`, `text-(color:--text)` and `border-(color:--text-more-muted)`.
- No hex, hsl or rgb values anywhere. Add no new App.css variables.
- Palette: side panel `--bg-dark`, selected or hovered rows and the Pending card `--bg-light`, muted text `--text-muted`, disabled text `--text-more-muted`, accents `--primary`.

## Target hierarchy

```
src/components/
├── icon.tsx
├── iconButton.tsx
├── useDropZone.ts
└── fileUtils.ts
src/pages/ProjectDashboard/
├── projectDashboard.tsx
├── shared/
│   ├── projectMockData.ts
│   └── projectUtils.ts
├── list/
│   ├── projectListPanel.tsx
│   ├── projectListToolbar.tsx
│   ├── projectListItem.tsx
│   └── projectMeta.tsx
└── detail/
    ├── projectBanner.tsx
    ├── dashboardTabs.tsx
    ├── dashboardTab.tsx
    ├── pendingCard.tsx
    ├── pendingRow.tsx
    └── indexButton.tsx
```

## Step 1: Shared components (`src/components/`)

### `icon.tsx`
Props: `name: IconName` where `IconName = "filter" | "search" | "plus" | "kebab"`. Render a 20×20 inline SVG (`viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `aria-hidden`). Keep the drawings in an `ICON_PATHS` constant keyed by name. Simple placeholder drawings are fine: a funnel, a magnifier, a plus, and three dots.

Comment above `export type IconName`:
```ts
/** Data. The icon names `Icon` can draw. */
```
Comment above `export default function Icon`:
```ts
/**
 * Component (Shared). Inline SVG icon chosen by name.
 *
 * @remarks
 * ### Description
 * Draws one of a small fixed set of icons: `filter`, `search`, `plus` or `kebab`. It uses `currentColor`, so an icon follows the text color of its parent.
 *
 * ### Props
 * - `name`: which icon to draw (`IconName`).
 *
 * ### Implementation Logic
 * - `ICON_PATHS` maps each name to its SVG markup, so adding an icon means adding one entry.
 *
 * ### Relationships
 * - Used by: `IconButton`
 *
 * ### Current limitations
 * - Placeholder drawings, to be replaced with the final icon set.
 */
```

### `iconButton.tsx`
Props: `icon: IconName`, `label: string`, `onClick?: () => void`. Render a `<button type="button">` with `aria-label={label}` containing `<Icon name={icon} />`. Style: padding, rounded, `cursor-pointer`, muted text color, and on hover the `--primary` text color with a `--bg-light` background.

```ts
/**
 * Component (Shared). A button that shows only an icon.
 *
 * @remarks
 * ### Description
 * Wraps `Icon` in a button with a hover state. The label is not visible, but it is announced to screen readers.
 *
 * ### Props
 * - `icon`: which icon to draw (`IconName`).
 * - `label`: accessible name of the button.
 * - `onClick`: optional function called on click.
 *
 * ### Relationships
 * - Used by: `ProjectListToolbar`, `ProjectListItem`
 * - Uses: `Icon`
 *
 * ### Current limitations
 * - Without `onClick` the button does nothing. Current callers rely on this as a stub.
 */
```

### `useDropZone.ts`
Signature: `useDropZone(onFiles: (files: File[]) => void)`. Returns `{ isDragging, dropProps }`, where `dropProps = { onDragOver, onDragLeave, onDrop }` is meant to be spread onto an element.
- `onDragOver`: `preventDefault()`, then `isDragging` becomes true.
- `onDragLeave`: ignore the event if `e.relatedTarget` is a node inside `e.currentTarget`, because otherwise moving over child elements makes the highlight flicker. Otherwise `isDragging` becomes false.
- `onDrop`: `preventDefault()`, `isDragging` becomes false, call `onFiles(Array.from(e.dataTransfer.files))`.

```ts
/**
 * Hook (Shared). Makes an element accept dropped files and reports when a drag is over it.
 *
 * @remarks
 * ### Implementation Logic
 * - `isDragging` state: true while a drag is over the element.
 * - `handleDragOver()`: prevents the default browser behavior so a drop is allowed, then sets `isDragging` to true.
 * - `handleDragLeave()`: sets `isDragging` to false, except when the pointer only moved onto a child of the element (this avoids flicker).
 * - `handleDrop()`: prevents the default behavior, sets `isDragging` to false and passes the dropped files to `onFiles`.
 *
 * ### Relationships
 * - Used by: `ProjectBanner`
 *
 * ### Current limitations
 * - Uses the browser's drag events and gives `File` objects, not file paths.
 * - Inside the Tauri window these events do not fire by default, because Tauri handles file drops natively. The hook's return shape is meant to stay the same if its internals switch to Tauri's drag-drop event.
 *
 * @param onFiles - Called with the files dropped on the element.
 * @returns `isDragging` (whether a drag is over the element) and `dropProps` (the handlers to spread onto the element).
 */
```

### `fileUtils.ts`
Export `pickImageFile(files: File[]): File | null`. Return the first file whose `type` starts with `"image/"`, otherwise `null`.

```ts
/**
 * Utility (Shared). Picks the first image from a list of files.
 *
 * @remarks
 * ### Relationships
 * - Used by: `ProjectBanner`
 *
 * @param files - The files to search.
 * @returns The first file with an image type, or `null` if there is none.
 */
```

## Step 2: Data and utilities (`ProjectDashboard/shared/`)

### `projectMockData.ts`
Import the `EntityStatus` type (type-only) from the Import page's data file, so the status labels stay identical. If that import path is awkward, define the same union locally and report it. Export:

```
PendingGroup   = { count: number; names: string[] }
PendingSummary = Record<EntityStatus, PendingGroup>
ProjectData    = { path: string; name: string; lastModified: string; pending: PendingSummary }
projects: ProjectData[]
```
No `id` field. `lastModified` is a `YYYY-MM-DD` string.

Mock content, four projects:
1. `Harry Potter`, `2020-01-01`, New 3 (`Harry Potter`, `Dumbledore`, `Voldemort`), Updated 3 and Merged 3 (three placeholder names each).
2. `Book Title`, `2020-12-12`, all counts 0 with empty names.
3. `Book Title`, `2020-12-12`, New 2, Updated 1, Merged 1 (total 4). Give New 5 names so the "…" truncation can be seen.
4. `Book Title`, `2020-12-12`, total 4 in any split.

Give each a unique placeholder `path`, for example `C:/Cinnabar/Projects/BookTitle1`.

File comment at the very top:
```ts
/**
 * Data (Dashboard). Placeholder projects and the types that describe them.
 *
 * @remarks
 * A project is a folder, and its identity is its `path`. There is no project id. The paths here are placeholders.
 *
 * These types are the contract the Python engine output must match once the frontend is connected to real data. Changing a type here means changing the engine output (and the other way round).
 *
 * All values in this file are placeholders to be replaced later.
 *
 * @packageDocumentation
 */
```
One-line comments above each export:
- `PendingGroup`: `/** Pending entries of one status. `count` is the full count, and `names` is a short sample that may be shorter than the count. */`
- `PendingSummary`: `/** Pending entries of a project, one group per status (`"New"`, `"Updated"` and `"Merged"`). */`
- `ProjectData`: `/** One project (a folder). `lastModified` is a `YYYY-MM-DD` date. */`
- `projects`: `/** Placeholder projects for the project list. */`

### `projectUtils.ts`
Three exported functions. Do not use `new Date()` on date-only strings, because it parses them as UTC and the displayed day can shift.
- `totalPending(pending: PendingSummary): number`: the sum of the three counts.
- `formatLastModified(isoDate: string): string`: take the first 10 characters and replace `-` with `/`.
- `formatNamePreview(names: string[]): string`: the first `PREVIEW_NAME_LIMIT` (constant, 3) names joined with `", "`. If there are more, append `", …"`.

File comment at the top:
```ts
/**
 * Utility (Dashboard). Helpers that turn project data into display values.
 *
 * @packageDocumentation
 */
```
```ts
/**
 * Utility. Adds up the pending counts of all statuses.
 *
 * ### Relationships
 * - Used by: `ProjectListItem`
 *
 * @param pending - The pending summary of a project.
 * @returns The total number of pending entries.
 */
```
```ts
/**
 * Utility. Formats a date for display.
 *
 * @remarks
 * Works on the text and does not create a `Date`, so the day cannot shift with the time zone. This assumes the backend sends a local `YYYY-MM-DD` date.
 *
 * ### Relationships
 * - Used by: `ProjectMeta`, `PendingCard`
 *
 * @param isoDate - A date in `YYYY-MM-DD` form.
 * @returns The date in `YYYY/MM/DD` form, for example `"2020/12/12"`.
 */
```
```ts
/**
 * Utility. Builds a one-line preview of entry names.
 *
 * @remarks
 * Shows the first 3 names. When there are more, the line ends with an ellipsis.
 *
 * ### Relationships
 * - Used by: `PendingRow`
 *
 * @param names - The names to preview.
 * @returns The names joined with commas, for example `"Harry Potter, Dumbledore, Voldemort"`.
 */
```

## Step 3: List side (`ProjectDashboard/list/`)

### `projectMeta.tsx`
Props: `lastModified: string`, `pendingTotal: number`. Render `Last Modified {formatLastModified(lastModified)}`, then `Pending: {pendingTotal}` only when `pendingTotal > 0`. Small muted text.
```ts
/**
 * Component (Dashboard, list side). The two small lines under a project name: last modified and pending.
 *
 * @remarks
 * ### Props
 * - `lastModified`: the date the project was last modified (`YYYY-MM-DD`).
 * - `pendingTotal`: the number of pending entries.
 *
 * ### Implementation Logic
 * - The date is formatted with `formatLastModified()`.
 * - The Pending line is left out when `pendingTotal` is 0.
 *
 * ### Relationships
 * - Used by: `ProjectListItem`
 * - Uses: `formatLastModified`
 */
```

### `projectListItem.tsx`
Props: `project: ProjectData`, `selected: boolean`, `onSelect: () => void`. Layout: a row `div` containing (a) a `<button>` with `flex-1`, left-aligned, whose padding gives the hit area, holding the project name and `<ProjectMeta>`, and (b) a sibling `<IconButton icon="kebab" label="Project options" />`. Do not nest buttons. The row has a hover background `--bg-light`. When `selected`, use the `--bg-light` background and a left border in `--primary`, and set `aria-current` on the main button.
```ts
/**
 * Component (Dashboard, list side). One selectable project row.
 *
 * @remarks
 * ### Description
 * Shows the project name with its last modified date and pending count. Clicking the text selects the project. The kebab (⋮) button sits beside it.
 *
 * ### Props
 * - `project`: the project data (`ProjectData`).
 * - `selected`: whether this row is the selected project.
 * - `onSelect`: function called when the row is clicked.
 *
 * ### Implementation Logic
 * - The select button and the kebab button are siblings, because a button cannot contain another button.
 * - `totalPending()` computes the pending number shown in `ProjectMeta`.
 * - The selected row has a lighter background and a primary-colored left border, so it stays distinct from a hovered row.
 *
 * ### Relationships
 * - Used by: `ProjectListPanel`
 * - Uses: `ProjectMeta`, `IconButton`, `totalPending`
 *
 * ### Current limitations
 * - The kebab button does nothing.
 */
```

### `projectListToolbar.tsx`
No props. Row with `IconButton` filter and search on the left, and plus on the right (`justify-between`). No handlers.
```ts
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
```

### `projectListPanel.tsx`
Props: `projects: ProjectData[]`, `selectedPath: string`, `onSelect: (path: string) => void`. An `<aside>` with fixed width (`w-72 shrink-0`), `--bg-dark` background, flex column: toolbar on top, then a `ul` with `flex-1 overflow-y-auto`. Each item is an `li` with `key={project.path}` and `onSelect={() => onSelect(project.path)}`.
```ts
/**
 * Component (Dashboard, list side). The side panel with the project list.
 *
 * @remarks
 * ### Description
 * A toolbar on top and a scrollable list of projects below it.
 *
 * ### Props
 * - `projects`: the projects to list (`ProjectData[]`).
 * - `selectedPath`: the path of the selected project.
 * - `onSelect`: function called with a project's path when it is clicked.
 *
 * ### Implementation Logic
 * - A row is marked selected when its path equals `selectedPath`.
 * - Each row's `onSelect` is bound to its own path, so rows do not need to know about paths.
 * - The list is the only scrolling area, so the toolbar stays in view.
 *
 * ### Relationships
 * - Used by: `ProjectDashboard`
 * - Uses: `ProjectListToolbar`, `ProjectListItem`
 *
 * ### Current limitations
 * - Scroll container only, no infinite scroll yet.
 * - No empty state when there are no projects.
 */
```

## Step 4: Detail side (`ProjectDashboard/detail/`)

### `projectBanner.tsx`
Props: `title: string`. State: `coverUrl: string | null`.
- `handleFiles(files: File[])`: `const image = pickImageFile(files)`. If one is found, `setCoverUrl(URL.createObjectURL(image))`.
- A `useEffect` whose cleanup calls `URL.revokeObjectURL` for the previous URL when `coverUrl` changes and on unmount.
- `const { isDragging, dropProps } = useDropZone(handleFiles)`, with `{...dropProps}` spread on the `<header>`.
- Visuals: height about `h-48`, `bg-(--bg-dark)` by default, and `background-image` with `bg-cover bg-center` when `coverUrl` is set. The title sits at the bottom left in large text, using the header font through `var(--font-header)`. When a cover is set, put the title on a `bg-(--bg-dark)/60` strip so it stays readable. By default it shows only the dark background and the title. While `isDragging`, show a dashed `--primary` outline and the hint "Drop an image to set the cover".
```ts
/**
 * Component (Dashboard, detail side). The banner at the top of the project: a dark header with the project title, and an optional cover image.
 *
 * @remarks
 * ### Description
 * - By default it is dark and shows only the title.
 * - Dropping an image on it sets the cover.
 *
 * ### Props
 * - `title`: the project name.
 *
 * ### Implementation Logic
 * - `coverUrl` state: an object URL for the dropped image, or null.
 * - `handleFiles()`: picks the first image with `pickImageFile()` and stores a URL for it.
 * - An effect revokes the previous URL when the cover changes and when the banner unmounts, so the browser does not keep old images in memory.
 * - `useDropZone()` supplies `isDragging` (used for the outline and the hint) and the drop handlers.
 *
 * ### Relationships
 * - Used by: `ProjectDashboard`
 * - Uses: `useDropZone`, `pickImageFile`
 *
 * ### Current limitations
 * - The cover is not saved. It is lost when the page unmounts or another project is selected (the parent gives the banner a new key per project).
 * - There is no click-to-choose alternative, so people who cannot drag cannot set a cover yet.
 * - Drop events depend on the Tauri drag-and-drop setting (see `useDropZone`).
 */
```

### `dashboardTab.tsx`
Props: `label: string`, `active: boolean`, `disabled: boolean`. A `<button type="button" role="tab" aria-selected={active} disabled={disabled}>`. Keep a `TAB_STATE_CLASS` map for three states: `active` (bottom border and text in `--text`), `enabled` (muted, hover `--primary`) and `disabled` (`--text-more-muted`, `cursor-not-allowed`, no hover).
```ts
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
```

### `dashboardTabs.tsx`
No props. Constants: `TABS = [{ label: "Project Overview", disabled: false }, { label: "Import Overview", disabled: true }, { label: "Entries", disabled: true }]` and `ACTIVE_TAB = "Project Overview"`. Render a `role="tablist"` nav with the three tabs spread evenly. No state.
```ts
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
```

### `pendingRow.tsx`
Props: `status: EntityStatus`, `group: PendingGroup`. A grid row with three columns: the status label, the count, and `formatNamePreview(group.names)` in muted text. Plain `--text` color for the label, as in the prototype.
```ts
/**
 * Component (Dashboard, detail side). One line of the Pending card: a status, its count and a preview of names.
 *
 * @remarks
 * ### Props
 * - `status`: `"New"`, `"Updated"` or `"Merged"`.
 * - `group`: the count and sample names for that status (`PendingGroup`).
 *
 * ### Implementation Logic
 * - The name preview comes from `formatNamePreview()`. A status with no names shows an empty preview.
 *
 * ### Relationships
 * - Used by: `PendingCard`
 * - Uses: `formatNamePreview`
 *
 * ### Current limitations
 * - Status labels are plain text, not colored like the Output panel tags.
 */
```

### `pendingCard.tsx`
Props: `lastModified: string`, `pending: PendingSummary`. Module constant `STATUS_ORDER: EntityStatus[] = ["New", "Updated", "Merged"]`. A bordered card (`rounded-xl border border-(color:--text-more-muted) bg-(--bg-light) p-6`): a centered muted line `Last Modified {formatLastModified(lastModified)}`, an `h2` "Pending", then one `PendingRow` per status.
```ts
/**
 * Component (Dashboard, detail side). Card summarizing what is waiting to be accepted into the project.
 *
 * @remarks
 * ### Description
 * Shows the last modified date, a "Pending" heading and one row each for New, Updated and Merged.
 *
 * ### Props
 * - `lastModified`: the date the project was last modified (`YYYY-MM-DD`).
 * - `pending`: the pending summary of the project (`PendingSummary`).
 *
 * ### Implementation Logic
 * - `STATUS_ORDER` fixes the order of the rows, so the order does not depend on how the data was built.
 *
 * ### Relationships
 * - Used by: `ProjectDashboard`
 * - Uses: `PendingRow`, `formatLastModified`
 *
 * ### Current limitations
 * - The rows are not clickable.
 */
```

### `indexButton.tsx`
Props: `onClick: () => void`. A large centered text button "Index" (about `text-4xl`), with a hover state using `--bg-light` and `--primary`.
```ts
/**
 * Component (Dashboard, detail side). The large "Index" button that leads on to indexing the project.
 *
 * @remarks
 * ### Props
 * - `onClick`: function called when the button is clicked. The button does not know where it leads.
 *
 * ### Relationships
 * - Used by: `ProjectDashboard`
 */
```

## Step 5: Page root and `App.tsx`

### `projectDashboard.tsx`
Props: `onIndex: () => void`. State: `selectedPath`, initialized to `projects[0].path`. Derive `selected = projects.find(p => p.path === selectedPath)`. Root: `<div className="absolute inset-0 flex">` (same pattern as `StoryIndexWorkspace`). Left: `<ProjectListPanel projects={projects} selectedPath={selectedPath} onSelect={setSelectedPath} />`. Right: a column with `flex-1 overflow-y-auto` holding, in order, `<ProjectBanner key={selected.path} title={selected.name} />`, `<DashboardTabs />`, `<PendingCard lastModified={selected.lastModified} pending={selected.pending} />` and `<IndexButton onClick={onIndex} />`. The page composes these directly, so `onIndex` moves one level only.

Comment above `export default function ProjectDashboard`:
```ts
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
```

### `App.tsx` (existing file, small change)
- Change the initial tab from `"Import"` to `"Projects"`.
- Render `<ProjectDashboard onIndex={() => setActiveTab("Import")} />` when the Projects tab is active.
- Keep the Import branch and the placeholder for Browse and Write as they are. Change nothing else.
- Do not add documentation for `App.tsx`.

## Step 6: Documentation

### `typedoc.json`
Append these entry points to the existing list (adjust paths if the earlier files moved):
```
src/components/icon.tsx
src/components/iconButton.tsx
src/components/useDropZone.ts
src/components/fileUtils.ts
src/pages/ProjectDashboard/projectDashboard.tsx
src/pages/ProjectDashboard/shared/projectMockData.ts
src/pages/ProjectDashboard/shared/projectUtils.ts
src/pages/ProjectDashboard/list/projectListPanel.tsx
src/pages/ProjectDashboard/list/projectListToolbar.tsx
src/pages/ProjectDashboard/list/projectListItem.tsx
src/pages/ProjectDashboard/list/projectMeta.tsx
src/pages/ProjectDashboard/detail/projectBanner.tsx
src/pages/ProjectDashboard/detail/dashboardTabs.tsx
src/pages/ProjectDashboard/detail/dashboardTab.tsx
src/pages/ProjectDashboard/detail/pendingCard.tsx
src/pages/ProjectDashboard/detail/pendingRow.tsx
src/pages/ProjectDashboard/detail/indexButton.tsx
```
That is 17 new entry points. The generated docs mirror `src/` under `src/documentation/api/`.

### Guides (hand-written, in `src/documentation/guides/`)
Append to `index.md` a "Project Dashboard" section with this tree and links to the 17 generated docs:
```
App
└── ProjectDashboard
    ├── ProjectListPanel
    │   ├── ProjectListToolbar → IconButton → Icon
    │   └── ProjectListItem → ProjectMeta, IconButton
    ├── ProjectBanner → useDropZone, pickImageFile
    ├── DashboardTabs → DashboardTab
    ├── PendingCard → PendingRow
    └── IndexButton
```
Create `dashboard-state.md`:
````markdown
# Dashboard State

The selected project lives in `ProjectDashboard`, the nearest common parent of the list and the detail side. "Index" leads out of the page through a function passed in from `App`.

```mermaid
sequenceDiagram
    participant LI as ProjectListItem
    participant PD as ProjectDashboard
    participant DS as ProjectBanner and PendingCard
    participant IB as IndexButton
    participant APP as App

    LI->>PD: onSelect(): selectedPath is set
    PD-->>DS: re-render with the selected project
    IB->>PD: onClick(): onIndex() is called
    PD->>APP: onIndex(): activeTab is set to "Import"
    APP-->>APP: renders StoryIndexWorkspace
```

## Notes
- `ProjectBanner` has `key={selected.path}`, so its cover image resets when another project is selected.
- Switching tabs unmounts the page, so the selection and the cover reset when the user comes back.
- There are no project ids. The folder `path` identifies a project.
````
Add `dashboard-state.md` to the Guides list in `index.md`. Add the new folders to the tree in `Directory.md`.

## Step 7: Verify
1. Run the build script from `package.json` (one-line explanation before running, per `Agents.md`). It must pass with no type errors.
2. Run `npm run docs`. Each of the 17 new entry points should have exactly one `.md`, in nested folders mirroring `src/`. If TypeDoc flattens the output, stop and report. Do not move files by hand.
3. Use the editor's search to confirm there are no hex, hsl or rgb values in the new files.
4. Ask the user to test in the running app. The agent can't drag files. Expected results:
   - Hovering a project row highlights it, and clicking selects it.
   - The banner is dark with only the title.
   - Index leads to the Import page.
   - Dropping an image on the banner sets the cover. If nothing happens in the Tauri window on Windows, that is the native drop handling described in `useDropZone`. Report it and do not edit `tauri.conf.json`.

## Done when
- All files in the hierarchy exist with the comments above inserted verbatim.
- `App.tsx` opens on Projects, and Index leads to the Import page.
- No colors are hardcoded, no ids are used and `dropBox.tsx` is untouched.

---

