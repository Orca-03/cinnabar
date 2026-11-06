# Dashboard State

The selected project lives in app-level context (`ActiveProjectProvider`), so it persists across tabs. The Projects page reads it from context instead of holding it locally. "Index" leads out of the page through a function passed in from `App`.

```mermaid
sequenceDiagram
    participant LI as ProjectListItem
    participant Ctx as ActiveProjectContext
    participant PD as ProjectDashboard
    participant DS as ProjectBanner and PendingCard
    participant IB as IndexButton
    participant APP as App

    LI->>Ctx: selectProject(path): activeProjectPath is set
    Ctx-->>PD: re-render with the selected project
    PD-->>DS: re-render with the selected project
    IB->>PD: onClick(): onIndex() is called
    PD->>APP: onIndex(): activeTab is set to "Import"
    APP-->>APP: renders StoryIndexWorkspace
```

## Notes
- `ProjectBanner` has `key={selected.path}`, so its cover image resets when another project is selected.
- The selection persists when switching tabs, because it lives in context above `App`.
- There are no project ids. The folder `path` identifies a project.
