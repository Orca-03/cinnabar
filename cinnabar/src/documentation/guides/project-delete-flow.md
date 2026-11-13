# Project Delete Flow

Deleting a project takes a menu choice, a confirmation, and a Rust command that moves the folder to the Recycle Bin.

```mermaid
sequenceDiagram
    participant LI as ProjectListItem menu
    participant UD as useDeleteProject
    participant PD as ProjectDashboard
    participant CD as ConfirmDialog
    participant RS as Rust delete_project

    LI->>UD: requestDelete(project)
    UD-->>PD: projectToDelete is set
    PD->>CD: shows the dialog
    CD->>UD: onConfirm: confirmDelete()
    UD->>RS: delete_project(path)
    RS-->>UD: ok, or an error text
    UD->>UD: ok closes the dialog, an error keeps it open with the text
    UD->>PD: reloadProjects()
    Note over PD: a deleted active project is cleared by the stale-selection check
```

## Notes
- Rust checks the path again and refuses anything that is not a project folder directly inside the Cinnabar folder, so the dialog is a convenience for the user, not the safety check.
- The folder goes to the Recycle Bin, so a mistaken delete can be restored by hand. After restoring, reload the list.
