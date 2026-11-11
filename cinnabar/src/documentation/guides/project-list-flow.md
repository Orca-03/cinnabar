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
