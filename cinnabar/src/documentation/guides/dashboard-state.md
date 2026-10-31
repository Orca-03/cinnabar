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
