//! The `list_batches` command: gives the frontend a project's import batches.

use std::path::Path;
use tauri::AppHandle;

use super::batch_record::ImportBatch;
use super::write_batch::parse_batches;
use crate::commands::projects::projects_root;
use crate::commands::projects::validate_project_path::validate_project_path;

/// Lists every readable import batch of a project, newest first. A damaged batch file is left out.
/// From JavaScript: `invoke("list_batches", { projectPath })`.
#[tauri::command]
pub async fn list_batches(app: AppHandle, project_path: String) -> Result<Vec<ImportBatch>, String> {
    let root = projects_root(&app)?;
    validate_project_path(&root, Path::new(&project_path))?;
    Ok(parse_batches(Path::new(&project_path)))
}