This is the rewritten Step C with the new names and last time's patch list built in. It assumes Steps A and B are finished. Only the identifiers in the list below were renamed, and everything else keeps its name.

---

# Plan: Step C, move logic out of `ProjectDashboard`

## Goal
Move the add action and the stale-selection effect out of `projectDashboard.tsx` into a new hook, so the page contains only hook calls and markup. Along the way, give the hooks and their values explicit names. **No behavior change.** Follow `Agents.md`: edit files directly, add no color values, and run no diagnostic commands.

## Renames (apply everywhere in the Projects page)

| Old | New |
|---|---|
| `useProjects` (file and hook) | `useProjectsFromDisk` |
| `loading` | `isLoading` |
| `loaded` | `hasLoaded` |
| `refresh` and `reload` (functions) | `reloadProjects` |
| `creating` | `isCreating` |
| `busy` (including the toolbar and panel props) | `isBusy` |
| New hook | `useProjectDashboard` |

Unchanged names: `onReload` and `onAdd` (event props), `addProject`, `selectProject`, `useClearStaleSelection`, `emptyPendingSummary`, `listProjects`, `createProject`.

## Out of scope
- Project deletion, and the kebab menu.
- Changing the active project context.
- Editing `Agents.md`.
- Editing Rust.

## Step 0: Read first
Read `projectDashboard.tsx`, `useProjects.ts`, `projectListPanel.tsx`, `projectListToolbar.tsx` and `activeProjectContext.tsx`. Note how `useActiveProject` is exported (named or default) and where `pending.ts` ended up (probably `./shared/`). Use the real names and paths wherever they differ from the code below.

## Step 1: Rename `useProjects.ts` to `useProjectsFromDisk.ts`
Rename the file, and replace its contents with the code below. It is the existing hook with only the identifiers and the comment changed.

```ts
import { useCallback, useEffect, useRef, useState } from "react";
import { listProjects } from "./shared/projectCommands";
import type { ProjectData } from "./shared/projectData";

/**
 * Hook (Projects). Loads the projects found on disk and lets callers reload them.
 *
 * @remarks
 * ### Implementation Logic
 * - `projects` state: the latest list from the backend, empty until the first load finishes.
 * - `isLoading` state: true while a load is running.
 * - `hasLoaded` state: true once a load has finished successfully, so callers can tell "still loading" from "no projects".
 * - `latestRequest` ref: numbers each load. A result is applied only if it belongs to the most recent load, so a slow older load cannot overwrite a newer one.
 * - `reloadProjects()`: asks `listProjects()` for the list. Errors are logged to the console and the previous list is kept.
 * - An effect calls `reloadProjects()` once when the page opens.
 *
 * ### Relationships
 * - Used by: `useProjectDashboard`
 * - Uses: `listProjects`
 *
 * ### Current limitations
 * - Errors are only logged to the console.
 * - If the first load fails, `hasLoaded` stays false, so callers cannot tell a failed load from one that is still running.
 * - There is no automatic reload when the window regains focus or when folders change on disk.
 *
 * @returns `projects` (the list), `isLoading` (whether a load is running), `hasLoaded` (whether a load has finished) and `reloadProjects` (loads the list again).
 */
export default function useProjectsFromDisk() {
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const latestRequest = useRef(0);

  const reloadProjects = useCallback(async () => {
    const id = latestRequest.current + 1;
    latestRequest.current = id;
    setIsLoading(true);
    try {
      const list = await listProjects();
      if (id === latestRequest.current) {
        setProjects(list);
        setHasLoaded(true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      if (id === latestRequest.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    reloadProjects();
  }, [reloadProjects]);

  return { projects, isLoading, hasLoaded, reloadProjects };
}
```

Keep it a **default export**, as in the existing file.

## Step 2: Rename the `busy` prop
- `projectListToolbar.tsx` and `projectListPanel.tsx`: rename the prop `busy` to `isBusy`, in the type, in the destructuring, in every place it is passed on, and in the Props line of each comment.
- If a function there is called `reload`, rename it to `reloadProjects`. The prop name `onReload` stays.

## Step 3: Create `useProjectDashboard.ts` (next to `useProjectsFromDisk.ts`)

