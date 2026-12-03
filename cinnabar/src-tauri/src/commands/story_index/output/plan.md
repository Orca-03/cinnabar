
// fn read_extraction_json(file_path: &Path) -> Result<ExtractionData, Box<dyn std::error::Error>> {
//     let content = fs::read_to_string(file_path)?;
//     let data = serde_json::from_str(&content)?;
//     Ok(data)
// }

// Unit test
// Input: extract file
// C:\Users\rezej\Cinnabar\New Project\.cinnabar\extractions
// We'll just inject the exact path for now.
//

// So after extraction it should already summarize that single file make the process continuous instead of discrete
// So within run_extraction you add the summarize.rs
// the summarize.rs immediately parses the extraction, finds the relevant entities,
// and puts it directly into entries.
// we need a function that reads the extraction
// finds the entity
// looks up if the entity has a file inside: project/cinnabar/entries
// if not it creates the file
// if it does then add informaion about this to the entry
// on what to add
// add gliner properties extracted through coref 
// add metadata to that line the source
// so the format:
// Data [file name, index] from the file project/files folder
// Forget about mentions

// At the same time, it should create a JSON for the output panel
// After finding out what entity it has
// it writes a separate JSON
// this JSON should be similar to the mockData JSON
// so id, project id, createdAt, it should know which entity 
// 


// it has to check if this file exist everytime though, in efficient but oh well


// ----------------------------------------

// When creating the actual path. 
    // So the app root folder is __`<user home directory>/Cinnabar`__, resolved through Tauri's `AppHandle::path().home_dir()` (the `use tauri::Manager;` at line 1 is required for `.path()`). All Tauri project commands (`add_project`, `list_projects`, `find_project`, `delete_project`, import/extract commands, etc.) call `projects_root(&app)` and then `validate_project_path` to ensure a path lives underneath it.
    //   let home = app.path().home_dir()

    // In short: the frontend tells Rust __per‑call__. When you click “Select Project”, `selectProject(path)` updates React state, and the nearest page component (e.g., `SourcePanel`, `useImportFiles`, `useRunExtraction`) hands the same `activeProjectPath` to the corresponding Rust function via the `invoke` bridge. Rust just executes the command with that argument.
    // ### 3. Disk layout (where the projects dir is written)
    // Written in `cinnabar/src-tauri/src/commands/projects/mod.rs`:
    // ```rust
    // const PROJECTS_FOLDER: &str = "Cinnabar";   // line 10
    // /// The folder that holds all projects: Cinnabar inside the user's home folder.
    // pub fn projects_root(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    //     let home = app.path().home_dir().map_err(|e| e.to_string())?;
    //     Ok(home.join(PROJECTS_FOLDER))          // line 17-18
    // }
    // ```
    // 1. __Rust:__ Add a new `#[tauri::command]` that takes `project_path: String` as a parameter (alongside `app: tauri::AppHandle`). Use `projects_root(&app)?` to get `<home>/Cinnabar` and `validate_project_path` to ensure the passed path sits inside it, if needed.
    // 2. __Frontend:__ Import `invoke` from `@tauri-apps/api/core`, call `invoke("your_command", { project_path: activeProjectPath })`, where `activeProjectPath` comes from `useActiveProject()` in `src/context/activeProjectContext.tsx`.
    // Rust doesn't remember a "current" project between calls — you pass the path in every time.

    //It needs the current project so there's a function that can read entire dir of extractions
    // Actually it first reads the batches, looks for specific file extractions in that batch, build its own list
    // Use the function parse_batches as a helper
    // builds a list of relevant extractions
    // compares it to extractions  folder of the current active project
    // when it finds a perfect match. 
    // create a big json where it appends every relevant extraction. 
    // 
    // Then another function parses all of those..
    // This is really inefficient.
    // It would be better if after extractions it was already summarized.


