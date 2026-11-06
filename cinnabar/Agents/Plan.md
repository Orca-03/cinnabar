I agree with the order. Context needs no backend, so it works with your mock data today, and every Tauri command later can take its path from it. I did change one thing from my last message. I said the provider would wrap content in `App.tsx`, but `App` itself has to read the project to gate its tabs, so the provider must sit above it, in `main.tsx`.

I can't read your files, only their paths, which is why the plan names functions and not edits. The folder `src/context/` below is new, so move it if you have a better home.

## Step 1: the context (new file, nothing else changes)
**`src/context/activeProjectContext.tsx`**

| Item | Job |
|---|---|
| `ActiveProjectContext` (not exported) | The context. Its default is `null`, so a missing provider can be detected |
| `ActiveProjectProvider({ children })` | Holds the active project's path and provides it |
| `useActiveProject()` | Reads the context and throws if there is no provider |

The value is `{ activeProjectPath: string | null, selectProject(path), clearProject() }`.

```
ActiveProjectProvider(children):
    activeProjectPath = state null
    selectProject(path): activeProjectPath = path
    clearProject():      activeProjectPath = null
    return Provider(value = { activeProjectPath, selectProject, clearProject }, children)

useActiveProject():
    value = useContext(ActiveProjectContext)
    if value is null: throw "useActiveProject must be used inside ActiveProjectProvider"
    return value
```

The context holds only the path, because the path is the project's identity. I don't use `useCallback` or `useMemo`. The value changes only when the selection changes, which is rare.

**`src/main.tsx`:** wrap `<App />` in `<ActiveProjectProvider>`. Nothing visible changes yet, so a clean build is the test.

## Step 2: the Projects page uses it
**`projectDashboard.tsx`**
- Remove the local `selectedPath` state.
- Read `{ activeProjectPath, selectProject }` from `useActiveProject()`.
- Look up `selected` from `projects` by that path. It may be undefined.
- Pass `selectedPath={activeProjectPath}` and `onSelect={selectProject}` to `ProjectListPanel`.
- If nothing is selected, show a new small component, `NoProjectSelectedMessage` ("Select a project"), in place of the detail side.

**`projectListPanel.tsx`:** change the `selectedPath` type to `string | null`. `ProjectListItem` doesn't change.

Test: selecting a row highlights it, and switching tabs and coming back keeps the selection. That is the improvement over the old local state.

## Step 3: tab gating in `App.tsx`

| Function | Job |
|---|---|
| `isTabDisabled(tab, hasProject)` | `false` for Projects. For Import, Browse and Write, `true` when there is no project |
| `NavTab` | Gets a `disabled` prop, with muted text and no hover |
| `App` | Reads the context and derives the tab to show |

```
App():
    { activeProjectPath } = useActiveProject()
    activeTab = state "Projects"                  # starts on Projects
    hasProject = activeProjectPath is not null
    currentTab = isTabDisabled(activeTab, hasProject) ? "Projects" : activeTab
    render each tab with active = (tab == currentTab) and disabled = isTabDisabled(tab, hasProject)
    render the body for currentTab
    # the Index button still sets activeTab to "Import"
```

`currentTab` is worked out during rendering, not in an effect. If a project goes away while you're on Import, the page falls back to Projects in the same render, with no flash. I'm assuming you want those tabs disabled until a project is selected, as I proposed last time.

## Step 4: the Import page reads the path
- **`src/context/projectPath.ts`:** `folderName(path)` takes the last segment of a path, splitting on `/` and `\` and ignoring empty parts. The project's name is its folder name, so the context never needs to store a name.
- **The Import panel's header line** ("entries merge within this project") shows `folderName(activeProjectPath)`.
- Optional: `useRequiredProjectPath()` returns the path as a plain `string` and throws if it is null. Components that only render when a project is selected could use it to avoid null checks. I'd add it only when the second Import component needs it.

## Later, not this round
- **After a reload:** if the active path isn't in the list anymore, call `clearProject()`. This is one effect in the page, and it only matters once the list is real.
- **Tauri commands** receive the path as an argument, and Rust checks that `.cinnabar/project-settings.json` exists before doing anything.
- **Remembering the last project** across restarts needs the app config folder.

## Docs to touch when the code lands
Add `activeProjectContext.tsx` to the TypeDoc entry points. The `ProjectDashboard` comment changes from "holds the selected project" to "reads it from context." The selection flow guide changes too, because the state no longer lives in the page.

Question: should the Projects page start with nothing selected (my default, so nothing opens by accident), or auto-select the first project?