Move the existing logic from the page. The code below shows the expected result. If the page's current logic differs, keep the existing behavior and tell the user. Match the real export style of `useActiveProject` and the real path of `pending.ts`.

```ts
import { useEffect, useState } from "react";
import { useActiveProject } from "../../context/activeProjectContext";
import { emptyPendingSummary } from "./shared/pending";
import { createProject } from "./shared/projectCommands";
import type { ProjectData } from "./shared/projectData";
import useProjectsFromDisk from "./useProjectsFromDisk";

/** Clears the active project when the list has loaded and the project is no longer in it. */
function useClearStaleSelection(projects: ProjectData[], hasLoaded: boolean) {
  const { activeProjectPath, clearProject } = useActiveProject();

  useEffect(() => {
    if (!hasLoaded || activeProjectPath === null) return;
    const stillListed = projects.some(
      (project) => project.path === activeProjectPath && project.readable,
    );
    if (!stillListed) clearProject();
  }, [hasLoaded, projects, activeProjectPath, clearProject]);
}

/**
 * Hook (Projects). The controller of the Projects page: combines the project list with the active project and the add action.
 *
 * @remarks
 * ### Implementation Logic
 * - `useProjectsFromDisk()` supplies the list from disk, its loading state and `reloadProjects()`.
 * - `useActiveProject()` supplies the active project's path and the function that changes it.
 * - `isCreating` state: true while a project is being created.
 * - `selectedProject`: the readable project whose path is the active path, or undefined. An unreadable project cannot be selected.
 * - `addProject()`: creates a project, reloads the list, then selects the new project. Errors are logged to the console.
 * - `useClearStaleSelection()` (internal): clears the active project when the list has loaded and the project is no longer in it. It waits for `hasLoaded`, so the selection is not cleared before the first list arrives.
 * - `pendingSummary`: a placeholder from `emptyPendingSummary()` until the backend sends real counts.
 * - `isBusy`: true while loading or creating, so the toolbar can disable its buttons.
 *
 * ### Relationships
 * - Used by: `ProjectDashboard`
 * - Uses: `useProjectsFromDisk`, `useActiveProject`, `createProject`, `emptyPendingSummary`
 *
 * ### Current limitations
 * - Errors are only logged to the console.
 * - A second `addProject()` call is only prevented by the disabled button.
 *
 * @returns `projects`, `selectedPath`, `selectedProject`, `pendingSummary`, `isBusy`, `selectProject`, `addProject` and `reloadProjects`.
 */
export default function useProjectDashboard() {
  const { projects, isLoading, hasLoaded, reloadProjects } = useProjectsFromDisk();
  const { activeProjectPath, selectProject } = useActiveProject();
  const [isCreating, setIsCreating] = useState(false);

  useClearStaleSelection(projects, hasLoaded);

  const selectedProject = projects.find(
    (project) => project.path === activeProjectPath && project.readable,
  );

  async function addProject() {
    setIsCreating(true);
    try {
      const path = await createProject();
      await reloadProjects();
      selectProject(path);
    } catch (error) {
      console.error(error);
    } finally {
      setIsCreating(false);
    }
  }

  return {
    projects,
    selectedPath: activeProjectPath,
    selectedProject,
    pendingSummary: emptyPendingSummary(),
    isBusy: isLoading || isCreating,
    selectProject,
    addProject,
    reloadProjects,
  };
}
```

`clearProject` is in the effect's dependency list for the linter. The context doesn't memoize it, so the effect re-runs on each provider render. That is harmless, because the check does nothing unless the selection is stale.

## Step 4: Slim down `projectDashboard.tsx`
- Remove from the page: `useState`, `useEffect`, the add handler, the creating state, the `selected` lookup, the `emptyPendingSummary()` call, and the imports that only they used (`useProjects`, `useActiveProject`, `createProject`, `clearProject`).
- Add one call at the top: `const { projects, selectedPath, selectedProject, pendingSummary, isBusy, selectProject, addProject, reloadProjects } = useProjectDashboard();` The hook is a default export, so import it that way.
- Pass the values to the existing markup:
  - `ProjectListPanel`: `projects`, `selectedPath`, `onSelect={selectProject}`, `onAdd={addProject}`, `onReload={reloadProjects}`, `isBusy`.
  - Everything that used `selected` now uses `selectedProject`.
  - `PendingCard`: `pending={pendingSummary}`, with `lastModified` from `selectedProject`.
  - Keep `key={selectedProject.path}` on `ProjectBanner`.
