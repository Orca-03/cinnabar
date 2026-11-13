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