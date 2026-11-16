use tauri::Manager;
use std::path::PathBuf;

pub mod add_project;
pub mod delete_project;
pub mod find_project;
pub mod list_projects;
pub mod validate_project_path;

const PROJECTS_FOLDER: &str = "Cinnabar";
pub const SCHEMA_VERSION: u32 = 1;
pub const METADATA_DIRS: [&str; 4] = ["versions", "extractions", "batches", "entries"];
pub const DEFAULT_PROJECT_NAME: &str = "New Project";

/// The folder that holds all projects: Cinnabar inside the user's home folder.
pub fn projects_root(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let home = app.path().home_dir().map_err(|e| e.to_string())?;
    Ok(home.join(PROJECTS_FOLDER))
}

 