- **Inline the message.** Where `NoProjectSelectedMessage` is rendered, put its existing element and classes directly in the page, with the text "Select a project, or click + to create one." Then delete `noProjectSelectedMessage.tsx`. If anything else imports it, stop and report.
- Keep all existing markup and classes. Do not restyle.

Replace the comment above the page component with:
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
 * - All behavior comes from `useProjectDashboard()`. The page only passes its values to the components.
 * - `ProjectBanner` receives `key={selectedProject.path}`, so its cover image resets when another project is selected.
 * - `onIndex` goes straight to the Index button, because this page renders it itself.
 *
 * ### Relationships
 * - Used by: `App` (when the Projects tab is active)
 * - Uses: `ProjectListPanel`, `ProjectBanner`, `ProjectSectionBar`, `PendingCard`, `useProjectDashboard`
 *
 * ### Current limitations
 * - The Pending card shows zeros, because nothing produces pending counts yet.
 * - The cover image is not saved and resets when the page unmounts.
 */
```
If a component name in it differs from your real names, use the real ones.

## Step 5: Housekeeping
- `typedoc.json`: replace `useProjects.ts` with `useProjectsFromDisk.ts`, add `useProjectDashboard.ts`, and remove `noProjectSelectedMessage.tsx` if it was an entry.
- `guides/index.md`: replace the `useProjects` link with `useProjectsFromDisk`, add `useProjectDashboard`, and remove the `NoProjectSelectedMessage` link.
- Replace the diagram in `guides/project-list-flow.md` with:

````markdown
```mermaid
sequenceDiagram
    participant UI as Toolbar buttons
    participant PD as ProjectDashboard
    participant UD as useProjectDashboard
    participant UF as useProjectsFromDisk
    participant RS as Rust commands

    UI->>PD: onReload() or onAdd()
    PD->>UD: reloadProjects() or addProject()
    UD->>RS: create_project (add only)
    UD->>UF: reloadProjects()
    UF->>RS: list the Cinnabar folder
    RS-->>UF: projects (path, name, lastModified, readable)
    UF-->>UD: projects and hasLoaded
    UD->>UD: selects the new project (add) or clears a stale selection
    UD-->>PD: values to render
```
````
- `Directory.md`: replace `useProjects.ts` with `useProjectsFromDisk.ts`, add `useProjectDashboard.ts`, and remove the message component.

## Step 6: Verify
1. Run the build script from `package.json` (one-line explanation first). No type errors.
2. Run `npm run docs`. `useProjectsFromDisk` and `useProjectDashboard` each have one `.md`, and none exists for `useProjects` or the removed message component. If TypeDoc flattens the output, stop and report.
3. Search `projectDashboard.tsx` for `useState`, `useEffect`, `async` and `try`. There should be none.
4. Search the Projects page files for the old names: `useProjects` (not followed by `FromDisk`), `loading`, `loaded`, `creating`, `busy`, `refresh` and `noProjectSelectedMessage`. None should remain, except words inside unrelated text.

## User test (in `tauri dev`)
1. With no projects, the detail side shows "Select a project, or click + to create one."
2. Click +. The project appears, is selected, and the Pending card shows zeros.
3. Click + twice quickly. Only one project is created, and the buttons are disabled while it runs.
4. Select a project, delete its folder in Explorer, then click reload. The row disappears and the selection clears.
5. Select a project, switch to Import and back. The selection is still there.
6. Break a project's `project-settings.json` and reload. The row shows as unreadable and can't be selected.

## Done when
- `projectDashboard.tsx` contains only a `useProjectDashboard()` call and markup.
- Both hooks exist under their new names with the comments above, and the app behaves exactly as before.

---

Next I can draft the `Agents.md` wording for the hooks-and-markup guideline, with a naming rule for booleans and hooks. Want that?