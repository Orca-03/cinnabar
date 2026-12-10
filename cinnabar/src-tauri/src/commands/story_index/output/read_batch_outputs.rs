use std::path::Path;
use tauri::AppHandle;

use super::output_card::OutputBatch;
use super::output_storage::read_all_outputs;
use crate::commands::projects::projects_root;
use crate::commands::projects::validate_project_path::validate_project_path;

/// Gives the Output panel its cards, newest first. From JavaScript: `invoke("read_batch_outputs", { projectPath })`.
#[tauri::command]
pub async fn read_batch_outputs(app: AppHandle, project_path: String) -> Result<Vec<OutputBatch>, String> {
    let root = projects_root(&app)?;
    validate_project_path(&root, Path::new(&project_path))?;
    Ok(read_all_outputs(Path::new(&project_path)))
}