# Project List Flow

The project list comes from folders on disk. Reload, add and opening the page all go through one function.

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

## Notes
- A folder is a project only if `.cinnabar/project-settings.json` exists. If the file exists but cannot be read, the row is shown as unreadable and cannot be selected.
- The list is not stored anywhere. Every visit to the page loads it again.
