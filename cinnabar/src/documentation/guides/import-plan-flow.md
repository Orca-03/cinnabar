# Import Plan Flow

Planning an import takes a drop, a Rust command that walks the dropped files, and a decision for each one: new, already in the project, a conflict, or unsupported. Nothing is written.

```mermaid
sequenceDiagram
    participant UI as SourcePanel drop
    participant FE as frontend invoke
    participant PI as Rust plan_import
    participant VP as validate_project_path
    participant VS as version_store
    participant CL as classify
    participant HS as hashing

    UI->>FE: plan_import(projectPath, paths)
    FE->>PI: invoke the command
    PI->>VP: validate_project_path(root, projectPath)
    VP-->>PI: ok, or an error text
    PI->>VS: read_known_hashes(project)
    VS-->>PI: hash -> path map
    loop every collected file
        PI->>CL: classify(file, context)
        CL->>HS: hash_file(source)
        HS-->>CL: sha256
        CL-->>PI: PlannedFile (new, alreadyInProject, conflict, unsupported)
    end
    PI-->>FE: Vec<PlannedFile>
    FE-->>UI: shows the plan, writes nothing
```

## Notes
- `plan_import` reads the project and the dropped paths but writes nothing, so it is safe to call before the user commits.
- Rust checks the project path first, because it comes from the webview. A path outside the Cinnabar folder is refused before any file is read.
- A file is a conflict when the destination path exists with different content; `existing` holds the stats of what is already there.