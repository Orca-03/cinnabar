//! The `create_batch` command: starts the project's open batch, the box files are dropped into.

use std::path::Path;
use tauri::AppHandle;

use super::batch_record::ImportBatch;
use super::write_batch::{find_active_batch, new_import_batch, write_batch};
use crate::commands::projects::projects_root;
use crate::commands::projects::validate_project_path::validate_project_path;

/// Testable without Tauri's app handler
/// Returns the project's open batch, or saves and returns a new empty one if there is none.
fn open_batch(project_folder: &Path) -> Result<ImportBatch, String> {
    
    // Old behaviour: only create new batch if there are no active batch.
    // New behaviour: create new batch make it active regardless of previous active batch. Turn old batch inactive. 
    if let Some( mut batch) = find_active_batch(project_folder) {
        batch.active = false;          // <-- sets the existing batch to inactive
        let _ = write_batch(project_folder, &batch);  // <-- saves it back to disk
    }
    let batch = new_import_batch(project_folder);
    write_batch(project_folder, &batch)?;
    Ok(batch)
}

/// Starts the open batch of a project. A project has one open batch at a time, so if one already
/// exists it is returned unchanged and no second one is created.
/// From JavaScript: `invoke("create_batch", { projectPath })`.
#[tauri::command]
pub async fn create_batch(app: AppHandle, project_path: String) -> Result<ImportBatch, String> {
    let root = projects_root(&app)?;
    validate_project_path(&root, Path::new(&project_path))?;
    open_batch(Path::new(&project_path))
}